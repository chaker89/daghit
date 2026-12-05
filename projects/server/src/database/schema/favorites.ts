import { pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
import { gyms } from './gyms.js';
import { users } from './users.js';

export interface FavoriteRow {
    userId: string;
    gymId: string;
}

export const favorites = pgTable('favorites', {
    userId: text('user_id').notNull().references(() => users.id),
    gymId: text('gym_id').notNull().references(() => gyms.id),
}, table => [primaryKey({ columns: [table.userId, table.gymId] })]);

// Keep the readable interface and Drizzle's selected row type in sync.
type MatchesTable<T extends true> = T;
export type FavoriteRowMatchesTable = MatchesTable<
    FavoriteRow extends typeof favorites.$inferSelect
        ? typeof favorites.$inferSelect extends FavoriteRow ? true : false
        : false
>;
