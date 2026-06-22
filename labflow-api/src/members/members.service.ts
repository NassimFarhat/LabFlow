import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { PaginatedResponse } from '../common/interfaces/paginated-response.interface';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { Member } from './entities/member.entity';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(Member) private readonly repository: Repository<Member>,
  ) {}

  async findAll(query: PaginationQueryDto): Promise<PaginatedResponse<Member>> {
    const [data, total] = await this.repository.findAndCount({
      where: query.search
        ? [
            { firstName: ILike(`%${query.search}%`) },
            { lastName: ILike(`%${query.search}%`) },
            { email: ILike(`%${query.search}%`) },
            { cin: ILike(`%${query.search}%`) },
          ]
        : {},
      order: { createdAt: 'DESC' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    });
    return {
      data,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
    };
  }

  async findOne(id: string): Promise<Member> {
    const member = await this.repository.findOne({
      where: { id },
      relations: { reservations: true },
    });
    if (!member) throw new NotFoundException('Membre introuvable.');
    return member;
  }

  async create(dto: CreateMemberDto): Promise<Member> {
    const duplicate = await this.repository.findOne({
      where: [{ cin: dto.cin }, { email: dto.email.toLowerCase() }],
    });
    if (duplicate)
      throw new ConflictException('Le CIN ou l’adresse e-mail existe déjà.');
    return this.repository.save(
      this.repository.create({ ...dto, email: dto.email.toLowerCase() }),
    );
  }

  async update(id: string, dto: UpdateMemberDto): Promise<Member> {
    const member = await this.findOne(id);
    Object.assign(
      member,
      dto,
      dto.email ? { email: dto.email.toLowerCase() } : {},
    );
    return this.repository.save(member);
  }

  async remove(id: string): Promise<void> {
    const member = await this.findOne(id);
    await this.repository.remove(member);
  }
}
