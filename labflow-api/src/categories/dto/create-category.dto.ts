import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
export class CreateCategoryDto {
  @ApiProperty({ example: 'Matériel audiovisuel' })
  @IsString()
  @MaxLength(100)
  name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ example: 'videocam' })
  @IsOptional()
  @IsString()
  icon?: string;
}
