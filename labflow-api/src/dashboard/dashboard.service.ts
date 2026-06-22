import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  FindOptionsWhere,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { UserRole } from '../common/enums/user-role.enum';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { Category } from '../categories/entities/category.entity';
import {
  Equipment,
  EquipmentStatus,
} from '../equipment/entities/equipment.entity';
import { Event, EventStatus } from '../events/entities/event.entity';
import { Member, MemberStatus } from '../members/entities/member.entity';
import {
  Reservation,
  ReservationStatus,
} from '../reservations/entities/reservation.entity';

interface DashboardFilter {
  member?: { id: string };
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Member) private readonly members: Repository<Member>,
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
    @InjectRepository(Equipment)
    private readonly equipment: Repository<Equipment>,
    @InjectRepository(Reservation)
    private readonly reservations: Repository<Reservation>,
    @InjectRepository(Event) private readonly events: Repository<Event>,
  ) {}

  async summary(user: AuthenticatedUser) {
    const now = new Date();
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const userFilter: DashboardFilter =
      user.role !== UserRole.ADMIN && user.memberId
        ? { member: { id: user.memberId } }
        : {};

    const months = Array.from({ length: 6 }, (_, index) => {
      const start = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      return { start, end };
    });

    const reservationSeries = await Promise.all(
      months.map(async ({ start, end }) => {
        const baseWhere: FindOptionsWhere<Reservation> = {
          createdAt: Between(start, end),
          ...userFilter,
        };
        const [pending, approved, rejected, cancelled] = await Promise.all([
          this.reservations.count({
            where: { ...baseWhere, status: ReservationStatus.PENDING },
          }),
          this.reservations.count({
            where: { ...baseWhere, status: ReservationStatus.APPROVED },
          }),
          this.reservations.count({
            where: { ...baseWhere, status: ReservationStatus.REJECTED },
          }),
          this.reservations.count({
            where: { ...baseWhere, status: ReservationStatus.CANCELLED },
          }),
        ]);
        return {
          label: new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(
            start,
          ),
          pending,
          approved,
          rejected,
          cancelled,
          total: pending + approved + rejected + cancelled,
        };
      }),
    );

    const reservationWhere: FindOptionsWhere<Reservation> = { ...userFilter };
    const [
      membersCount,
      activeMembers,
      equipmentCount,
      availableEquipment,
      maintenanceEquipment,
      outOfServiceEquipment,
      pendingReservations,
      approvedReservations,
      rejectedReservations,
      cancelledReservations,
      upcomingEventsCount,
      totalReservations,
      approvedThisYear,
      categoriesWithEquipment,
      upcomingEvents,
      recentReservations,
    ] = await Promise.all([
      this.members.count(),
      this.members.countBy({ status: MemberStatus.ACTIVE }),
      this.equipment.count(),
      this.equipment.countBy({ status: EquipmentStatus.AVAILABLE }),
      this.equipment.countBy({ status: EquipmentStatus.MAINTENANCE }),
      this.equipment.countBy({ status: EquipmentStatus.OUT_OF_SERVICE }),
      this.reservations.count({
        where: { ...reservationWhere, status: ReservationStatus.PENDING },
      }),
      this.reservations.count({
        where: { ...reservationWhere, status: ReservationStatus.APPROVED },
      }),
      this.reservations.count({
        where: { ...reservationWhere, status: ReservationStatus.REJECTED },
      }),
      this.reservations.count({
        where: { ...reservationWhere, status: ReservationStatus.CANCELLED },
      }),
      this.events.count({
        where: { startDate: MoreThanOrEqual(now), status: EventStatus.PLANNED },
      }),
      this.reservations.count({ where: reservationWhere }),
      this.reservations.count({
        where: {
          ...reservationWhere,
          status: ReservationStatus.APPROVED,
          createdAt: MoreThanOrEqual(yearStart),
        },
      }),
      this.categories.find({
        relations: { equipment: true },
        order: { name: 'ASC' },
      }),
      this.events.find({
        where: { startDate: MoreThanOrEqual(now), status: EventStatus.PLANNED },
        order: { startDate: 'ASC' },
        take: 5,
      }),
      this.reservations.find({
        where: reservationWhere,
        order: { createdAt: 'DESC' },
        take: 6,
      }),
    ]);

    const equipmentByCategory = categoriesWithEquipment.map((category) => ({
      label: category.name,
      icon: category.icon,
      value: category.equipment?.length ?? 0,
      available:
        category.equipment?.filter(
          (item) => item.status === EquipmentStatus.AVAILABLE,
        ).length ?? 0,
    }));

    const availabilityRate = equipmentCount
      ? Math.round((availableEquipment / equipmentCount) * 100)
      : 0;
    const approvalRate = totalReservations
      ? Math.round((approvedThisYear / totalReservations) * 100)
      : 0;
    const isAdmin = user.role === UserRole.ADMIN;
    const alerts = this.buildAlerts(
      {
        pendingReservations,
        maintenanceEquipment,
        outOfServiceEquipment,
        availabilityRate,
        equipmentCount,
        membersCount,
      },
      isAdmin,
    );

    return {
      cards: {
        members: membersCount,
        activeMembers,
        equipment: equipmentCount,
        availableEquipment,
        maintenanceEquipment,
        outOfServiceEquipment,
        pendingReservations,
        approvedReservations,
        upcomingEvents: upcomingEventsCount,
        totalReservations,
        categories: categoriesWithEquipment.length,
        eventOccupancyRate: upcomingEvents.length
          ? Math.round(
              upcomingEvents.reduce(
                (sum, event) =>
                  sum +
                  ((event.participants?.length ?? 0) / Math.max(event.capacity, 1)) *
                    100,
                0,
              ) / upcomingEvents.length,
            )
          : 0,
      },
      reservationSeries,
      reservationStatus: [
        {
          label: 'En attente',
          status: ReservationStatus.PENDING,
          value: pendingReservations,
        },
        {
          label: 'Approuvées',
          status: ReservationStatus.APPROVED,
          value: approvedReservations,
        },
        {
          label: 'Refusées',
          status: ReservationStatus.REJECTED,
          value: rejectedReservations,
        },
        {
          label: 'Annulées',
          status: ReservationStatus.CANCELLED,
          value: cancelledReservations,
        },
      ],
      equipmentStatus: [
        {
          label: 'Disponibles',
          status: EquipmentStatus.AVAILABLE,
          value: availableEquipment,
        },
        {
          label: 'Maintenance',
          status: EquipmentStatus.MAINTENANCE,
          value: maintenanceEquipment,
        },
        {
          label: 'Hors service',
          status: EquipmentStatus.OUT_OF_SERVICE,
          value: outOfServiceEquipment,
        },
      ],
      equipmentByCategory: isAdmin ? equipmentByCategory : [],
      approvalRate,
      availabilityRate,
      alerts,
      recentReservations: recentReservations.map((reservation) => ({
        id: reservation.id,
        equipmentName: reservation.equipment.name,
        inventoryCode: reservation.equipment.inventoryCode,
        memberName: `${reservation.member.firstName} ${reservation.member.lastName}`,
        purpose: reservation.purpose,
        status: reservation.status,
        startDate: reservation.startDate,
      })),
      upcomingEvents: upcomingEvents.map((event) => ({
        id: event.id,
        title: event.title,
        location: event.location,
        startDate: event.startDate,
        capacity: event.capacity,
        participantsCount: event.participants?.length ?? 0,
        status: event.status,
      })),
    };
  }

  private buildAlerts(
    input: {
      pendingReservations: number;
      maintenanceEquipment: number;
      outOfServiceEquipment: number;
      availabilityRate: number;
      equipmentCount: number;
      membersCount: number;
    },
    isAdmin: boolean,
  ) {
    const alerts = [] as Array<{
      type: 'warning' | 'danger' | 'success' | 'info';
      title: string;
      message: string;
    }>;
    if (input.equipmentCount === 0 && input.membersCount === 0) {
      alerts.push({
        type: 'info',
        title: isAdmin ? 'Configuration initiale' : 'Laboratoire en préparation',
        message: isAdmin
          ? 'Ajoutez vos catégories, équipements et membres pour démarrer le suivi du laboratoire.'
          : 'Le catalogue matériel sera bientôt disponible pour vos réservations.',
      });
      return alerts;
    }
    if (isAdmin && input.pendingReservations > 0) {
      alerts.push({
        type: 'warning',
        title: 'Décisions à traiter',
        message: `${input.pendingReservations} réservation(s) attendent une validation administrative.`,
      });
    }
    if (!isAdmin && input.pendingReservations > 0) {
      alerts.push({
        type: 'info',
        title: 'Demandes en cours',
        message: `${input.pendingReservations} réservation(s) en attente de validation.`,
      });
    }
    if (isAdmin && (input.maintenanceEquipment > 0 || input.outOfServiceEquipment > 0)) {
      alerts.push({
        type: 'danger',
        title: 'Équipements indisponibles',
        message: `${input.maintenanceEquipment + input.outOfServiceEquipment} équipement(s) nécessitent un suivi technique.`,
      });
    }
    if (!alerts.length) {
      alerts.push({
        type: 'success',
        title: isAdmin ? 'Laboratoire opérationnel' : 'Tout est à jour',
        message: isAdmin
          ? input.equipmentCount > 0
            ? `Le taux de disponibilité du matériel est de ${input.availabilityRate}%.`
            : 'Commencez par enregistrer le matériel du laboratoire.'
          : 'Aucune action requise sur vos réservations pour le moment.',
      });
    }
    if (isAdmin) {
      alerts.push({
        type: 'info',
        title: 'Traçabilité active',
        message:
          'Toutes les réservations sont historisées avec statut, membre et équipement lié.',
      });
    }
    return alerts.slice(0, 3);
  }
}
