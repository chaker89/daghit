import Router from '@koa/router';
import type { State } from '../auth.js';
import { createMemberController } from '../controllers/member.js';

export const createMemberRoutes = () => {
    const router = new Router<State>();
    const controller = createMemberController();

    router.get('/', controller.getProfile);
    router.get('/bookings', controller.getBookings);
    router.get('/favorites', controller.getFavorites);
    router.put('/favorites/:gymId', controller.saveFavorite);
    router.delete('/favorites/:gymId', controller.removeFavorite);
    return router.routes();
};
