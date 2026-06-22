import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface';
import { Member } from '../members/entities/member.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Event } from './entities/event.entity';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event) private readonly repository: Repository<Event>,
    @InjectRepository(Member)
    private readonly membersRepository: Repository<Member>,
  ) {}
  async findAll(query: PaginationQueryDto) {
    const [data, total] = await this.repository.findAndCount({
      where: query.search
        ? [
            { title: ILike(`%${query.search}%`) },
            { location: ILike(`%${query.search}%`) },
          ]
        : {},
      order: { startDate: 'ASC' },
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
  async findOne(id: string) {
    const item = await this.repository.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Événement introuvable.');
    return item;
  }
  async create(dto: CreateEventDto, user: AuthenticatedUser) {
    const startDate = new Date(dto.startDate),
      endDate = new Date(dto.endDate);
    if (startDate >= endDate)
      throw new BadRequestException(
        'La date de fin doit être postérieure à la date de début.',
      );
    const createdBy = user.memberId
      ? await this.membersRepository.findOneBy({ id: user.memberId })
      : undefined;
    return this.repository.save(
      this.repository.create({
        ...dto,
        startDate,
        endDate,
        createdBy: createdBy ?? undefined,
        participants: [],
      }),
    );
  }
  async update(id: string, dto: UpdateEventDto) {
    const item = await this.findOne(id);
    if (dto.startDate) item.startDate = new Date(dto.startDate);
    if (dto.endDate) item.endDate = new Date(dto.endDate);
    if (dto.title !== undefined) item.title = dto.title;
    if (dto.description !== undefined) item.description = dto.description;
    if (dto.location !== undefined) item.location = dto.location;
    if (dto.capacity !== undefined) item.capacity = dto.capacity;
    if (dto.status !== undefined) item.status = dto.status;
    if (item.startDate >= item.endDate)
      throw new BadRequestException('Dates invalides.');
    return this.repository.save(item);
  }
  async remove(id: string) {
    await this.repository.remove(await this.findOne(id));
  }
  async join(id: string, user: AuthenticatedUser) {
    if (!user.memberId)
      throw new ForbiddenException('Aucun profil membre associé.');
    const event = await this.findOne(id);
    const member = await this.membersRepository.findOneBy({
      id: user.memberId,
    });
    if (!member) throw new NotFoundException('Membre introuvable.');
    if (event.participants.some((p) => p.id === member.id)) return event;
    if (event.participants.length >= event.capacity)
      throw new BadRequestException('La capacité maximale est atteinte.');
    event.participants.push(member);
    return this.repository.save(event);
  }
  async leave(id: string, user: AuthenticatedUser) {
    if (!user.memberId)
      throw new ForbiddenException('Aucun profil membre associé.');
    const event = await this.findOne(id);
    event.participants = event.participants.filter(
      (p) => p.id !== user.memberId,
    );
    return this.repository.save(event);
  }
}
