import type Router from '@koa/router';
import type { State } from '../auth.js';
import type { Repository } from '../repository.js';
import { gymInput } from '../validation/gyms.js';

export const registerOwnerRoutes = (router: Router<State>, repository: Repository) => {
  router.get('/gyms', ctx => {
    ctx.body = repository.getOwnerGyms(ctx.state.user.id);
  });

  router.post('/gyms', ctx => {
    ctx.body = repository.createGym(ctx.state.user.id, gymInput.parse(ctx.request.body));
    ctx.status = 201;
  });
};
