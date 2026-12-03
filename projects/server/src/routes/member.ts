import type { Profile } from '@daghit/typings';
import type Router from '@koa/router';
import type { State } from '../auth.js';
import type { Repository } from '../repository.js';

export const registerMemberRoutes = (router: Router<State>, repository: Repository) => {
  router.get('/', ctx => {
    const { id, email, name, phone } = ctx.state.user;
    const profile: Profile = {
      id,
      email,
      name,
      phone,
      plan: null,
    };
    ctx.body = profile;
  });

  router.get('/bookings', ctx => {
    ctx.body = repository.getBookings(ctx.state.user.id);
  });

  router.get('/favorites', ctx => {
    ctx.body = repository.getFavorites(ctx.state.user.id);
  });

  router.put('/favorites/:gymId', ctx => {
    if (!repository.isGymPublished(ctx.params.gymId)) {
      ctx.throw(404, 'Gym unavailable');
    }
    ctx.body = repository.setFavorite(ctx.state.user.id, ctx.params.gymId, true);
  });

  router.delete('/favorites/:gymId', ctx => {
    ctx.body = repository.setFavorite(ctx.state.user.id, ctx.params.gymId, false);
  });
};
