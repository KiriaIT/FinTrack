import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { CurrenciesService } from './currencies.service';

@ApiTags('Currencies')
@Controller('currencies')
export class CurrenciesController {
  constructor(private readonly currenciesService: CurrenciesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all supported currencies' })
  async findAll() {
    return this.currenciesService.findAll();
  }

  @Get('convert')
  @ApiOperation({ summary: 'Convert amount between currencies' })
  async convert(
    @Query('amount') amount: number,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.currenciesService.convert(Number(amount), from, to);
  }
}
