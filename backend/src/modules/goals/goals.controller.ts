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
import { GoalsService } from './goals.service';
import { CreateGoalDto, UpdateGoalDto, ContributeGoalDto } from './dto/goal.dto';
import { CurrentUser } from '../../common/decorators';
import { User } from '../auth/entities/user.entity';

@ApiTags('Goals')
@Controller('goals')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all financial goals' })
  async findAll(@CurrentUser() user: User) {
    return this.goalsService.findAll(user.id);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get goals progress summary' })
  async getProgressSummary(@CurrentUser() user: User) {
    return this.goalsService.getProgressSummary(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get goal by ID' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.findOne(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new goal' })
  async create(
    @Body() dto: CreateGoalDto,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.create(user.id, dto);
  }

  @Post(':id/contribute')
  @ApiOperation({ summary: 'Add money towards a goal' })
  async contribute(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ContributeGoalDto,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.contribute(id, user.id, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a goal' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateGoalDto,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.update(id, user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a goal' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.remove(id, user.id);
  }
}
