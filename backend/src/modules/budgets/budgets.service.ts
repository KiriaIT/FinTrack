import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget, BudgetPeriod } from './entities/budget.entity';
import { CreateBudgetDto, UpdateBudgetDto } from './dto/budget.dto';
import { Transaction, TransactionType } from '../transactions/entities/transaction.entity';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async create(userId: string, dto: CreateBudgetDto): Promise<Budget> {
    // Check if budget already exists for this category and period
    const existing = await this.budgetRepository.findOne({
      where: {
        userId,
        categoryId: dto.categoryId,
        period: dto.period || BudgetPeriod.MONTHLY,
      },
    });

    if (existing) {
      throw new ConflictException(
        'ბიუჯეტი ამ კატეგორიისთვის უკვე არსებობს',
      );
    }

    const budget = this.budgetRepository.create({
      ...dto,
      userId,
      period: dto.period || BudgetPeriod.MONTHLY,
    });

    return this.budgetRepository.save(budget);
  }

  async findAll(userId: string): Promise<Array<Budget & { spent: number; percentage: number }>> {
    const budgets = await this.budgetRepository.find({
      where: { userId },
      relations: ['category'],
      order: { createdAt: 'DESC' },
    });

    const periods = [...new Set(budgets.map((budget) => budget.period))];
    const spentByPeriod = new Map<BudgetPeriod, Map<string, number>>();
    await Promise.all(
      periods.map(async (period) => {
        spentByPeriod.set(
          period,
          await this.calculateSpentByCategory(userId, period, budgets),
        );
      }),
    );

    const budgetsWithSpent = budgets.map((budget) => {
      const spent =
        spentByPeriod.get(budget.period)?.get(budget.categoryId) || 0;
      const percentage =
        budget.amount > 0 ? (spent / Number(budget.amount)) * 100 : 0;
      return { ...budget, spent, percentage: Math.min(percentage, 100) };
    });

    return budgetsWithSpent;
  }

  async findOne(id: string, userId: string): Promise<Budget> {
    const budget = await this.budgetRepository.findOne({
      where: { id, userId },
      relations: ['category'],
    });
    if (!budget) {
      throw new NotFoundException('ბიუჯეტი ვერ მოიძებნა');
    }
    return budget;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateBudgetDto,
  ): Promise<Budget> {
    const budget = await this.findOne(id, userId);
    Object.assign(budget, dto);
    return this.budgetRepository.save(budget);
  }

  async remove(id: string, userId: string): Promise<void> {
    const budget = await this.findOne(id, userId);
    await this.budgetRepository.remove(budget);
  }

  private async calculateSpentByCategory(
    userId: string,
    period: BudgetPeriod,
    budgets: Budget[],
  ): Promise<Map<string, number>> {
    const categoryIds = budgets
      .filter((budget) => budget.period === period)
      .map((budget) => budget.categoryId);

    if (categoryIds.length === 0) {
      return new Map();
    }

    const { startDate, endDate } = this.getPeriodRange(period);
    const totals = await this.transactionRepository
      .createQueryBuilder('t')
      .select('t.categoryId', 'categoryId')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('t.categoryId IN (:...categoryIds)', { categoryIds })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
      })
      .groupBy('t.categoryId')
      .getRawMany();

    const spentMap = new Map<string, number>();
    for (const row of totals) {
      spentMap.set(row.categoryId, parseFloat(row.total) || 0);
    }
    return spentMap;
  }

  private getPeriodRange(period: BudgetPeriod): {
    startDate: Date;
    endDate: Date;
  } {
    const now = new Date();

    switch (period) {
      case BudgetPeriod.WEEKLY: {
        const dayOfWeek = now.getDay();
        const startDate = new Date(now);
        startDate.setDate(now.getDate() - dayOfWeek);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        return { startDate, endDate };
      }
      case BudgetPeriod.YEARLY: {
        const startDate = new Date(now.getFullYear(), 0, 1);
        const endDate = new Date(now.getFullYear(), 11, 31);
        return { startDate, endDate };
      }
      case BudgetPeriod.MONTHLY:
      default: {
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        return { startDate, endDate };
      }
    }
  }
}
