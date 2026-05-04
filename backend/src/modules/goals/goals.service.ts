import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Goal, GoalStatus } from './entities/goal.entity';
import { CreateGoalDto, UpdateGoalDto, ContributeGoalDto } from './dto/goal.dto';

@Injectable()
export class GoalsService {
  constructor(
    @InjectRepository(Goal)
    private readonly goalRepository: Repository<Goal>,
  ) {}

  async create(userId: string, dto: CreateGoalDto): Promise<Goal> {
    const goal = this.goalRepository.create({
      ...dto,
      userId,
    });
    return this.goalRepository.save(goal);
  }

  async findAll(userId: string): Promise<Goal[]> {
    return this.goalRepository.find({
      where: { userId },
      order: { status: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Goal> {
    const goal = await this.goalRepository.findOne({
      where: { id, userId },
    });
    if (!goal) {
      throw new NotFoundException('ფინანსური მიზანი ვერ მოიძებნა');
    }
    return goal;
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateGoalDto,
  ): Promise<Goal> {
    const goal = await this.findOne(id, userId);
    Object.assign(goal, dto);

    // Auto-complete if current amount reaches target
    if (Number(goal.currentAmount) >= Number(goal.targetAmount)) {
      goal.status = GoalStatus.COMPLETED;
    }

    return this.goalRepository.save(goal);
  }

  async contribute(
    id: string,
    userId: string,
    dto: ContributeGoalDto,
  ): Promise<Goal> {
    const goal = await this.findOne(id, userId);

    goal.currentAmount = Number(goal.currentAmount) + dto.amount;

    // Auto-complete if target reached
    if (goal.currentAmount >= Number(goal.targetAmount)) {
      goal.status = GoalStatus.COMPLETED;
    }

    return this.goalRepository.save(goal);
  }

  async remove(id: string, userId: string): Promise<void> {
    const goal = await this.findOne(id, userId);
    await this.goalRepository.remove(goal);
  }

  /** Get progress summary for all active goals */
  async getProgressSummary(
    userId: string,
  ): Promise<{
    totalGoals: number;
    activeGoals: number;
    completedGoals: number;
    totalTarget: number;
    totalSaved: number;
  }> {
    const goals = await this.goalRepository.find({ where: { userId } });

    const totalGoals = goals.length;
    const activeGoals = goals.filter(
      (g) => g.status === GoalStatus.ACTIVE,
    ).length;
    const completedGoals = goals.filter(
      (g) => g.status === GoalStatus.COMPLETED,
    ).length;
    const totalTarget = goals.reduce(
      (sum, g) => sum + Number(g.targetAmount),
      0,
    );
    const totalSaved = goals.reduce(
      (sum, g) => sum + Number(g.currentAmount),
      0,
    );

    return {
      totalGoals,
      activeGoals,
      completedGoals,
      totalTarget,
      totalSaved,
    };
  }
}
