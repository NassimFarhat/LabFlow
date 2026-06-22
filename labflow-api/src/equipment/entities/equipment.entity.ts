import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { Reservation } from '../../reservations/entities/reservation.entity';
export enum EquipmentStatus {
  AVAILABLE = 'AVAILABLE',
  MAINTENANCE = 'MAINTENANCE',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE',
}
@Entity('equipment')
export class Equipment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ length: 120 }) name: string;
  @Column({ unique: true, length: 40 }) inventoryCode: string;
  @Column({ nullable: true, type: 'text' }) description?: string;
  @Column({ type: 'int', default: 1 }) quantity: number;
  @Column({ type: 'int', default: 1 }) availableQuantity: number;
  @Column({ length: 120 }) location: string;
  @Column({
    type: 'enum',
    enum: EquipmentStatus,
    default: EquipmentStatus.AVAILABLE,
  })
  status: EquipmentStatus;
  @ManyToOne(() => Category, (category) => category.equipment, {
    eager: true,
    onDelete: 'RESTRICT',
  })
  category: Category;
  @OneToMany(() => Reservation, (reservation) => reservation.equipment)
  reservations: Reservation[];
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updatedAt: Date;
}
