import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { ILike, Repository } from 'typeorm';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { PaginatedResponse } from '../common/interfaces/paginated-response.interface';
import { Member } from '../members/entities/member.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(Member)
    private readonly membersRepository: Repository<Member>,
  ) {}

  async findAll(query: PaginationQueryDto): Promise<PaginatedResponse<User>> {
    const { page, limit, search } = query;
    const [data, total] = await this.usersRepository.findAndCount({
      where: search
        ? [
            { email: ILike(`%${search}%`) },
            { firstName: ILike(`%${search}%`) },
            { lastName: ILike(`%${search}%`) },
          ]
        : {},
      relations: { member: true },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { member: true },
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable.');
    return user;
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: { member: true },
    });
  }

  async create(dto: CreateUserDto): Promise<User> {
    const existing = await this.usersRepository.findOneBy({
      email: dto.email.toLowerCase(),
    });
    if (existing)
      throw new ConflictException('Cette adresse e-mail est déjà utilisée.');
    const member = dto.memberId
      ? await this.membersRepository.findOneBy({ id: dto.memberId })
      : null;
    if (dto.memberId && !member)
      throw new NotFoundException('Membre introuvable.');

    const user = this.usersRepository.create({
      email: dto.email.toLowerCase(),
      passwordHash: await bcrypt.hash(dto.password, 12),
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: dto.role,
      member,
    });
    return this.usersRepository.save(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (dto.email && dto.email.toLowerCase() !== user.email) {
      const duplicate = await this.usersRepository.findOneBy({
        email: dto.email.toLowerCase(),
      });
      if (duplicate)
        throw new ConflictException('Cette adresse e-mail est déjà utilisée.');
      user.email = dto.email.toLowerCase();
    }
    if (dto.password) user.passwordHash = await bcrypt.hash(dto.password, 12);
    if (dto.firstName) user.firstName = dto.firstName;
    if (dto.lastName) user.lastName = dto.lastName;
    if (dto.role) user.role = dto.role;
    if (dto.memberId) {
      const member = await this.membersRepository.findOneBy({
        id: dto.memberId,
      });
      if (!member) throw new NotFoundException('Membre introuvable.');
      user.member = member;
    }
    return this.usersRepository.save(user);
  }

  async toggleStatus(id: string): Promise<User> {
    const user = await this.findById(id);
    user.isActive = !user.isActive;
    return this.usersRepository.save(user);
  }
}
