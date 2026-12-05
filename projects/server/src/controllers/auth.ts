import type { RouterContext } from '@koa/router';
import { createRequestIdentity, type AuthConfig, type State } from '../auth.js';
import { createAuthService } from '../services/auth.js';
import { credentials, signup } from '../validation/auth.js';

export const createAuthController = (config: AuthConfig) => {
    const service = createAuthService(config);
    const signUp = async (ctx: RouterContext<State>) => {
        const result = await service.signUp(signup.parse(ctx.request.body));
        if (!result) {
            return ctx.throw(409, 'Account already exists');
        }
        Object.assign(ctx.state, createRequestIdentity(result.user, result.accessToken));
        ctx.status = 201;
        ctx.body = { accessToken: result.accessToken };
    };

    const signIn = async (ctx: RouterContext<State>) => {
        const result = await service.signIn(credentials.parse(ctx.request.body));
        if (!result) {
            return ctx.throw(401, 'Invalid credentials');
        }
        Object.assign(ctx.state, createRequestIdentity(result.user, result.accessToken));
        ctx.body = { accessToken: result.accessToken };
    };

    return { signUp, signIn };
};
