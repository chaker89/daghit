import type { OwnerGym } from '@daghit/typings';
import { and, eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { getDatabase } from '../connection.js';
import { gyms, type GymRow } from '../schema/gyms.js';

const toOwnerGym = (gym: GymRow): OwnerGym => ({
    id: gym.id,
    name: gym.name,
    type: gym.type,
    description: gym.description,
    city: gym.city,
    address: gym.address,
    latitude: gym.latitude,
    longitude: gym.longitude,
});

export const getOwnerGyms = async (userId: string) => {
    const db = getDatabase();
    const rows = await db.select().from(gyms).where(eq(gyms.ownerId, userId));
    return rows.map(toOwnerGym);
};

export const createGym = async (userId: string, input: Omit<OwnerGym, 'id'>) => {
    const db = getDatabase();
    const gym = {
        ...input,
        id: randomUUID(),
    };
    await db.insert(gyms).values({
        ...gym,
        ownerId: userId,
    });
    return gym;
};

export const getPublicGyms = async () => {
    const db = getDatabase();
    const rows = await db.select().from(gyms).where(eq(gyms.published, true));
    return rows.map(row => ({
        ...toOwnerGym(row),
        area: `${row.address}, ${row.city}`,
        rating: '',
        reviews: 0,
    }));
};

export const isGymPublished = async (gymId: string) => {
    const db = getDatabase();
    const [row] = await db.select({ id: gyms.id })
        .from(gyms)
        .where(and(eq(gyms.id, gymId), eq(gyms.published, true)));
    return Boolean(row);
};
