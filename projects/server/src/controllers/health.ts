import type { RouterContext } from '@koa/router';
import type { State } from '../auth.js';

export const getHealth = (ctx: RouterContext<State>) => {
    ctx.body = { status: 'ok' };
};
