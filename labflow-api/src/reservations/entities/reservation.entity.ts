import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Equipment } from '../../equipment/entities/equipment.entity';
import { Member } from '../../members/entities/member.entity';
export enum ReservationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}
@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ type: 'timestamptz' }) startDate: Date;
  @Column({ type: 'timestamptz' }) endDate: Date;
  @Column({ type: 'text' }) purpose: string;
  @Column({
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  status: ReservationStatus;
  @Column({ nullable: true, type: 'text' }) decisionNote?: string;
  @ManyToOne(() => Member, (member) => member.reservations, {
    eager: true,
    onDelete: 'RESTRICT',
  })
  member: Member;
  @ManyToOne(() => Equipment, (equipment) => equipment.reservations, {
    eager: true,
    onDelete: 'RESTRICT',
  })
  equipment: Equipment;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updatedAt: Date;
}
