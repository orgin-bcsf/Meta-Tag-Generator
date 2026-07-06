---
name: Light/dark theme via CSS-variable cascade
description: How the caption-generator light/dark toggle works and the non-obvious cascade/Clerk tricks that make it adapt with zero per-component dark: classes.
---

# Light/dark theme (caption-generator)

The app themes entirely through HSL CSS variables (Tailwind v4 `@theme inline`), so a full light/dark toggle needs almost no `dark:` utility classes.

## Cascade rule (must hold)
- Light tokens live on `:root`; dark tokens live in a `.dark { ... }` block. The `.dark` class is toggled on `document.documentElement`.
- `:root` and `.dark` both resolve to `<html>` at equal specificity, so **`.dark` must appear AFTER `:root` in source order** to win. Reordering breaks dark mode silently.

## Derived tokens auto-adapt
- The `--primary-border` / `--muted-border` / etc. tokens use `hsl(from hsl(var(--primary)) ...)`. Because custom-property substitution happens per-element against that element's current `--primary`, they re-evaluate under `.dark` automatically. **Do not redefine them in `.dark`** — only override the base tokens (`--primary`, `--background`, `--card`, `--elevate-*`, `--*-outline`, ...).

## Clerk appearance adapts live
- Setting Clerk `appearance.variables` to literal strings like `"hsl(var(--primary))"` (not resolved hex) makes Clerk inject them as CSS values that resolve live in the DOM, so Clerk auth pages follow the theme with no re-mount. Same idea for element classes: use semantic utilities (`bg-card`, `text-foreground`, `border-border`) instead of hardcoded `hsl(...)`.

## FOUC + provider consistency
- `ThemeProvider` (localStorage key `capgen-theme`, default light) must wrap `<App/>` in `main.tsx` so it sits ABOVE `ClerkProvider` and `useTheme` is available everywhere.
- An inline no-FOUC script in `index.html` reads the same `capgen-theme` key and adds `.dark` + sets `color-scheme` before paint. Keep the key and light/dark logic in the script and provider in lockstep or the first paint flashes.

**Why:** matching a confirmed mockup palette (light azure-blue / dark emerald) required a real toggle without touching every component; the variable cascade + Clerk-var trick did it. Watch the ordering and the "don't override derived borders" points — both are easy to get wrong and fail silently.
