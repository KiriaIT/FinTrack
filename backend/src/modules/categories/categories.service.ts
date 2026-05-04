import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category, CategoryType } from './entities/category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

/** Default categories seeded for every new user */
const DEFAULT_CATEGORIES = [
  { name: 'ხელფასი', icon: '💰', color: '#10b981', type: CategoryType.INCOME },
  { name: 'ფრილანსი', icon: '💻', color: '#06b6d4', type: CategoryType.INCOME },
  { name: 'ინვესტიცია', icon: '📈', color: '#8b5cf6', type: CategoryType.INCOME },
  { name: 'საჩუქარი', icon: '🎁', color: '#f59e0b', type: CategoryType.INCOME },
  { name: 'სხვა შემოსავალი', icon: '💵', color: '#6366f1', type: CategoryType.INCOME },
  { name: 'კვება', icon: '🍔', color: '#ef4444', type: CategoryType.EXPENSE },
  { name: 'ტრანსპორტი', icon: '🚗', color: '#f97316', type: CategoryType.EXPENSE },
  { name: 'გართობა', icon: '🎬', color: '#a855f7', type: CategoryType.EXPENSE },
  { name: 'კომუნალური', icon: '🏠', color: '#0ea5e9', type: CategoryType.EXPENSE },
  { name: 'ჯანმრთელობა', icon: '🏥', color: '#14b8a6', type: CategoryType.EXPENSE },
  { name: 'განათლება', icon: '📚', color: '#6366f1', type: CategoryType.EXPENSE },
  { name: 'ტანსაცმელი', icon: '👕', color: '#ec4899', type: CategoryType.EXPENSE },
  { name: 'სხვა ხარჯი', icon: '📦', color: '#78716c', type: CategoryType.EXPENSE },
];

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async seedDefaults(userId: string): Promise<void> {
    const existing = await this.categoryRepository.count({ where: { userId } });
    if (existing > 0) return;

    const categories = DEFAULT_CATEGORIES.map((cat) =>
      this.categoryRepository.create({ ...cat, userId, isDefault: true }),
    );
    await this.categoryRepository.save(categories);
  }

  async findAll(userId: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { userId },
      order: { type: 'ASC', name: 'ASC' },
    });
  }

  async findByType(userId: string, type: CategoryType): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { userId, type },
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id, userId },
    });
    if (!category) {
      throw new NotFoundException('კატეგორია ვერ მოიძებნა');
    }
    return category;
  }

  async create(userId: string, dto: CreateCategoryDto): Promise<Category> {
    const category = this.categoryRepository.create({ ...dto, userId });
    return this.categoryRepository.save(category);
  }

  async update(id: string, userId: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id, userId);
    Object.assign(category, dto);
    return this.categoryRepository.save(category);
  }

  async remove(id: string, userId: string): Promise<void> {
    const category = await this.findOne(id, userId);
    await this.categoryRepository.remove(category);
  }
}
