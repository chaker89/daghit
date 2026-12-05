import type { Booking, BookingStatus, Gym, OwnerGym } from '@daghit/typings';
import type { User } from '../models/user.js';

export interface Storage {
    initializeConfiguredDatabase(): void;
    closeDatabase(): Promise<void>;

    getUserById(userId: string): Promise<User | undefined>;
    getUserByEmail(email: string): Promise<User | undefined>;
    getPasswordHash(userId: string): Promise<string | undefined>;
    // Concurrent signups for one email create one account. A duplicate returns undefined.
    createUser(input: Pick<User, 'email' | 'name' | 'phone'>, passwordHash: string): Promise<User | undefined>;
    grantOwner(email: string): Promise<void>;

    getOwnerGyms(userId: string): Promise<OwnerGym[]>;
    createGym(userId: string, gym: Omit<OwnerGym, 'id'>): Promise<OwnerGym>;
    getPublicGyms(): Promise<(Gym & OwnerGym)[]>;
    isGymPublished(gymId: string): Promise<boolean>;

    getBookings(userId: string): Promise<Record<BookingStatus, Booking[]>>;
    getFavorites(userId: string): Promise<string[]>;
    // Repeating the same change is safe. Return the user's resulting list of gym IDs.
    setFavorite(userId: string, gymId: string, saved: boolean): Promise<string[]>;
}
