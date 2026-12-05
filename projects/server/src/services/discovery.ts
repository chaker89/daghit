import type { Catalog } from '@daghit/typings';
import { storage } from '../database/storage-provider.js';

export const createDiscoveryService = () => {
    const getCatalog = async (): Promise<Catalog> => {
        const gyms = await storage.getPublicGyms();
        return {
            gyms,
            listings: {
                Gyms: gyms.map(gym => ({
                    ...gym,
                    title: gym.name,
                    gymId: gym.id,
                })),
                Classes: [],
                'Personal training': [],
            },
        };
    };
    return { getCatalog };
};
