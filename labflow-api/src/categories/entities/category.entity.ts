import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Equipment } from '../../equipment/entities/equipment.entity';
@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true, length: 100 }) name: string;
  @Column({ nullable: true, type: 'text' }) description?: string;
  @Column({ default: 'category', length: 60 }) icon: string;
  @OneToMany(() => Equipment, (equipment) => equipment.category)
  equipment: Equipment[];
  @CreateDateColumn({ type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ type: 'timestamptz' }) updatedAt: Date;
}
