import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/entities/category.entity';
import { Equipment } from '../equipment/entities/equipment.entity';
import { Event } from '../events/entities/event.entity';
import { Member } from '../members/entities/member.entity';
import { Reservation } from '../reservations/entities/reservation.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([Member, Category, Equipment, Reservation, Event]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
