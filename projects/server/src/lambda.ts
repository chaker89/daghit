import serverless from 'serverless-http';
import { createApp } from './app.js';
import type { AuthConfig } from './auth.js';
import { loadAllowedOrigins, loadAuthConfig } from './config.js';
import { storage } from './database/storage-provider.js';

// Reuse the Koa app during warm invocations; Koa still creates fresh request state for each call.
let lambdaHandler: serverless.Handler | undefined;

export const createLambdaHandler = (
    config: AuthConfig,
    origins: string[] = [],
) => {
    const app = createApp(config, origins);
    return serverless(app.callback());
};

// AWS handler name after compilation: dist/lambda.handler.
// No app.listen(), port, shutdown hooks, or local database initialization runs in this entry point.
export const handler: serverless.Handler = async (event, context) => {
    if (!lambdaHandler) {
        const config = loadAuthConfig();
        const origins = loadAllowedOrigins();
        storage.initializeConfiguredDatabase();
        lambdaHandler = createLambdaHandler(config, origins);
    }

    return lambdaHandler(event, context);
};
