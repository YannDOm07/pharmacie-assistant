import { Module } from '@nitrostack/core';
import { DatabaseService } from './database.service.js';
import { MedicineService } from './medicine.service.js';

/**
 * Provides the shared DatabaseService + MedicineService and exports
 * them so feature modules (stock, substitute) can inject the data
 * layer into their tools.
 */
@Module({
  name: 'database',
  description: 'MongoDB connection + medicine data-access provider',
  providers: [DatabaseService, MedicineService],
  exports: [DatabaseService, MedicineService]
})
export class DatabaseModule {}
