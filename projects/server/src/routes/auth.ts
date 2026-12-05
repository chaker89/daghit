import Router from '@koa/router';
import type { AuthConfig, State } from '../auth.js';
import { createAuthController } from '../controllers/auth.js';

export const createAuthRoutes = (config: AuthConfig) => {
    const router = new Router<State>();
    const controller = createAuthController(config);

    router.post('/signup', controller.signUp);
    router.post('/login', controller.signIn);
    return router.routes();
};
