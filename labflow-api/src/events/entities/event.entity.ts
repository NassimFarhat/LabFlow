import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Member } from '../../members/entities/member.entity';
export enum EventStatus {
  PLANNED = 'PLANNED',
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}
@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ length: 140 }) title: string;
  @Column({ type: 'text' }) description: string;
  @Column({ type: 'timestamptz' }) startDate: Date;
  @Column({ type: 'timestamptz' }) endDate: Date;
  @Column({ length: 140 }) location: string;
  @Column({ type: 'int', default: 20 }) capacity: number;
  @Column({ type: 'enum', enum: EventStatus, default: EventStatus.PLANNED })
  status: EventStatus;
  @ManyToOne(() => Member, (member) => member.createdEvents, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  createdBy?: Member;
  @ManyToMany(() => Member, { eager: true })
  @JoinTable({ name: 'event_participants' })
  participants: Member[];
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updatedAt: Date;
}
