import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ReservationStatus } from '../entities/reservation.entity';
export class UpdateReservationStatusDto {
  @ApiProperty({ enum: ReservationStatus })
  @IsEnum(ReservationStatus)
  status: ReservationStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() decisionNote?: string;
}
