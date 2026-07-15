var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, ConfigService } from '@nitrostack/core';
import mongoose from 'mongoose';
/**
 * Manages the single shared Mongoose connection to the MongoDB
 * `Yannick` database. All medicine-backed tools depend on this
 * service to ensure a connection is established before querying.
 */
let DatabaseService = class DatabaseService {
    config;
    connecting = null;
    constructor(config) {
        this.config = config;
    }
    /**
     * Idempotently establish (or reuse) the Mongoose connection.
     */
    async connect() {
        if (mongoose.connection.readyState === 1) {
            return mongoose;
        }
        if (this.connecting) {
            return this.connecting;
        }
        const uri = this.config.get('MONGODB_URI') || process.env.MONGODB_URI;
        if (!uri) {
            throw new Error('MONGODB_URI is not configured in the environment');
        }
        this.connecting = mongoose.connect(uri).then((m) => {
            this.connecting = null;
            return m;
        });
        return this.connecting;
    }
};
DatabaseService = __decorate([
    Injectable({ deps: [ConfigService] }),
    __metadata("design:paramtypes", [ConfigService])
], DatabaseService);
export { DatabaseService };
//# sourceMappingURL=database.service.js.map