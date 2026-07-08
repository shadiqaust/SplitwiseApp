---
name: Expo web mobile crash fixes
description: Two root causes of blank/crash on Expo web in this pnpm monorepo, and their fixes.
---

## Fix 1 — React Compiler + duplicate React in pnpm monorepo

**Rule:** The React Compiler (`experiments.reactCompiler: true` in `app.json`) compiles shared workspace packages (e.g. `@workspace/api-client-react`) with `useMemoCache` calls. In a pnpm monorepo, Metro can surface two instances of React (one per symlink path), causing `Cannot read properties of null (reading 'useMemoCache')` and the Expo "Something went wrong" error boundary.

**Why:** pnpm's virtual store creates separate symlink paths for each dependent package. Metro follows symlinks and can evaluate the same `react` module twice, creating two `ReactCurrentDispatcher` objects. When the compiled hook's React is different from the renderer's React, `current` is null.

**How to apply:** Set `"experiments": { "reactCompiler": false }` in `app.json`. The React Compiler is experimental and unnecessary for the app to function. Also keep `metro.config.js` with `extraNodeModules` pointing React to the app's own `node_modules` as a defence-in-depth.

## Fix 2 — Font loading blocks render on web

**Rule:** `if (!fontsLoaded && !fontError) return null` in `_layout.tsx` blocks the entire render tree on web, showing a permanent blank screen, because `useFonts` never resolves on Expo web during a CI=1 Metro run.

**Why:** On native, fonts must be embedded before first paint. On web, fonts load as CSS `@font-face` and the browser substitutes a system font until they arrive — blocking render is unnecessary and causes a blank screen.

**How to apply:** Guard the null-return with `Platform.OS !== "web"`:
```tsx
if (Platform.OS !== "web" && !fontsLoaded && !fontError) return null;
```
