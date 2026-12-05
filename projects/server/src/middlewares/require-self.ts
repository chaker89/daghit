import type { Middleware } from 'koa';
import type { State } from '../auth.js';

// Only self-access is defined today. Add explicit permission checks before allowing other targets.
export const requireSelf: Middleware<State> = async (ctx, next) => {
    if (ctx.params.userId !== ctx.state.user.id) {
        ctx.throw(403, 'Access to this user is forbidden');
    }
    await next();
};
