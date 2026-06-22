import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Event } from '../../events/entities/event.entity';
import { Reservation } from '../../reservations/entities/reservation.entity';
import { User } from '../../users/entities/user.entity';

export enum MemberType {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  RESEARCHER = 'RESEARCHER',
}

export enum MemberStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Entity('members')
export class Member {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 20 })
  cin: string;

  @Column({ length: 80 })
  firstName: string;

  @Column({ length: 80 })
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true, length: 30 })
  phone?: string;

  @Column({ type: 'enum', enum: MemberType })
  type: MemberType;

  @Column({ type: 'enum', enum: MemberStatus, default: MemberStatus.ACTIVE })
  status: MemberStatus;

  @OneToOne(() => User, (user) => user.member)
  user?: User;

  @OneToMany(() => Reservation, (reservation) => reservation.member)
  reservations: Reservation[];

  @OneToMany(() => Event, (event) => event.createdBy)
  createdEvents: Event[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
