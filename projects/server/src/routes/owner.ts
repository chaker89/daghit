import Router from '@koa/router';
import type { State } from '../auth.js';
import { createOwnerController } from '../controllers/owner.js';

export const createOwnerRoutes = () => {
    const router = new Router<State>();
    const controller = createOwnerController();

    router.get('/gyms', controller.getGyms);
    router.post('/gyms', controller.createGym);
    return router.routes();
};
