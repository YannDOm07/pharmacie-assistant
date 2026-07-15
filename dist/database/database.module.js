var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nitrostack/core';
import { DatabaseService } from './database.service.js';
import { MedicineService } from './medicine.service.js';
/**
 * Provides the shared DatabaseService + MedicineService and exports
 * them so feature modules (stock, substitute) can inject the data
 * layer into their tools.
 */
let DatabaseModule = class DatabaseModule {
};
DatabaseModule = __decorate([
    Module({
        name: 'database',
        description: 'MongoDB connection + medicine data-access provider',
        providers: [DatabaseService, MedicineService],
        exports: [DatabaseService, MedicineService]
    })
], DatabaseModule);
export { DatabaseModule };
//# sourceMappingURL=database.module.js.map