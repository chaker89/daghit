import Router from '@koa/router';
import type { State } from '../auth.js';
import { getHealth } from '../controllers/health.js';

export const createHealthRoutes = () => {
    const router = new Router<State>();
    router.get('/health', getHealth);
    return router.routes();
};
