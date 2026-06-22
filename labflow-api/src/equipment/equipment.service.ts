import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { CreateEquipmentDto } from './dto/create-equipment.dto';
import { EquipmentQueryDto } from './dto/equipment-query.dto';
import { UpdateEquipmentDto } from './dto/update-equipment.dto';
import { Equipment } from './entities/equipment.entity';
@Injectable()
export class EquipmentService {
  constructor(
    @InjectRepository(Equipment)
    private readonly repository: Repository<Equipment>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}
  async findAll(query: EquipmentQueryDto) {
    const base: FindOptionsWhere<Equipment> = {};
    if (query.categoryId) base.category = { id: query.categoryId };
    if (query.status) base.status = query.status;
    const where = query.search
      ? [
          { ...base, name: ILike(`%${query.search}%`) },
          { ...base, inventoryCode: ILike(`%${query.search}%`) },
          { ...base, location: ILike(`%${query.search}%`) },
        ]
      : base;
    const [data, total] = await this.repository.findAndCount({
      where,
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
  async findOne(id: string) {
    const item = await this.repository.findOne({
      where: { id },
      relations: { category: true, reservations: true },
    });
    if (!item) throw new NotFoundException('Équipement introuvable.');
    return item;
  }
  private async category(id: string) {
    const category = await this.categoriesRepository.findOneBy({ id });
    if (!category) throw new NotFoundException('Catégorie introuvable.');
    return category;
  }
  async create(dto: CreateEquipmentDto) {
    if (await this.repository.findOneBy({ inventoryCode: dto.inventoryCode }))
      throw new ConflictException('Ce code inventaire existe déjà.');
    const category = await this.category(dto.categoryId);
    return this.repository.save(
      this.repository.create({
        ...dto,
        availableQuantity: dto.quantity,
        category,
      }),
    );
  }
  async update(id: string, dto: UpdateEquipmentDto) {
    const item = await this.findOne(id);
    if (dto.quantity !== undefined) {
      const reserved = item.quantity - item.availableQuantity;
      if (dto.quantity < reserved)
        throw new BadRequestException(
          'La quantité ne peut pas être inférieure au nombre déjà réservé.',
        );
      item.availableQuantity = dto.quantity - reserved;
      item.quantity = dto.quantity;
    }
    if (dto.categoryId) item.category = await this.category(dto.categoryId);
    if (dto.name !== undefined) item.name = dto.name;
    if (dto.inventoryCode !== undefined) item.inventoryCode = dto.inventoryCode;
    if (dto.description !== undefined) item.description = dto.description;
    if (dto.location !== undefined) item.location = dto.location;
    if (dto.status !== undefined) item.status = dto.status;
    return this.repository.save(item);
  }
  async remove(id: string) {
    const item = await this.findOne(id);
    if (item.reservations?.length)
      throw new ConflictException(
        'Impossible de supprimer un équipement déjà réservé.',
      );
    await this.repository.remove(item);
  }
}
