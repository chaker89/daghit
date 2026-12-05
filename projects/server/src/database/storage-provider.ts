import { closeDatabase, initializeConfiguredDatabase } from './connection.js';
import * as bookings from './queries/bookings.js';
import * as favorites from './queries/favorites.js';
import * as gyms from './queries/gyms.js';
import * as users from './queries/users.js';
import type { Storage } from './storage.js';

// This is the single place where the server selects its storage implementation.
export const storage: Storage = {
    initializeConfiguredDatabase,
    closeDatabase,
    ...users,
    ...gyms,
    ...bookings,
    ...favorites,
};
