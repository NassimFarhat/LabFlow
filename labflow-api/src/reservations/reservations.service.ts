import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, DataSource, FindOptionsWhere, Repository } from 'typeorm';
import { UserRole } from '../common/enums/user-role.enum';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import {
  Equipment,
  EquipmentStatus,
} from '../equipment/entities/equipment.entity';
import { Member } from '../members/entities/member.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { ReservationQueryDto } from './dto/reservation-query.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation-status.dto';
import { Reservation, ReservationStatus } from './entities/reservation.entity';
@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly repository: Repository<Reservation>,
    @InjectRepository(Member)
    private readonly membersRepository: Repository<Member>,
    @InjectRepository(Equipment)
    private readonly equipmentRepository: Repository<Equipment>,
    private readonly dataSource: DataSource,
  ) {}
  async findAll(query: ReservationQueryDto, user: AuthenticatedUser) {
    const where: FindOptionsWhere<Reservation> = {};
    if (query.status) where.status = query.status;
    if (user.role !== UserRole.ADMIN) {
      if (!user.memberId)
        throw new ForbiddenException('Aucun profil membre associé.');
      where.member = { id: user.memberId };
    }
    const [data, total] = await this.repository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return {
      data,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }
  async findOne(id: string, user: AuthenticatedUser) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Réservation introuvable.');
    if (user.role !== UserRole.ADMIN && item.member.id !== user.memberId)
      throw new ForbiddenException('Accès interdit.');
    return item;
  }
  async create(dto: CreateReservationDto, user: AuthenticatedUser) {
    const memberId =
      user.role === UserRole.ADMIN && dto.memberId
        ? dto.memberId
        : user.memberId;
    if (!memberId)
      throw new BadRequestException(
        'Un membre doit être associé à la réservation.',
      );
    const [member, equipment] = await Promise.all([
      this.membersRepository.findOneBy({ id: memberId }),
      this.equipmentRepository.findOneBy({ id: dto.equipmentId }),
    ]);
    if (!member) throw new NotFoundException('Membre introuvable.');
    if (!equipment) throw new NotFoundException('Équipement introuvable.');
    if (equipment.status !== EquipmentStatus.AVAILABLE)
      throw new BadRequestException("L'équipement n'est pas disponible.");
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    if (startDate >= endDate)
      throw new BadRequestException(
        'La date de fin doit être postérieure à la date de début.',
      );
    if (startDate < new Date())
      throw new BadRequestException(
        'La réservation doit commencer dans le futur.',
      );
    const overlapping = await this.repository
      .createQueryBuilder('reservation')
      .where('reservation.equipmentId = :equipmentId', {
        equipmentId: equipment.id,
      })
      .andWhere('reservation.status IN (:...statuses)', {
        statuses: [ReservationStatus.PENDING, ReservationStatus.APPROVED],
      })
      .andWhere(
        new Brackets((qb) =>
          qb.where(
            'reservation.startDate < :endDate AND reservation.endDate > :startDate',
            { startDate, endDate },
          ),
        ),
      )
      .getCount();
    if (overlapping >= equipment.quantity)
      throw new BadRequestException(
        'Aucune unité disponible pour cette période.',
      );
    return this.repository.save(
      this.repository.create({
        startDate,
        endDate,
        purpose: dto.purpose,
        member,
        equipment,
      }),
    );
  }
  async updateStatus(id: string, dto: UpdateReservationStatusDto) {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Reservation);
      const equipmentRepository = manager.getRepository(Equipment);
      const item = await repository.findOne({ where: { id } });
      if (!item) throw new NotFoundException('Réservation introuvable.');
      const previous = item.status;
      if (
        previous === ReservationStatus.APPROVED &&
        dto.status !== ReservationStatus.APPROVED
      )
        item.equipment.availableQuantity = Math.min(
          item.equipment.quantity,
          item.equipment.availableQuantity + 1,
        );
      if (
        previous !== ReservationStatus.APPROVED &&
        dto.status === ReservationStatus.APPROVED
      ) {
        if (item.equipment.availableQuantity <= 0)
          throw new BadRequestException('Aucune unité disponible.');
        item.equipment.availableQuantity -= 1;
      }
      item.status = dto.status;
      item.decisionNote = dto.decisionNote;
      await equipmentRepository.save(item.equipment);
      return repository.save(item);
    });
  }
  async cancel(id: string, user: AuthenticatedUser) {
    const item = await this.findOne(id, user);
    if (
      ![ReservationStatus.PENDING, ReservationStatus.APPROVED].includes(
        item.status,
      )
    )
      throw new BadRequestException(
        'Cette réservation ne peut plus être annulée.',
      );
    return this.updateStatus(id, { status: ReservationStatus.CANCELLED });
  }
}
