# Velvet

npm workspace for the Velvet SolidJS packages.

| Directory | Package | Version |
| --- | --- | --- |
| `packages/ui` | `@jankrajewskiit/ui` | 3.31.1 |
| `packages/data` | `@jankrajewskiit/data` | 3.31.1 |
| `packages/auth` | `@jankrajewskiit/auth` | 3.31.0 |
| `packages/i18n` | `@jankrajewskiit/i18n` | 3.31.0 |
| `packages/reactive` | `@jankrajewskiit/reactive` | 3.31.0 |
| `packages/configs` | `@jankrajewskiit/configs` | 3.31.0 |
| `packages/demo` | `@jankrajewskiit/demo` | 3.21.0 |

Keycloak and Traefik stay in their own repositories.

Install with npm workspaces from this root. Workspace packages resolve locally, so a GitHub Packages token is only needed when a dependency is missing from the workspace.

```bash
npm install
npm run build
npm run typecheck
npm run verify
```

Pull requests and pushes to `main` run `.github/workflows/ci.yml`, which installs the workspace once and then runs each package `verify` script.

The demo package in this workspace uses Solid 2 and the 3.31 library line. That upgrade lives only on this monorepo branch.
