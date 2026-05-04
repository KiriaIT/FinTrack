import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { CurrentUser } from '../../common/decorators';
import { User } from '../auth/entities/user.entity';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard summary for current month' })
  async getDashboardSummary(@CurrentUser() user: User) {
    return this.analyticsService.getDashboardSummary(user.id);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get monthly income/expense trends' })
  async getMonthlyTrends(
    @CurrentUser() user: User,
    @Query('months') months?: number,
  ) {
    return this.analyticsService.getMonthlyTrends(user.id, months || 6);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get expense breakdown by category' })
  async getCategoryBreakdown(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getCategoryBreakdown(
      user.id,
      startDate,
      endDate,
    );
  }

  @Get('daily')
  @ApiOperation({ summary: 'Get daily spending for a month' })
  async getDailySpending(
    @CurrentUser() user: User,
    @Query('year') year?: number,
    @Query('month') month?: number,
  ) {
    const now = new Date();
    return this.analyticsService.getDailySpending(
      user.id,
      year || now.getFullYear(),
      month || now.getMonth() + 1,
    );
  }
}
