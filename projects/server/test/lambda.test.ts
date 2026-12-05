import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLambdaHandler } from '../src/lambda.js';
import { storage } from '../src/database/storage-provider.js';
import { initializeDatabase } from '../src/database/connection.js';
import { randomUUID } from 'node:crypto';

const config = {
  secret: 'lambda-test-secret-only-not-for-deployment-123',
  ttlSeconds: 3600,
};

const event = (path: string, method = 'GET', body?: unknown, token?: string) => ({
  version: '2.0',
  routeKey: '$default',
  rawPath: path,
  rawQueryString: '',
  headers: {
    host: 'example.execute-api.test',
    'content-type': 'application/json',
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  },
  requestContext: {
    accountId: 'test',
    apiId: 'test',
    domainName: 'example.execute-api.test',
    domainPrefix: 'example',
    requestId: 'test-request',
    stage: '$default',
    time: '01/Jan/2026:00:00:00 +0000',
    timeEpoch: 1767225600000,
    http: {
      method,
      path,
      protocol: 'HTTP/1.1',
      sourceIp: '127.0.0.1',
      userAgent: 'lambda-integration-test',
    },
  },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  isBase64Encoded: false,
});

type Response = {
  statusCode: number;
  body: string;
};

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  throw new Error('Set TEST_DATABASE_URL to a dedicated PostgreSQL test database with migrations applied');
}

test('Lambda events run through Koa routes, JSON parsing, auth, and error handling', async () => {
  initializeDatabase(testDatabaseUrl);
  const invoke = createLambdaHandler(config);
  const call = async (path: string, method = 'GET', body?: unknown, token?: string) => {
    const result = await invoke(event(path, method, body, token), {}) as Response;
    return { status: result.statusCode, body: JSON.parse(result.body) };
  };

  try {
    assert.equal((await call('/api/health')).status, 200);
    assert.equal((await call('/api/users/unknown')).status, 401);
    assert.equal((await call('/api/auth/signup', 'POST', {})).status, 400);
    const email = `lambda-${randomUUID()}@example.com`;
    const signup = await call('/api/auth/signup', 'POST', {
      name: 'Lambda member',
      email,
      password: 'test-password-long',
      onboardingPreference: 'owner',
    });
    assert.equal(signup.status, 201);
    const user = (await storage.getUserByEmail(email))!;
    const userPath = `/api/users/${user.id}`;
    const profile = await call(userPath, 'GET', undefined, signup.body.accessToken);
    assert.equal(profile.body.email, email);
    assert.equal(Object.hasOwn(profile.body, 'passwordHash'), false);
    assert.equal((await call(`${userPath}/owner/gyms`, 'GET', undefined, signup.body.accessToken)).status, 403);
    assert.equal((await call(userPath)).status, 401);


  } finally {
    await storage.closeDatabase();
  }
});
