import { storage } from './database/storage-provider.js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
    throw new Error('Usage: npm run grant-owner --workspace @daghit/server -- user@example.com');
}
storage.initializeConfiguredDatabase();
try {
    await storage.grantOwner(email);
    console.info('Owner access granted. Log in again to obtain updated claims.');
} finally {
    await storage.closeDatabase();
}
