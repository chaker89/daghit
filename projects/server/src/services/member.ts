import type { Profile } from '@daghit/typings';
import { storage } from '../database/storage-provider.js';

export const createMemberService = () => {
    const getProfile = async (userId: string): Promise<Profile | undefined> => {
        const user = await storage.getUserById(userId);
        if (!user) {
            return undefined;
        }
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            plan: null,
        };
    };

    const getBookings = (userId: string) => storage.getBookings(userId);
    const getFavorites = (userId: string) => storage.getFavorites(userId);

    const saveFavorite = async (userId: string, gymId: string) => {
        if (!(await storage.isGymPublished(gymId))) {
            return undefined;
        }
        return storage.setFavorite(userId, gymId, true);
    };

    const removeFavorite = (userId: string, gymId: string) => storage.setFavorite(userId, gymId, false);

    return { getProfile, getBookings, getFavorites, saveFavorite, removeFavorite };
};
