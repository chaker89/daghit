import { jwtVerify } from 'jose';
import type { Middleware } from 'koa';
import { createRequestIdentity, jwtSettings, type AuthConfig, type State } from '../auth.js';
import { storage } from '../database/storage-provider.js';

const bearerPrefix = 'Bearer ';
const invalidTokenMessage = 'Invalid or expired session';

export const authenticate = (config: AuthConfig): Middleware<State> => async (ctx, next) => {
    const authorization = ctx.get('authorization');

    if (!authorization.startsWith(bearerPrefix)) {
        ctx.throw(401, 'Authentication required');
    }

    const accessToken = authorization.slice(bearerPrefix.length);
    let claims;
    try {
        const { payload } = await jwtVerify(accessToken, new TextEncoder().encode(config.secret), {
            algorithms: [jwtSettings.algorithm],
            issuer: jwtSettings.issuer,
            audience: jwtSettings.audience,
        });
        claims = payload;
    } catch {
        return ctx.throw(401, invalidTokenMessage);
    }

    // The app uses userId. The JWT subject must identify the same account.
    const { userId, sub: subject } = claims;
    if (typeof userId !== 'string' || userId !== subject) {
        return ctx.throw(401, invalidTokenMessage);
    }

    // Storage failures are handled as service errors; they must not turn a valid token into a 401.
    const user = await storage.getUserById(userId);
    if (!user) {
        return ctx.throw(401, 'Invalid session');
    }

    // Select safe fields and use current database capabilities, never client-provided identity.
    Object.assign(ctx.state, createRequestIdentity(user, accessToken));
    await next();
};
