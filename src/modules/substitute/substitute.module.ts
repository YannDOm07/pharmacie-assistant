import { Module } from '@nitrostack/core';
import { DatabaseModule } from '../../database/database.module.js';
import { SubstituteTools } from './substitute.tools.js';

@Module({
  name: 'substitute',
  description: 'Compare and pick alternative medicines',
  imports: [DatabaseModule],
  controllers: [SubstituteTools]
})
export class SubstituteModule {}
