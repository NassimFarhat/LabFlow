import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { MemberStatus, MemberType } from '../entities/member.entity';

export class CreateMemberDto {
  @ApiProperty({ example: '12345678' })
  @IsString()
  @Length(8, 20)
  cin: string;

  @ApiProperty({ example: 'Amira' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Ben Salah' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'amira@iit.tn' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+216 20 000 000' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ enum: MemberType })
  @IsEnum(MemberType)
  type: MemberType;

  @ApiPropertyOptional({ enum: MemberStatus })
  @IsOptional()
  @IsEnum(MemberStatus)
  status?: MemberStatus;
}
