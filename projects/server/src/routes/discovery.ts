import Router from '@koa/router';
import type { State } from '../auth.js';
import { createDiscoveryController } from '../controllers/discovery.js';

export const createDiscoveryRoutes = () => {
    const router = new Router<State>();
    const controller = createDiscoveryController();

    router.get('/discovery', controller.getCatalog);
    return router.routes();
};
