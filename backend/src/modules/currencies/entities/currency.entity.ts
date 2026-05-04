import {
  Entity,
  PrimaryColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

@Entity('currencies')
export class Currency {
  @PrimaryColumn()
  code: string;

  @Column()
  name: string;

  @Column()
  symbol: string;

  @Column('decimal', { precision: 12, scale: 6, default: 1 })
  exchangeRate: number;

  @UpdateDateColumn()
  updatedAt: Date;
}
