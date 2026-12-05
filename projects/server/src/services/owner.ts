import type { OwnerGym } from '@daghit/typings';
import { storage } from '../database/storage-provider.js';

export const createOwnerService = () => {
    const getGyms = (userId: string) => storage.getOwnerGyms(userId);
    const createGym = (userId: string, gym: Omit<OwnerGym, 'id'>) => storage.createGym(userId, gym);
    return { getGyms, createGym };
};
