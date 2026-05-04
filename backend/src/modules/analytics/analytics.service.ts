import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from '../transactions/entities/transaction.entity';

export interface MonthlyTrend {
  month: string;
  income: number;
  expense: number;
  balance: number;
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  icon: string;
  color: string;
  total: number;
  percentage: number;
  count: number;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
  averageExpense: number;
  topCategory: string | null;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  /** Get dashboard summary for the current month */
  async getDashboardSummary(userId: string): Promise<DashboardSummary> {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split('T')[0];
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];

    const result = await this.transactionRepository
      .createQueryBuilder('t')
      .select('t.type', 'type')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'total')
      .addSelect('COUNT(*)', 'count')
      .where('t.userId = :userId', { userId })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('t.type')
      .getRawMany();

    const incomeRow = result.find((r) => r.type === TransactionType.INCOME);
    const expenseRow = result.find((r) => r.type === TransactionType.EXPENSE);

    const totalIncome = parseFloat(incomeRow?.total) || 0;
    const totalExpense = parseFloat(expenseRow?.total) || 0;
    const expenseCount = parseInt(expenseRow?.count) || 0;

    // Get top spending category
    const topCat = await this.transactionRepository
      .createQueryBuilder('t')
      .leftJoin('t.category', 'c')
      .select('c.name', 'name')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('c.name')
      .orderBy('total', 'DESC')
      .limit(1)
      .getRawOne();

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount:
        (parseInt(incomeRow?.count) || 0) + expenseCount,
      averageExpense: expenseCount > 0 ? totalExpense / expenseCount : 0,
      topCategory: topCat?.name || null,
    };
  }

  /** Get monthly income/expense trends for the last N months */
  async getMonthlyTrends(
    userId: string,
    months: number = 6,
  ): Promise<MonthlyTrend[]> {
    const now = new Date();
    const monthKeys: string[] = [];
    const monthMeta = new Map<
      string,
      { month: string; income: number; expense: number }
    >();

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('ka-GE', { month: 'short' });
      monthKeys.push(key);
      monthMeta.set(key, {
        month: monthName,
        income: 0,
        expense: 0,
      });
    }

    const firstDate = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1)
      .toISOString()
      .split('T')[0];
    const lastDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split('T')[0];

    const rows = await this.transactionRepository
      .createQueryBuilder('t')
      .select(`TO_CHAR(t.date, 'YYYY-MM')`, 'monthKey')
      .addSelect('t.type', 'type')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('t.date BETWEEN :firstDate AND :lastDate', {
        firstDate,
        lastDate,
      })
      .groupBy(`TO_CHAR(t.date, 'YYYY-MM')`)
      .addGroupBy('t.type')
      .getRawMany();

    for (const row of rows) {
      const month = monthMeta.get(row.monthKey as string);
      if (!month) continue;
      if (row.type === TransactionType.INCOME) {
        month.income = parseFloat(row.total) || 0;
      } else if (row.type === TransactionType.EXPENSE) {
        month.expense = parseFloat(row.total) || 0;
      }
    }

    return monthKeys.map((key) => {
      const value = monthMeta.get(key)!;
      return {
        month: value.month,
        income: value.income,
        expense: value.expense,
        balance: value.income - value.expense,
      };
    });
  }

  /** Get expense breakdown by category for a date range */
  async getCategoryBreakdown(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<CategoryBreakdown[]> {
    const result = await this.transactionRepository
      .createQueryBuilder('t')
      .leftJoin('t.category', 'c')
      .select('c.id', 'categoryId')
      .addSelect('c.name', 'categoryName')
      .addSelect('c.icon', 'icon')
      .addSelect('c.color', 'color')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'total')
      .addSelect('COUNT(*)', 'count')
      .where('t.userId = :userId', { userId })
      .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('c.id')
      .addGroupBy('c.name')
      .addGroupBy('c.icon')
      .addGroupBy('c.color')
      .orderBy('total', 'DESC')
      .getRawMany();

    const totalExpense = result.reduce(
      (sum, r) => sum + parseFloat(r.total),
      0,
    );

    return result.map((r) => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName || 'სხვა',
      icon: r.icon || '📦',
      color: r.color || '#78716c',
      total: parseFloat(r.total),
      percentage:
        totalExpense > 0
          ? Math.round((parseFloat(r.total) / totalExpense) * 100)
          : 0,
      count: parseInt(r.count),
    }));
  }

  /** Get daily spending for the current month */
  async getDailySpending(
    userId: string,
    year: number,
    month: number,
  ): Promise<Array<{ date: string; amount: number }>> {
    const startDate = new Date(year, month - 1, 1)
      .toISOString()
      .split('T')[0];
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];

    const result = await this.transactionRepository
      .createQueryBuilder('t')
      .select('t.date', 'date')
      .addSelect('COALESCE(SUM(t.amount), 0)', 'amount')
      .where('t.userId = :userId', { userId })
      .andWhere('t.type = :type', { type: TransactionType.EXPENSE })
      .andWhere('t.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .groupBy('t.date')
      .orderBy('t.date', 'ASC')
      .getRawMany();

    return result.map((r) => ({
      date: r.date,
      amount: parseFloat(r.amount),
    }));
  }
}
