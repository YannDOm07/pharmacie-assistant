import { ConfigService } from '@nitrostack/core';
import mongoose from 'mongoose';
/**
 * Manages the single shared Mongoose connection to the MongoDB
 * `Yannick` database. All medicine-backed tools depend on this
 * service to ensure a connection is established before querying.
 */
export declare class DatabaseService {
    private readonly config;
    private connecting;
    constructor(config: ConfigService);
    /**
     * Idempotently establish (or reuse) the Mongoose connection.
     */
    connect(): Promise<typeof mongoose>;
}
//# sourceMappingURL=database.service.d.ts.map