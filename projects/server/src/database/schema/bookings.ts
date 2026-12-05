import type { Booking, BookingStatus } from '@daghit/typings';
import { pgTable, text } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export interface BookingRow {
    id: string;
    userId: string;
    status: BookingStatus;
    title: string;
    provider: string;
    location: string;
    date: string;
    time: string;
    kind: Booking['kind'];
}

export const bookings = pgTable('bookings', {
    id: text().primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    status: text().$type<BookingStatus>().notNull(),
    title: text().notNull(),
    provider: text().notNull(),
    location: text().notNull(),
    date: text().notNull(),
    time: text().notNull(),
    kind: text().$type<Booking['kind']>().notNull(),
});

// Keep the readable interface and Drizzle's selected row type in sync.
type MatchesTable<T extends true> = T;
export type BookingRowMatchesTable = MatchesTable<
    BookingRow extends typeof bookings.$inferSelect
        ? typeof bookings.$inferSelect extends BookingRow ? true : false
        : false
>;
