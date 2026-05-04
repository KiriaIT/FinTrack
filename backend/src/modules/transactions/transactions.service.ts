import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like, FindOptionsWhere } from 'typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import {
  CreateTransactionDto,
  UpdateTransactionDto,
  TransactionFilterDto,
} from './dto/transaction.dto';
import { PaginatedResponse } from '../../common/dto/pagination.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async create(
    userId: string,
    dto: CreateTransactionDto,
  ): Promise<Transaction> {
    const transaction = this.transactionRepository.create({
      ...dto,
      userId,
    });
    return this.transactionRepository.save(transaction);
  }

  async findAll(
    userId: string,
    filters: TransactionFilterDto,
  ): Promise<PaginatedResponse<Transaction>> {
    const {
      type,
      categoryId,
      startDate,
      endDate,
      search,
      page = 1,
      limit = 20,
      sortBy = 'date',
      sortOrder = 'DESC',
    } = filters;

    const where: FindOptionsWhere<Transaction> = { userId };

    if (type) {
      where.type = type;
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (startDate && endDate) {
      where.date = Between(new Date(startDate), new Date(endDate));
    }
    if (search) {
      where.description = Like(`%${search}%`);
    }

    const allowedSortFields = ['date', 'amount', 'createdAt'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'date';

    const [data, total] = await this.transactionRepository.findAndCount({
      where,
      relations: ['category'],
      order: { [safeSortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id, userId },
      relations: ['category'],
    });
    if (!transaction) {
      throw new NotFoundException('ტრანზაქცია ვერ მოიძებნა');
    }
    return transaction;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateTransactionDto,
  ): Promise<Transaction> {
    const transaction = await this.findOne(id, userId);
    Object.assign(transaction, dto);
    return this.transactionRepository.save(transaction);
  }

  async remove(id: string, userId: string): Promise<void> {
    const transaction = await this.findOne(id, userId);
    await this.transactionRepository.remove(transaction);
  }

  /** Get monthly summary for the user */
  async getMonthlySummary(
    userId: string,
    year: number,
    month: number,
  ): Promise<{ income: number; expense: number; balance: number }> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const result = await this.transactionRepository
      .createQueryBuilder('t')
      .select('t.type', 'type')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      })
      .groupBy('t.type')
      .getRawMany();

    const income =
      parseFloat(
        result.find((r) => r.type === TransactionType.INCOME)?.total,
      ) || 0;
    const expense =
      parseFloat(
        result.find((r) => r.type === TransactionType.EXPENSE)?.total,
      ) || 0;

    return { income, expense, balance: income - expense };
  }

  /** Get spending by category for a date range */
  async getSpendingByCategory(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<Array<{ categoryId: string; categoryName: string; total: number; color: string; icon: string }>> {
    const result = await this.transactionRepository
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.category', 'c')
      .select('c.id', 'categoryId')
      .addSelect('c.name', 'categoryName')
      .addSelect('c.color', 'color')
      .addSelect('c.icon', 'icon')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('c.id')
      .addGroupBy('c.name')
      .addGroupBy('c.color')
      .addGroupBy('c.icon')
      .orderBy('total', 'DESC')
      .getRawMany();

    return result.map((r) => ({
      ...r,
      total: parseFloat(r.total),
    }));
  }

  /** Get recent transactions */
  async getRecent(userId: string, count: number = 5): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { userId },
      relations: ['category'],
      order: { date: 'DESC', createdAt: 'DESC' },
      take: count,
    });
  }
}
