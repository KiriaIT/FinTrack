import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import {
  CreateTransactionDto,
  UpdateTransactionDto,
  TransactionFilterDto,
} from './dto/transaction.dto';
import { CurrentUser } from '../../common/decorators';
import { User } from '../auth/entities/user.entity';

@ApiTags('Transactions')
@Controller('transactions')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all transactions with filters and pagination' })
  async findAll(
    @CurrentUser() user: User,
    @Query() filters: TransactionFilterDto,
  ) {
    return this.transactionsService.findAll(user.id, filters);
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent transactions' })
  async getRecent(
    @CurrentUser() user: User,
    @Query('count') count?: number,
  ) {
    return this.transactionsService.getRecent(user.id, count || 5);
  }

  @Get('summary/monthly')
  @ApiOperation({ summary: 'Get monthly income/expense summary' })
  async getMonthlySummary(
    @CurrentUser() user: User,
    @Query('year') year: number,
    @Query('month') month: number,
  ) {
    return this.transactionsService.getMonthlySummary(
      user.id,
      year || new Date().getFullYear(),
      month || new Date().getMonth() + 1,
    );
  }

  @Get('summary/by-category')
  @ApiOperation({ summary: 'Get spending breakdown by category' })
  async getSpendingByCategory(
    @CurrentUser() user: User,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.transactionsService.getSpendingByCategory(
      user.id,
      startDate,
      endDate,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by ID' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.transactionsService.findOne(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new transaction' })
  async create(
    @Body() dto: CreateTransactionDto,
    @CurrentUser() user: User,
  ) {
    return this.transactionsService.create(user.id, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a transaction' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTransactionDto,
    @CurrentUser() user: User,
  ) {
    return this.transactionsService.update(id, user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a transaction' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.transactionsService.remove(id, user.id);
  }
}
