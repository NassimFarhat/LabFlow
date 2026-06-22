import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { AppModule } from '../app.module';
import { Category } from '../categories/entities/category.entity';
import { UserRole } from '../common/enums/user-role.enum';
import {
  Equipment,
  EquipmentStatus,
} from '../equipment/entities/equipment.entity';
import { Event, EventStatus } from '../events/entities/event.entity';
import {
  Member,
  MemberStatus,
  MemberType,
} from '../members/entities/member.entity';
import {
  Reservation,
  ReservationStatus,
} from '../reservations/entities/reservation.entity';
import { User } from '../users/entities/user.entity';

const addDays = (days: number, hour = 9, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
};

async function seedLabData() {
  if (process.env.SEED_LAB_DATA !== 'true') {
    console.log('SEED_LAB_DATA désactivé — aucune donnée laboratoire insérée.');
    return;
  }

  const app = await NestFactory.createApplicationContext(AppModule);
  const users = app.get<Repository<User>>(getRepositoryToken(User));
  const members = app.get<Repository<Member>>(getRepositoryToken(Member));
  const categories = app.get<Repository<Category>>(
    getRepositoryToken(Category),
  );
  const equipment = app.get<Repository<Equipment>>(
    getRepositoryToken(Equipment),
  );
  const events = app.get<Repository<Event>>(getRepositoryToken(Event));
  const reservations = app.get<Repository<Reservation>>(
    getRepositoryToken(Reservation),
  );

  if ((await categories.count()) > 0) {
    console.log('Données laboratoire déjà présentes — insertion ignorée.');
    await app.close();
    return;
  }

  const memberRows = [
    {
      cin: '14523698',
      firstName: 'Nassim',
      lastName: 'Farhat',
      email: 'nassim.farhat@iit.tn',
      phone: '+216 53 400 201',
      type: MemberType.STUDENT,
      status: MemberStatus.ACTIVE,
    },
    {
      cin: '20589631',
      firstName: 'Mouna',
      lastName: 'Jarraya',
      email: 'mouna.jarraya@iit.tn',
      phone: '+216 28 802 910',
      type: MemberType.TEACHER,
      status: MemberStatus.ACTIVE,
    },
    {
      cin: '30258964',
      firstName: 'Yassine',
      lastName: 'Mejri',
      email: 'yassine.mejri@iit.tn',
      phone: '+216 27 660 880',
      type: MemberType.STUDENT,
      status: MemberStatus.ACTIVE,
    },
    {
      cin: '11223344',
      firstName: 'Sarra',
      lastName: 'Trabelsi',
      email: 'sarra.trabelsi@iit.tn',
      phone: '+216 22 118 450',
      type: MemberType.STUDENT,
      status: MemberStatus.ACTIVE,
    },
  ];

  const savedMembers = new Map<string, Member>();
  for (const row of memberRows) {
    savedMembers.set(row.email, await members.save(members.create(row)));
  }

  const categoryRows = [
    {
      name: 'Informatique',
      description:
        'Ordinateurs portables, écrans et périphériques pédagogiques.',
      icon: 'computer',
    },
    {
      name: 'Réseaux & Télécom',
      description: 'Routeurs, switchs et équipements de câblage réseau.',
      icon: 'router',
    },
    {
      name: 'Électronique',
      description: 'Instruments de mesure, kits embarqués et composants.',
      icon: 'memory',
    },
    {
      name: 'Audiovisuel',
      description: 'Vidéoprojecteurs, caméras et matériel de présentation.',
      icon: 'videocam',
    },
  ];

  const savedCategories = new Map<string, Category>();
  for (const row of categoryRows) {
    savedCategories.set(
      row.name,
      await categories.save(categories.create(row)),
    );
  }

  const equipmentRows = [
    {
      name: 'PC portable HP ProBook 450',
      inventoryCode: 'GLID-PC-001',
      quantity: 12,
      availableQuantity: 9,
      location: 'Salle GLID A2',
      status: EquipmentStatus.AVAILABLE,
      description:
        'Postes pour travaux pratiques Angular et développement web.',
      categoryName: 'Informatique',
    },
    {
      name: 'Vidéoprojecteur Epson EB-X49',
      inventoryCode: 'GLID-AV-001',
      quantity: 4,
      availableQuantity: 3,
      location: 'Amphi technique',
      status: EquipmentStatus.AVAILABLE,
      description: 'Projection Full HD pour soutenances et ateliers.',
      categoryName: 'Audiovisuel',
    },
    {
      name: 'Routeur Cisco ISR 4331',
      inventoryCode: 'GLID-RT-001',
      quantity: 6,
      availableQuantity: 4,
      location: 'Rack réseau GLID',
      status: EquipmentStatus.AVAILABLE,
      description: 'TP routage, VLAN et configuration réseau.',
      categoryName: 'Réseaux & Télécom',
    },
    {
      name: 'Oscilloscope Rigol DS1054Z',
      inventoryCode: 'GLID-EL-001',
      quantity: 5,
      availableQuantity: 3,
      location: 'Paillasse électronique B1',
      status: EquipmentStatus.AVAILABLE,
      description: 'Mesure et analyse de signaux pour TP électronique.',
      categoryName: 'Électronique',
    },
    {
      name: 'Switch manageable TP-Link',
      inventoryCode: 'GLID-SW-001',
      quantity: 3,
      availableQuantity: 1,
      location: 'Rack réseau GLID',
      status: EquipmentStatus.MAINTENANCE,
      description: 'Maintenance firmware planifiée.',
      categoryName: 'Réseaux & Télécom',
    },
  ];

  const savedEquipment = new Map<string, Equipment>();
  for (const row of equipmentRows) {
    const category = savedCategories.get(row.categoryName);
    if (!category) continue;
    savedEquipment.set(
      row.inventoryCode,
      await equipment.save(
        equipment.create({
          name: row.name,
          inventoryCode: row.inventoryCode,
          quantity: row.quantity,
          availableQuantity: row.availableQuantity,
          location: row.location,
          status: row.status,
          description: row.description,
          category,
        }),
      ),
    );
  }

  const nassim = savedMembers.get('nassim.farhat@iit.tn');
  if (nassim && !(await users.findOneBy({ email: 'nassim.farhat@iit.tn' }))) {
    await users.save(
      users.create({
        email: 'nassim.farhat@iit.tn',
        passwordHash: await bcrypt.hash('User@2026', 12),
        firstName: 'Nassim',
        lastName: 'Farhat',
        role: UserRole.USER,
        isActive: true,
        member: nassim,
      }),
    );
  }

  await events.save([
    events.create({
      title: 'Atelier Angular — composants et services',
      description:
        'Séance pratique sur l’architecture NgModule, les formulaires réactifs et la consommation d’API REST.',
      startDate: addDays(5, 9),
      endDate: addDays(5, 12),
      location: 'Salle GLID A2',
      capacity: 24,
      status: EventStatus.PLANNED,
      participants: [
        savedMembers.get('nassim.farhat@iit.tn'),
        savedMembers.get('sarra.trabelsi@iit.tn'),
      ].filter(Boolean) as Member[],
    }),
    events.create({
      title: 'TP configuration réseau VLAN',
      description:
        'Travaux pratiques sur routeurs et switchs du laboratoire GLID.',
      startDate: addDays(12, 14),
      endDate: addDays(12, 17),
      location: 'Rack réseau GLID',
      capacity: 16,
      status: EventStatus.PLANNED,
      participants: [savedMembers.get('yassine.mejri@iit.tn')].filter(
        Boolean,
      ) as Member[],
    }),
  ]);

  const reservationRows = [
    {
      memberEmail: 'nassim.farhat@iit.tn',
      code: 'GLID-PC-001',
      start: addDays(2, 9),
      end: addDays(2, 12),
      purpose: 'Préparation projet Angular GLID',
      status: ReservationStatus.PENDING,
    },
    {
      memberEmail: 'mouna.jarraya@iit.tn',
      code: 'GLID-AV-001',
      start: addDays(3, 10),
      end: addDays(3, 12),
      purpose: 'Soutenance encadrée — module GLID',
      status: ReservationStatus.APPROVED,
    },
    {
      memberEmail: 'yassine.mejri@iit.tn',
      code: 'GLID-RT-001',
      start: addDays(4, 14),
      end: addDays(4, 17),
      purpose: 'TP routage inter-VLAN',
      status: ReservationStatus.APPROVED,
    },
    {
      memberEmail: 'sarra.trabelsi@iit.tn',
      code: 'GLID-EL-001',
      start: addDays(6, 8),
      end: addDays(6, 11),
      purpose: 'Mesure de signaux — TP électronique',
      status: ReservationStatus.PENDING,
    },
  ];

  for (const row of reservationRows) {
    const member = savedMembers.get(row.memberEmail);
    const item = savedEquipment.get(row.code);
    if (!member || !item) continue;
    await reservations.save(
      reservations.create({
        member,
        equipment: item,
        startDate: row.start,
        endDate: row.end,
        purpose: row.purpose,
        status: row.status,
      }),
    );
  }

  await app.close();
  console.log('Données laboratoire GLID insérées avec succès.');
}

void seedLabData();
