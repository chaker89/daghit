import { and, eq } from 'drizzle-orm';
import { getDatabase } from '../connection.js';
import { favorites } from '../schema/favorites.js';

export const getFavorites = async (userId: string) => {
    const db = getDatabase();
    const rows = await db.select({ gymId: favorites.gymId }).from(favorites).where(eq(favorites.userId, userId));
    return rows.map(row => row.gymId);
};

export const setFavorite = async (userId: string, gymId: string, saved: boolean) => {
    const db = getDatabase();
    if (saved) {
        await db.insert(favorites).values({ userId, gymId }).onConflictDoNothing();
    } else {
        await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.gymId, gymId)));
    }
    return getFavorites(userId);
};

