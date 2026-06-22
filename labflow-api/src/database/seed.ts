import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { AppModule } from '../app.module';
import { UserRole } from '../common/enums/user-role.enum';
import { User } from '../users/entities/user.entity';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const users = app.get<Repository<User>>(getRepositoryToken(User));
  const dataSource = app.get(DataSource);

  const reset = process.env.SEED_RESET === 'true';
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@iit.tn';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'LabFlow@2026';
  const adminFirstName = process.env.SEED_ADMIN_FIRST_NAME ?? 'Administrateur';
  const adminLastName = process.env.SEED_ADMIN_LAST_NAME ?? 'LabFlow';

  if (reset) {
    await dataSource.query(`
      TRUNCATE TABLE
        reservations,
        event_participants,
        events,
        equipment,
        categories,
        users,
        members
      RESTART IDENTITY CASCADE
    `);
    console.log('Base réinitialisée : données métier supprimées.');
  }

  const existingAdmin = await users.findOneBy({ email: adminEmail });
  if (!existingAdmin) {
    await users.save(
      users.create({
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPassword, 12),
        firstName: adminFirstName,
        lastName: adminLastName,
        role: UserRole.ADMIN,
        isActive: true,
      }),
    );
    console.log(`Compte administrateur créé : ${adminEmail}`);
  } else if (reset) {
    existingAdmin.passwordHash = await bcrypt.hash(adminPassword, 12);
    existingAdmin.firstName = adminFirstName;
    existingAdmin.lastName = adminLastName;
    existingAdmin.role = UserRole.ADMIN;
    existingAdmin.isActive = true;
    existingAdmin.member = null;
    await users.save(existingAdmin);
    console.log(`Compte administrateur réinitialisé : ${adminEmail}`);
  } else {
    console.log(`Compte administrateur existant conservé : ${adminEmail}`);
  }

  await app.close();
  console.log(
    'Initialisation terminée. Ajoutez vos membres, catégories et équipements via l’application.',
  );
}

void seed();
