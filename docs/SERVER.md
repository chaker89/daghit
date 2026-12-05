# Koa server and monorepo development

## Workspaces

- `projects/mobile` — Expo SDK 58 Android/iOS app (`@daghit/mobile`).
- `projects/server` — Koa API (`@daghit/server`), Node 24 or newer.
- `projects/typings` — shared API contracts (`@daghit/typings`), with no runtime code or platform dependencies.
- `projects/ui` — shared mobile UI (`@daghit/ui`).

Both apps declare a dependency on typings. Mobile also depends on UI. Server code never imports mobile or UI code. Shared types are TypeScript contracts, not runtime validation or a finalized database schema. Validate external input at the server boundary.

## Start locally

1. Use Node 24 (`nvm use`) and run `npm ci` at the repository root.
2. Copy `projects/server/.env.example` to `projects/server/.env.local`.
3. Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and paste it into `JWT_SECRET` in the server's `.env.local`. Never put it in a mobile `EXPO_PUBLIC_` variable. A missing/short secret prevents startup.
4. Configure `DATABASE_URL` in the server environment and run `npm run db:migrate --workspace @daghit/server`. Run `npm run start:server` in one terminal. Health: `http://localhost:3000/api/health`.
5. In `projects/mobile/.env.local`, set `EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:3000/api`. A phone on the same Wi-Fi must use the computer's reachable LAN IP, not localhost. Server binds to `0.0.0.0`; allow the port through your local firewall if necessary. Release mobile builds require HTTPS.
6. Run `npm run start` in another terminal and open Expo Go. Create an account with a password of 10–128 characters. Data persists in PostgreSQL; no sample accounts or gyms are seeded.

Owner signup preference does not grant owner permissions. After signup, an operator can grant access locally:

```sh
npm run grant-owner --workspace @daghit/server -- person@example.com
```

Log in again to receive updated JWT claims. The server checks current database capabilities on every protected request, including owner requests.

## Carrying identity through a request

Successful login/signup and authenticated requests populate the Koa context:

```ts
ctx.state.user        // Safe AuthenticatedUser: id, email, name, phone, types
ctx.state.accessToken // Bearer token for a future explicit downstream request
```

Middleware and route handlers handling the same request share this context. `createRequestIdentity` selects safe fields from the verified database record; password hashes never enter this context. Client-supplied `body.user` fields are not used as identity or permissions. The original request body remains application input, so schema validation stays independent from authentication.

A new HTTP call to another server does not inherit Koa context automatically. When that service exists, explicitly forward the bearer token in `Authorization`, and have the receiving service verify it and build its own context. Agree on the receiving service's JWT audience or token-exchange contract at that time. Do not forward the full Koa context, log its token, or trust identity fields from the body without token verification. No downstream service/call is implemented yet.

## Current server behavior

Server code is organized as follows:

```text
src/
  app.ts          Creates Koa and registers imported middleware and routes
  start-server.ts Local HTTP entry: selects storage and starts listening
  lambda.ts       AWS handler: adapts Koa with serverless-http, without listening
  controllers/    HTTP input, output, and status handling
  services/       Business operations used by controllers
  database/       PostgreSQL connection, ORM schema, and queries by domain
  middlewares/    Error handling, auth rate limits, authentication, owner access
  routes/         Health, authentication, discovery, member, and owner endpoints
  validation/     Request body schemas used by routes
  auth.ts         Password hashing and JWT issuance helpers
  models/         Server domain types and account roles
```

`app.ts` registers global middleware in order, with error handling first, then calls `routes/register-routes.ts`. The API router mounts authentication under `/api/auth` and user routes under `/api/users/:userId`. User routes require authentication and verify that the URL user ID matches the authenticated user. Owner routes under `/api/users/:userId/owner` also require owner access. Each domain route file creates its controller and declares paths relative to its mount. Each controller creates its own services. The central router supplies group middleware at each mount. Pass target IDs to services explicitly and check the acting user’s access to target resources.

Token issuance and verification share `jwtSettings` in `auth.ts`. The server reads the account ID from `userId` and checks that it matches `sub`, the standard JWT subject claim.

All mobile endpoints documented in `BACKEND_INTEGRATION.md` have Koa routes. Passwords are salted and hashed using scrypt; bearer JWTs use HS256, issuer/audience verification, expiry, and a server-only secret. Default lifetime is one hour. Auth endpoints have a process-local attempt limit; CORS allows only the configured browser origins. Requests are validated with Zod and have a JSON size limit.

Signup creates a member. Profiles have no subscription until subscription functionality is implemented. Classes, personal training offers, and booking writes are not implemented; their read collections are empty until that domain is added. This is missing product functionality, not a fixture fallback.

Owner-created gyms are private drafts (`published = 0`) and persist across restarts. Discovery only returns published rows. No publish/approval API is exposed yet because approval policy is unresolved; adding a gym does not silently publish it. Favorites accept published gyms only and reject unknown/private IDs. No fake ratings are created; unrated public gyms carry an empty rating and zero reviews to match the existing client contract.

Route files map paths to controllers. Controllers handle HTTP input and responses, and call services for business operations. Services, authentication middleware, and runtime entry points access persistence through `storage` in `src/database/storage-provider.ts`. That file selects PostgreSQL and checks it against the `Storage` interface in `src/database/storage.ts`. The interface uses domain IDs and application types. PostgreSQL connection setup lives in `database/connection.ts`, domain queries in `database/queries/`, and table definitions in `database/schema/`.

### Storage provider changes

To adopt another database, implement the same operations and select that implementation in `database/storage-provider.ts`. Preserve unique emails during concurrent signup, credential-free user reads, private gyms on creation, owner-scoped reads, and idempotent favorites. Verify behavior with the API and Lambda tests. Provisioning, query indexes, test database setup, and migration of existing records are provider-specific work.

For example, saving a favorite must yield the updated list of gym IDs even when the member repeats the request. PostgreSQL uses the user/gym pair as a primary key and foreign keys for both references. A future DynamoDB adapter could query favorites by user and key each favorite by gym. Backend owns those reads, relationship checks, pagination, and read-after-write behavior. Infra uses the agreed access patterns to provision tables, any required secondary indexes, and Lambda permissions in CDK. Mobile continues to use the favorites endpoint and its existing response type.

The HTTP and Lambda tests currently initialize PostgreSQL directly, and CI starts PostgreSQL and applies Drizzle migrations. When adding a provider, isolate that setup and run the same behavior assertions against each adapter. Cover concurrent signup for one email, repeated favorite saves and immediate reads. Verify existing IDs, ownership, favorites and password hashes during a data migration. DynamoDB remains a hypothetical provider.


Each table schema includes a readable TypeScript row interface and a compile-time check against Drizzle's inferred row type. The Drizzle table definition remains the source for database columns and migration generation. Gym and booking fields use columns; booking display fields reflect the current API and do not settle future booking rules.

Migration `0001_jittery_kylun.sql` copies existing gym and booking JSON fields into columns before dropping the payloads. It stops without committing if a payload cannot be represented without losing fields. Review the migration and back up the database before applying it to existing data.

### Use PostgreSQL locally

1. Create a PostgreSQL database and set `DATABASE_URL` in `projects/server/.env.local`. Connect DBeaver using the same host, database, and user.
2. Run `npm run db:migrate --workspace @daghit/server` to apply the generated schema migration. Generate a new migration with `npm run db:generate --workspace @daghit/server` after changing the Drizzle schema.
3. Run `npm run start:server`. The owner-grant CLI uses the same database selection.

PostgreSQL is required for local startup and Lambda. A new PostgreSQL database starts empty. The existing local SQLite file is left in place but is no longer used by the server; its records are not automatically copied.

### Inspect local users

Connect DBeaver to PostgreSQL and refresh its schema. The `users` table exposes `id`, `first_name`, `last_name`, `email`, `role`, and the existing `phone` field. The full name entered at signup is split at the first space. A single name leaves the last name blank.

Every account has one stored role. Signup assigns `NORMAL USER`, and the local grant command changes that role to `OWNER`, which keeps member access. `ADMINISTRATOR` and `SUPER ADMIN` are reserved roles and currently map to the same admin capability. The app continues receiving its existing capability claims.

The `users.password_hash` column holds salted password hashes for login. Normal user queries explicitly select only non-credential fields, and API responses exclude the hash. Database users with permission to read the column can inspect hashes; plaintext passwords are never stored. Migration `0002_glorious_the_call.sql` copies existing hashes from the former credentials table and stops if a user is missing one.

## Build only affected work

Lerna uses npm workspaces and the Nx task runner. `lerna.json` and `nx.json` configure task ordering, dependency inputs, output folders, and local caching. On a shared-types change, both apps are affected. On a UI change, mobile is affected. A server-only change does not require a mobile build. Toolchain/lockfile changes trigger all projects.

```sh
npm run lint
npm run typecheck
npm run build
npm run test:server
npm run check:changed -- origin/main
npm run build:changed -- origin/main
```

Replace `origin/main` with the commit/branch you want to compare against. `check:changed` examines committed changes between that ref and HEAD, includes dependent projects, and runs lint/typecheck/build/test where those tasks exist. Commit new workspaces before relying on affected selection. With no base or for local uncommitted work, use the full commands; unchanged task inputs reuse cached outputs.

The GitHub Actions workflow checks affected projects on pull requests and pushes, fetches full Git history, and persists the local task cache between jobs. First pushes with no valid base run all projects. Root package/lockfile or task configuration changes explicitly select all projects. Set repository variable `EXPO_PUBLIC_API_URL` to the intended public API URL for mobile bundle checks. Mobile env files and that environment variable participate in the build cache key. Server secrets/database contents are excluded from task inputs and never read by build steps.

`npm run build` compiles server JS to `projects/server/dist`, emits shared declarations, and exports Android/iOS JS bundles/assets to `projects/mobile/dist`. These mobile exports are not signed APK/AAB/IPA files. Lerna does not sign, deploy, publish, or submit anything. EAS native builds/submission require separate deployment configuration, credentials, and approval. Run `npm run start --workspace @daghit/server` to launch compiled server JS after building.

## Before production

- Configure production PostgreSQL, backups, gym approval, role administration, and offerings/session schemas.
- Implement token refresh/revocation, email verification/password recovery, and a distributed authentication limiter before horizontal scaling.
- Terminate HTTPS at the deployment boundary, configure exact CORS origins, and manage JWT secrets outside source control. Configure reverse-proxy trust only for a known proxy topology.
- Keep credit, booking, subscription, payment, cancellation, and entitlement rules unresolved until designed; this server implements no purchase or reservation writes.
- Add hosting and EAS pipelines when deployment targets are selected; this change only checks/builds affected code in CI.

## Dependency maintenance

A targeted root override updates Nx's Undici dependency within its existing major version to remove the high-severity advisories reported during setup. Keep this override until upstream Nx includes the patched version. npm still reports moderate advisories in transitive Expo/Lerna tooling; do not use a forced audit fix that changes the Expo SDK or downgrades Nx without compatibility review.

## Lambda service entry point

`projects/server/src/lambda.ts` exports `handler` using `serverless-http`, not the Serverless Framework. CDK remains the deployment owner. The handler adapts API Gateway/Function URL HTTP events into the existing Koa pipeline without opening a port. After compilation, a ZIP packaged from the server root would use `dist/lambda.handler`; deployment asset packaging and trigger configuration remain future infrastructure work.

The Koa app/adapter is reused for warm invocations, but request identity is created separately for each request. JWT settings and allowed origins come from server-only runtime environment variables. `start-server.ts` is the local HTTP entry; `lambda.ts` does not initialize SQLite, create local directories, start listeners, or register process shutdown handlers.

Lambda selects PostgreSQL when its runtime provides `DATABASE_URL`. Apply migrations before invoking it with that connection. Provide the connection through server-only configuration and give Lambda network access to the database. The CDK stack still needs database resources, network and secret configuration, and handler deployment. Without a database URL, Lambda initialization fails with a configuration error.

Set `TEST_DATABASE_URL` to a dedicated PostgreSQL test database with migrations applied before running `npm run test:server`. The tests create accounts and gyms in that database. Lambda tests cover HTTP API v2 event conversion, request bodies, JWT auth, owner access, and request-state isolation. No AWS deployment is performed by these tests. Rate limits remain local to each execution environment and must be replaced/complemented by a shared or gateway limiter before production scale-out.

See [serverless-http](https://github.com/dougmoscrop/serverless-http) for the adapter and [Lambda ephemeral storage](https://docs.aws.amazon.com/lambda/latest/dg/configuration-ephemeral-storage.html) for why temporary files are not durable application data.
