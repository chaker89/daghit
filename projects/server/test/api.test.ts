import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { storage } from '../src/database/storage-provider.js';
import { initializeDatabase } from '../src/database/connection.js';
import { randomUUID } from 'node:crypto';
import { issueToken, type State } from '../src/auth.js';

const config = { secret: 'test-secret-only-not-for-deployment-123456', ttlSeconds: 3600 };

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  throw new Error('Set TEST_DATABASE_URL to a dedicated PostgreSQL test database with migrations applied');
}

test('API auth, owner authorization, validation, and durable private gyms', async () => {
  initializeDatabase(testDatabaseUrl);
  let observedState: Partial<State> = {};
  const app = createApp(config);
  app.middleware.unshift(async (ctx, next) => {
    await next();
    observedState = { ...ctx.state };
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address() as { port: number };
  const call = async (route: string, method = 'GET', body?: unknown, token?: string) => {
    const response = await fetch(`http://127.0.0.1:${address.port}/api${route}`, {
      method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return { status: response.status, body: await response.json() as any };
  };
  try {
    assert.equal((await call('/health')).status, 200);
    assert.equal((await call('/users/unknown')).status, 401);
    const input = { name: 'Member', email: `person-${randomUUID()}@example.com`, password: 'long-test-password', onboardingPreference: 'owner' };
    const signup = await call('/auth/signup', 'POST', input);
    assert.equal(signup.status, 201);
    const user = (await storage.getUserByEmail(input.email))!;
    const userPath = `/users/${user.id}`;
    assert.equal(observedState.user?.email, input.email);
    assert.equal(observedState.accessToken, signup.body.accessToken);
    assert.equal(Object.hasOwn(observedState.user!, 'passwordHash'), false);
    assert.equal((await call(`${userPath}/owner/gyms`, 'GET', undefined, signup.body.accessToken)).status, 403);
    const spoofedIdentity = { user: { id: 'another-user', types: ['owner'] } };
    assert.equal((await call(`${userPath}/owner/gyms`, 'POST', spoofedIdentity, signup.body.accessToken)).status, 403);
    assert.equal((await call('/auth/login', 'POST', { email: input.email, password: 'incorrect-password' })).status, 401);
    assert.equal((await call('/auth/signup', 'POST', input)).status, 409);
    const profile = await call(userPath, 'GET', undefined, signup.body.accessToken);
    assert.equal(profile.body.email, input.email);
    assert.equal(profile.body.passwordHash, undefined);
    assert.equal(observedState.user?.id, profile.body.id);
    assert.equal(observedState.accessToken, signup.body.accessToken);
    assert.equal(Object.hasOwn(observedState.user!, 'passwordHash'), false);
    assert.equal((await call(userPath, 'GET', undefined, signup.body.accessToken)).body.email, input.email);
    assert.equal((await call(`${userPath}/bookings`, 'GET', undefined, signup.body.accessToken)).status, 200);
    assert.equal((await call(`${userPath}/bookings`)).status, 401);
    const expired = await issueToken(user, { ...config, ttlSeconds: -1 });
    assert.equal((await call(userPath, 'GET', undefined, expired)).status, 401);
    assert.equal((await call(userPath, 'GET', undefined, signup.body.accessToken + 'broken')).status, 401);
    const otherInput = { ...input, email: `other-${randomUUID()}@example.com` };
    const otherSignup = await call('/auth/signup', 'POST', otherInput);
    assert.equal(otherSignup.status, 201);
    const otherUser = (await storage.getUserByEmail(otherInput.email))!;
    const otherPath = `/users/${otherUser.id}`;
    for (const suffix of ['', '/bookings', '/favorites', '/owner/gyms']) {
      assert.equal((await call(otherPath + suffix, 'GET', undefined, signup.body.accessToken)).status, 403);
    }
    assert.equal((await call(`${otherPath}/favorites/arbitrary`, 'PUT', undefined, signup.body.accessToken)).status, 403);
    assert.equal((await call(`${otherPath}/favorites/arbitrary`, 'DELETE', undefined, signup.body.accessToken)).status, 403);
    assert.equal((await call(`${otherPath}/owner/gyms`, 'POST', {}, signup.body.accessToken)).status, 403);
    await storage.grantOwner(input.email);
    const login = await call('/auth/login', 'POST', input);
    const token = login.body.accessToken;
    assert.equal((await call(`${otherPath}/owner/gyms`, 'GET', undefined, token)).status, 403);
    assert.equal((await call(`${otherPath}/owner/gyms`, 'POST', {}, token)).status, 403);
    const gym = { name: 'New gym', type: 'Gym', description: '', city: 'Beirut', address: 'Test address', latitude: 33.89, longitude: 35.5 };
    assert.equal((await call(`${userPath}/owner/gyms`, 'POST', { ...gym, latitude: 100 }, token)).status, 400);
    const saved = await call(`${userPath}/owner/gyms`, 'POST', gym, token);
    assert.equal(saved.status, 201);
    assert.equal((await call(`${userPath}/owner/gyms`, 'GET', undefined, token)).body.length, 1);
    assert.deepEqual((await call('/discovery')).body.gyms, []);
    assert.equal((await call(`${userPath}/favorites/${saved.body.id}`, 'PUT', undefined, token)).status, 404);
    assert.deepEqual((await call(`${userPath}/bookings`, 'GET', undefined, token)).body, { upcoming: [], previous: [], canceled: [] });
    await storage.closeDatabase();
    initializeDatabase(testDatabaseUrl);
    assert.equal((await storage.getOwnerGyms(user.id)).length, 1);
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
    await storage.closeDatabase();
  }
});
