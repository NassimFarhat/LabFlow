import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly repository: Repository<Category>,
  ) {}
  async findAll(query: PaginationQueryDto) {
    const [data, total] = await this.repository.findAndCount({
      where: query.search ? { name: ILike(`%${query.search}%`) } : {},
      relations: { equipment: true },
      order: { name: 'ASC' },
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
      relations: { equipment: true },
    });
    if (!item) throw new NotFoundException('Catégorie introuvable.');
    return item;
  }
  async create(dto: CreateCategoryDto) {
    if (await this.repository.findOneBy({ name: dto.name }))
      throw new ConflictException('Cette catégorie existe déjà.');
    return this.repository.save(this.repository.create(dto));
  }
  async update(id: string, dto: UpdateCategoryDto) {
    const item = await this.findOne(id);
    Object.assign(item, dto);
    return this.repository.save(item);
  }
  async remove(id: string) {
    const item = await this.findOne(id);
    if (item.equipment?.length)
      throw new ConflictException(
        'Impossible de supprimer une catégorie contenant des équipements.',
      );
    await this.repository.remove(item);
  }
}
