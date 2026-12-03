import Router from '@koa/router';
import type { State } from '../auth.js';
import { checkPassword, createRequestIdentity, hashPassword, issueToken, type AuthConfig } from '../auth.js';
import type { Repository } from '../repository.js';
import { credentials, signup } from '../validation/auth.js';

const accountExistsMessage = 'Account already exists';
// Reuse one dummy hash so unknown accounts still perform a password comparison.
const dummyHash = hashPassword('nonexistent-account-password');

export const createAuthRouter = (repository: Repository, config: AuthConfig) => {
  const router = new Router<State>();

  router.post('/signup', async ctx => {
    const input = signup.parse(ctx.request.body);
    if (repository.getUserByEmail(input.email)) {
      ctx.throw(409, accountExistsMessage);
    }
    
    const passwordHash = await hashPassword(input.password);
    
    // Recheck after the asynchronous hash to handle concurrent signup requests.
    if (repository.getUserByEmail(input.email)) {
      ctx.throw(409, accountExistsMessage);
    }

    const user = repository.createUser({
      email: input.email,
      name: input.name,
      phone: '',
      passwordHash,
      types: ['member'],
    });

    const accessToken = await issueToken(user, config);
    Object.assign(ctx.state, createRequestIdentity(user, accessToken));
    ctx.status = 201;
    ctx.body = { accessToken };
  });

  router.post('/login', async ctx => {
    const input = credentials.parse(ctx.request.body);
    const user = repository.getUserByEmail(input.email);
    const valid = await checkPassword(input.password, user?.passwordHash ?? await dummyHash);
    
    if (!user || !valid) {
      return ctx.throw(401, 'Invalid credentials');
    }

    const accessToken = await issueToken(user, config);
    Object.assign(ctx.state, createRequestIdentity(user, accessToken));
    ctx.body = { accessToken };
  });

  return router;
};
