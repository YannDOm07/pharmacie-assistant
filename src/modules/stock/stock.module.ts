import { Module } from '@nitrostack/core';
import { DatabaseModule } from '../../database/database.module.js';
import { StockTools } from './stock.tools.js';

@Module({
  name: 'stock',
  description: 'Search and view medicine inventory',
  imports: [DatabaseModule],
  controllers: [StockTools]
})
export class StockModule {}
