---
name: React composite lib peer deps
description: Why a composite lib/* that imports react fails tsc --build unless it declares react + @types/react as devDependencies.
---

# React composite libs need react + @types/react as devDependencies

A `lib/*` package that is composite (built via root `tsc --build` / `typecheck:libs`) and **imports** react (hooks, types) will fail with `TS2307: Cannot find module 'react'` unless it declares `react` and `@types/react` as **devDependencies** (use `"catalog:"`).

**Why:** `.npmrc` has `auto-install-peers=false` and there is no root `node_modules/@types/react`. Declaring react only as a `peerDependency` is not enough for isolated lib compilation — the consumer provides react at app runtime, but `tsc --build` compiles the lib in isolation and resolves modules from the lib's own dir upward, finding nothing.

**Why `@workspace/api-client-react` gets away with peer-only:** it never actually imports `react` (grep confirms zero `from "react"`), so tsc never needs react types for it. Do not use it as the template for a react-importing lib.

**How to apply:** when adding/copying a composite lib that imports react, add:
```json
"devDependencies": { "@types/react": "catalog:", "react": "catalog:" }
```
then `pnpm install --no-frozen-lockfile` and re-run `pnpm run typecheck:libs`. The same class of failure surfaces cascading `TS7006` implicit-any errors inside the file (e.g. DOM callbacks) that vanish once react types resolve.
