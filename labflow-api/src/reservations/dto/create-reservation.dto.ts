import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';
export class CreateReservationDto {
  @ApiProperty() @IsUUID() equipmentId: string;
  @ApiPropertyOptional({ description: 'Réservé aux administrateurs' })
  @IsOptional()
  @IsUUID()
  memberId?: string;
  @ApiProperty() @IsDateString() startDate: string;
  @ApiProperty() @IsDateString() endDate: string;
  @ApiProperty() @IsString() purpose: string;
}
