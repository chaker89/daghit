import type Koa from 'koa';
import Router from '@koa/router';
import type { AuthConfig, State } from '../auth.js';
import type { Repository } from '../repository.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requireOwner } from '../middlewares/require-owner.js';
import { registerHealthRoutes } from './health.js';
import { createAuthRouter } from './auth.js';
import { registerDiscoveryRoutes } from './discovery.js';
import { registerMemberRoutes } from './member.js';
import { registerOwnerRoutes } from './owner.js';

export const registerRoutes = (app: Koa<State>, repository: Repository, config: AuthConfig) => {
  const apiRouter = new Router<State>({ prefix: '/api' });
  const memberRouter = new Router<State>();
  const ownerRouter = new Router<State>();
  const auth = authenticate(repository, config);

  registerHealthRoutes(apiRouter);
  registerDiscoveryRoutes(apiRouter, repository);

  apiRouter.use('/auth', createAuthRouter(repository, config).routes());

  memberRouter.use(auth);
  registerMemberRoutes(memberRouter, repository);
  apiRouter.use('/me', memberRouter.routes());

  ownerRouter.use(auth, requireOwner);
  registerOwnerRoutes(ownerRouter, repository);
  apiRouter.use('/owner', ownerRouter.routes());

  app.use(apiRouter.routes());
  app.use(apiRouter.allowedMethods());
};
