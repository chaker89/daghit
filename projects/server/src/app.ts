import Koa from 'koa';
import { bodyParser } from '@koa/bodyparser';
import cors from '@koa/cors';
import type { AuthConfig, State } from './auth.js';
import type { Repository } from './repository.js';
import { createAuthRateLimit } from './middlewares/auth-rate-limit.js';
import { errorHandler } from './middlewares/error-handler.js';
import { registerRoutes } from './routes/index.js';

export const createApp = (repository: Repository, config: AuthConfig, origins: string[] = []) => {
  const app = new Koa<State>();

  // The error handler wraps every later middleware and route.
  app.use(errorHandler);
  app.use(cors({
    origin: ctx => {
      if (origins.includes(ctx.get('Origin'))) {
        return ctx.get('Origin');
      }

      return '';
    },
  }));
  app.use(bodyParser({
    enableTypes: ['json'],
    jsonLimit: '64kb',
  }));
  app.use(createAuthRateLimit());

  registerRoutes(app, repository, config);
  return app;
};
