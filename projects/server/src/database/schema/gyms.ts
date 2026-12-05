import { boolean, doublePrecision, pgTable, text } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export interface GymRow {
    id: string;
    ownerId: string;
    published: boolean;
    name: string;
    type: string;
    description: string;
    city: string;
    address: string;
    latitude: number;
    longitude: number;
}

export const gyms = pgTable('gyms', {
    id: text().primaryKey(),
    ownerId: text('owner_id').notNull().references(() => users.id),
    published: boolean().notNull().default(false),
    name: text().notNull(),
    type: text().notNull(),
    description: text().notNull(),
    city: text().notNull(),
    address: text().notNull(),
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
});

// Keep the readable interface and Drizzle's selected row type in sync.
type MatchesTable<T extends true> = T;
export type GymRowMatchesTable = MatchesTable<
    GymRow extends typeof gyms.$inferSelect
        ? typeof gyms.$inferSelect extends GymRow ? true : false
        : false
>;
