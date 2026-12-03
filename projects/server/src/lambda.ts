import serverless from 'serverless-http';
import { createApp } from './app.js';
import type { AuthConfig } from './auth.js';
import { loadAllowedOrigins, loadAuthConfig } from './config.js';
import type { Repository } from './repository.js';
import { unconfiguredRepository } from './repositories/unconfigured.js';

// Reuse the Koa app during warm invocations; Koa still creates fresh request state for each call.
let lambdaHandler: serverless.Handler | undefined;

export const createLambdaHandler = (
  repository: Repository,
  config: AuthConfig,
  origins: string[] = [],
) => {
  const app = createApp(repository, config, origins);
  return serverless(app.callback());
};

// AWS handler name after compilation: dist/lambda.handler.
// No app.listen(), port, shutdown hooks, or local database initialization runs in this entry point.
export const handler: serverless.Handler = async (event, context) => {
  if (!lambdaHandler) {
    lambdaHandler = createLambdaHandler(
      unconfiguredRepository,
      loadAuthConfig(),
      loadAllowedOrigins(),
    );
  }

  return lambdaHandler(event, context);
};
