import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { storage } from './database/storage-provider.js';

const config = loadConfig();
storage.initializeConfiguredDatabase();
const app = createApp(config, config.origins);
const server = app.listen(config.port, '0.0.0.0', () => console.info(`Daghit API listening on port ${config.port}`));
const shutdown = () => server.close(() => {
    void storage.closeDatabase().catch(error => {
        console.error('Unable to close the database connection', error);
        process.exitCode = 1;
    });
});
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
