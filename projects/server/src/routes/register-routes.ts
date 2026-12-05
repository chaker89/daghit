import Router from '@koa/router';
import type Koa from 'koa';
import type { AuthConfig, State } from '../auth.js';
import { authenticate } from '../middlewares/authenticate.js';
import { requireOwner } from '../middlewares/require-owner.js';
import { requireSelf } from '../middlewares/require-self.js';
import { createAuthRoutes } from './auth.js';
import { createDiscoveryRoutes } from './discovery.js';
import { createHealthRoutes } from './health.js';
import { createMemberRoutes } from './member.js';
import { createOwnerRoutes } from './owner.js';

export const registerRoutes = (app: Koa<State>, config: AuthConfig) => {
    const apiRouter = new Router<State>({ prefix: '/api' });

    apiRouter.use(createHealthRoutes());
    apiRouter.use(createDiscoveryRoutes());
    apiRouter.use('/auth', createAuthRoutes(config));
    apiRouter.use('/users/:userId', authenticate(config), requireSelf, createMemberRoutes());
    apiRouter.use('/users/:userId/owner', authenticate(config), requireSelf, requireOwner, createOwnerRoutes());

    app.use(apiRouter.routes());
    app.use(apiRouter.allowedMethods());
};
