/**
 * Drizzle Database Client
 * PostgreSQL client with connection pooling
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// Connection string
const connectionString = process.env.DATABASE_URL!;

// For query (connection pool)
const queryClient = postgres(connectionString, {
  max: 10, // Connection pool size
  idle_timeout: 20,
  connect_timeout: 10,
});

// Drizzle instance
export const db = drizzle(queryClient, { schema });

// Export schema for external use
export * from './schema';

// Export types
export type Database = typeof db;
