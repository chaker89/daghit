import { pgEnum, pgTable, text } from 'drizzle-orm/pg-core';
import { userRoles, type UserRole } from '../../models/user.js';

export interface UserRow {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    phone: string;
    passwordHash: string;
}

export const role = pgEnum('account_role', [
    userRoles.normalUser,
    userRoles.owner,
    userRoles.administrator,
    userRoles.superAdmin,
]);

export const users = pgTable('users', {
    id: text().primaryKey(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text().notNull().unique(),
    role: role().notNull(),
    phone: text().notNull().default(''),
    passwordHash: text('password_hash').notNull(),
});

// Keep the readable interface and Drizzle's selected row type in sync.
type MatchesTable<T extends true> = T;
export type UserRowMatchesTable = MatchesTable<
    UserRow extends typeof users.$inferSelect
        ? typeof users.$inferSelect extends UserRow ? true : false
        : false
>;
