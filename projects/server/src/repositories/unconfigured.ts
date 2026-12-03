import type { Repository } from '../repository.js';

const databaseUnavailable = (): never => {
  throw Object.assign(new Error('Persistent database is not configured for Lambda'), {
    status: 503,
  });
};

// Explicit failure while the durable database is undecided. Never create an ephemeral account database in Lambda.
export const unconfiguredRepository: Repository = {
  getUserById: databaseUnavailable,
  getUserByEmail: databaseUnavailable,
  createUser: databaseUnavailable,
  grantOwner: databaseUnavailable,
  getOwnerGyms: databaseUnavailable,
  createGym: databaseUnavailable,
  getPublicGyms: databaseUnavailable,
  getFavorites: databaseUnavailable,
  isGymPublished: databaseUnavailable,
  setFavorite: databaseUnavailable,
  getBookings: databaseUnavailable,
  close: () => {},
};
