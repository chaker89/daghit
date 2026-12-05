import { and, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { accountTypesByRole, splitFullName, userRoles, type User } from '../../models/user.js';
import { getDatabase } from '../connection.js';
import { users } from '../schema/users.js';

const userFields = {
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    email: users.email,
    role: users.role,
    phone: users.phone,
};

const readUser = (row: Omit<typeof users.$inferSelect, 'passwordHash'> | undefined): User | undefined => {
    if (!row) {
        return undefined;
    }
    return {
        id: row.id,
        email: row.email,
        name: [row.firstName, row.lastName].filter(Boolean).join(' '),
        phone: row.phone,
        role: row.role,
        types: [...accountTypesByRole[row.role]],
    };
};

export const getUserById = async (id: string) => {
    const db = getDatabase();
    const [row] = await db.select(userFields).from(users).where(eq(users.id, id));
    return readUser(row);
};

export const getUserByEmail = async (email: string) => {
    const db = getDatabase();
    const [row] = await db.select(userFields).from(users).where(eq(users.email, email));
    return readUser(row);
};

export const getPasswordHash = async (userId: string) => {
    const db = getDatabase();
    const [row] = await db.select({ hash: users.passwordHash })
        .from(users)
        .where(eq(users.id, userId));
    return row?.hash;
};

export const createUser = async (input: Pick<User, 'email' | 'name' | 'phone'>, passwordHash: string) => {
    const db = getDatabase();
    const [row] = await db.insert(users)
        .values({
            id: randomUUID(),
            ...splitFullName(input.name),
            email: input.email,
            role: userRoles.normalUser,
            phone: input.phone,
            passwordHash,
        })
        .onConflictDoNothing({ target: users.email })
        .returning(userFields);
    return readUser(row);
};

export const grantOwner = async (email: string) => {
    const db = getDatabase();
    const result = await db.update(users)
        .set({ role: userRoles.owner })
        .where(and(eq(users.email, email), eq(users.role, userRoles.normalUser)));
    if (result.rowCount === 1) {
        return;
    }

    const user = await getUserByEmail(email);
    if (!user) {
        throw new Error('User not found');
    }
    if (user.role !== userRoles.owner) {
        throw new Error('Owner access can only be granted to a normal user');
    }
};

