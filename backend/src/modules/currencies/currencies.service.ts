import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Currency } from './entities/currency.entity';

/** Default currencies seeded on app startup */
const DEFAULT_CURRENCIES: Partial<Currency>[] = [
  { code: 'GEL', name: 'ქართული ლარი', symbol: '₾', exchangeRate: 1 },
  { code: 'USD', name: 'აშშ დოლარი', symbol: '$', exchangeRate: 0.37 },
  { code: 'EUR', name: 'ევრო', symbol: '€', exchangeRate: 0.34 },
  { code: 'GBP', name: 'ბრიტანული ფუნტი', symbol: '£', exchangeRate: 0.29 },
  { code: 'TRY', name: 'თურქული ლირა', symbol: '₺', exchangeRate: 14.2 },
  { code: 'RUB', name: 'რუსული რუბლი', symbol: '₽', exchangeRate: 33.5 },
];

@Injectable()
export class CurrenciesService implements OnModuleInit {
  constructor(
    @InjectRepository(Currency)
    private readonly currencyRepository: Repository<Currency>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedDefaults();
  }

  private async seedDefaults(): Promise<void> {
    const count = await this.currencyRepository.count();
    if (count > 0) return;

    const currencies = DEFAULT_CURRENCIES.map((c) =>
      this.currencyRepository.create(c),
    );
    await this.currencyRepository.save(currencies);
  }

  async findAll(): Promise<Currency[]> {
    return this.currencyRepository.find({ order: { code: 'ASC' } });
  }

  async findOne(code: string): Promise<Currency | null> {
    return this.currencyRepository.findOne({ where: { code } });
  }

  /** Convert amount from one currency to another using GEL as base */
  async convert(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
  ): Promise<{ amount: number; rate: number; from: string; to: string }> {
    const from = await this.currencyRepository.findOne({
      where: { code: fromCurrency },
    });
    const to = await this.currencyRepository.findOne({
      where: { code: toCurrency },
    });

    if (!from || !to) {
      throw new Error('ვალუტა ვერ მოიძებნა');
    }

    // Convert through GEL as base: amount_in_GEL = amount / from.rate, then * to.rate
    const amountInGEL = amount / Number(from.exchangeRate);
    const convertedAmount = amountInGEL * Number(to.exchangeRate);
    const rate = Number(to.exchangeRate) / Number(from.exchangeRate);

    return {
      amount: Math.round(convertedAmount * 100) / 100,
      rate: Math.round(rate * 1000000) / 1000000,
      from: fromCurrency,
      to: toCurrency,
    };
  }
}
