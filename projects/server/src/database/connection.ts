import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

let database: ReturnType<typeof drizzle> | undefined;

export const initializeDatabase = (connectionString: string) => {
    if (database) {
        throw new Error('Database has already been initialized');
    }

    database = drizzle({
        client: new pg.Pool({
            connectionString,
            max: 2,
            connectionTimeoutMillis: 5000,
            idleTimeoutMillis: 10000,
            allowExitOnIdle: true,
        }),
    });
};

export const getDatabase = () => {
    if (!database) {
        throw new Error('Database has not been initialized');
    }
    return database;
};

export const closeDatabase = async () => {
    if (database) {
        const current = database;
        database = undefined;
        await current.$client.end();
    }
};

export const initializeConfiguredDatabase = () => {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
        throw new Error('DATABASE_URL is required for PostgreSQL');
    }
    initializeDatabase(connectionString);
};
