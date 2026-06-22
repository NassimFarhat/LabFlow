import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { EquipmentStatus } from '../entities/equipment.entity';
export class CreateEquipmentDto {
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ example: 'EQ-2026-001' }) @IsString() inventoryCode: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiProperty({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity: number;
  @ApiProperty() @IsString() location: string;
  @ApiPropertyOptional({ enum: EquipmentStatus })
  @IsOptional()
  @IsEnum(EquipmentStatus)
  status?: EquipmentStatus;
  @ApiProperty() @IsUUID() categoryId: string;
}
