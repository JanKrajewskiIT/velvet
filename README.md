# Velvet

pnpm workspace for the Velvet SolidJS packages. Shared external dependency versions live in the default catalog in `pnpm-workspace.yaml`. Internal `@jankrajewskiit` packages resolve from the workspace with `workspace:*`.

| Directory | Package | Version |
| --- | --- | --- |
| `packages/ui` | `@jankrajewskiit/ui` | 3.31.1 |
| `packages/data` | `@jankrajewskiit/data` | 3.31.1 |
| `packages/auth` | `@jankrajewskiit/auth` | 3.31.1 |
| `packages/i18n` | `@jankrajewskiit/i18n` | 3.31.1 |
| `packages/reactive` | `@jankrajewskiit/reactive` | 3.31.1 |
| `packages/configs` | `@jankrajewskiit/configs` | 3.31.1 |
| `packages/demo` | `@jankrajewskiit/demo` | 3.31.1 |

Keycloak and Traefik stay in their own repositories.

Install with pnpm from this root. Workspace packages resolve locally, so a GitHub Packages token is only needed when a dependency is missing from the workspace.

```bash
pnpm install
pnpm run build
pnpm run typecheck
pnpm run verify
```

Pull requests and pushes to `main` run `.github/workflows/ci.yml`, which installs the workspace once with pnpm and then runs each package `verify` script.

The demo package in this workspace uses Solid 2 and the 3.31 library line. That upgrade lives only on this monorepo branch.
