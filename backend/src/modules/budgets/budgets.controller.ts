import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { BudgetsService } from './budgets.service';
import { CreateBudgetDto, UpdateBudgetDto } from './dto/budget.dto';
import { CurrentUser } from '../../common/decorators';
import { User } from '../auth/entities/user.entity';

@ApiTags('Budgets')
@Controller('budgets')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class BudgetsController {
  constructor(private readonly budgetsService: BudgetsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all budgets with spent amounts' })
  async findAll(@CurrentUser() user: User) {
    return this.budgetsService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get budget by ID' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.budgetsService.findOne(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new budget' })
  async create(
    @Body() dto: CreateBudgetDto,
    @CurrentUser() user: User,
  ) {
    return this.budgetsService.create(user.id, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a budget' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBudgetDto,
    @CurrentUser() user: User,
  ) {
    return this.budgetsService.update(id, user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a budget' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.budgetsService.remove(id, user.id);
  }
}
