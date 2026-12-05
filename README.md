# Daghit

Lebanon fitness marketplace in a Lerna/npm-workspaces monorepo.

```text
projects/
  infrastructure/ AWS CDK infrastructure
  mobile/       Expo React Native app
  server/       Koa API
  typings/      Shared API types
  ui/           Reusable React Native components
```

Use Node 24 and run `npm ci` at the root. Follow [server and monorepo setup](docs/SERVER.md) to configure a server-only JWT secret and the mobile API URL.

```sh
npm run start:server
npm run start
npm run lint
npm run typecheck
npm run build
npm run test:server
npm run check:changed -- origin/main
```

Run the two start commands in separate terminals. Lerna orders builds using workspace dependencies and caches unchanged outputs. CI selects changed packages and their dependents. Mobile builds export Android/iOS bundles; native signing and store submission are separate EAS work.

The server integration tests require `TEST_DATABASE_URL` to point to a dedicated PostgreSQL database with migrations applied. See [server setup](docs/SERVER.md).

Start Expo from the repository root with `npm run start`. The script selects `projects/mobile`, whose entry point is `expo-router/entry`. Running `npx expo start` from the repository root selects the workspace package instead and can produce an `Unable to resolve "../../App"` error. Stop that server with Ctrl+C, then run `npm run start -- --clear` and scan the new QR code. Expo CLI commands run directly belong in `projects/mobile`.

## Build and rebuild reference

Run these commands from the repository root:

| Goal | Command | Behavior |
| --- | --- | --- |
| Build all projects, reusing unchanged results | `npm run build` | Selects all projects and restores cached outputs when inputs match. |
| Build only changed projects and their dependents | `npm run build:changed -- origin/main` | Compares against the Git reference and uses cached outputs where possible. Replace `origin/main` with your intended base branch or commit. |
| Force a full rebuild | `npm run build -- --skip-nx-cache` | Selects all projects and runs their builds without reusing cached results. |

Use the full build commands for newly created or uncommitted workspaces. These builds compile server code and export mobile bundles; they do not sign or submit native apps.

See [API and session contract](docs/BACKEND_INTEGRATION.md), [reusable UI](docs/REUSABLE_UI.md), [product context](docs/PROJECT_SPECS.md), and [data model planning](docs/DATA_MODEL.md).

Infrastructure: run `npm run infra:synth` to compile/synthesize the CDK scaffold locally. See [infrastructure setup](projects/infrastructure/README.md). Lambda and database resources are pending the next requirements; synthesis does not deploy.

The server includes a `serverless-http` Lambda handler (`projects/server/src/lambda.ts`). Local HTTP and Lambda use the same PostgreSQL adapter. AWS provisioning and deployment assets remain pending. See [Lambda service details](docs/SERVER.md#lambda-service-entry-point).
