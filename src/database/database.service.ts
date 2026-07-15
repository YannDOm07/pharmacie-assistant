import { Injectable, ConfigService } from '@nitrostack/core';
import mongoose from 'mongoose';

/**
 * Manages the single shared Mongoose connection to the MongoDB
 * `Yannick` database. All medicine-backed tools depend on this
 * service to ensure a connection is established before querying.
 */
@Injectable({ deps: [ConfigService] })
export class DatabaseService {
  private connecting: Promise<typeof mongoose> | null = null;

  constructor(private readonly config: ConfigService) {}

  /**
   * Idempotently establish (or reuse) the Mongoose connection.
   */
  async connect(): Promise<typeof mongoose> {
    if (mongoose.connection.readyState === 1) {
      return mongoose;
    }
    if (this.connecting) {
      return this.connecting;
    }

    const uri =
      this.config.get<string>('MONGODB_URI') || process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI is not configured in the environment');
    }

    this.connecting = mongoose.connect(uri).then((m) => {
      this.connecting = null;
      return m;
    });

    return this.connecting;
  }
}
