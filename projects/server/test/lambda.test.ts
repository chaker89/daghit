import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLambdaHandler, handler } from '../src/lambda.js';
import { createRepository } from '../src/repository.js';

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

test('Lambda events run through Koa routes, JSON parsing, auth, and error handling', async () => {
  const repository = createRepository(':memory:');
  const invoke = createLambdaHandler(repository, config);
  const call = async (path: string, method = 'GET', body?: unknown, token?: string) => {
    const result = await invoke(event(path, method, body, token), {}) as Response;
    return { status: result.statusCode, body: JSON.parse(result.body) };
  };

  try {
    assert.equal((await call('/api/health')).status, 200);
    assert.equal((await call('/api/me')).status, 401);
    assert.equal((await call('/api/auth/signup', 'POST', {})).status, 400);
    const signup = await call('/api/auth/signup', 'POST', {
      name: 'Lambda member',
      email: 'lambda@example.com',
      password: 'test-password-long',
      onboardingPreference: 'owner',
    });
    assert.equal(signup.status, 201);
    const profile = await call('/api/me', 'GET', undefined, signup.body.accessToken);
    assert.equal(profile.body.email, 'lambda@example.com');
    assert.equal(Object.hasOwn(profile.body, 'passwordHash'), false);
    assert.equal((await call('/api/owner/gyms', 'GET', undefined, signup.body.accessToken)).status, 403);
    assert.equal((await call('/api/me')).status, 401);

    const previousSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = config.secret;
    try {
      const health = await handler(event('/api/health'), {}) as Response;
      const discovery = await handler(event('/api/discovery'), {}) as Response;
      const unavailableProfile = await handler(event('/api/me', 'GET', undefined, signup.body.accessToken), {}) as Response;
      assert.equal(health.statusCode, 200);
      assert.equal(discovery.statusCode, 503);
      assert.equal(unavailableProfile.statusCode, 503);
    } finally {
      if (previousSecret === undefined) {
        delete process.env.JWT_SECRET;
      } else {
        process.env.JWT_SECRET = previousSecret;
      }
    }
  } finally {
    repository.close();
  }
});
