# Repository Guidelines

## Project Structure & Module Organization

Application routes and global styles live in `app/`; the interactive Three.js experience is in `app/silicon-journey.tsx`. Server and hosting adapters live in `worker/` and `build/`. Automated checks live in `tests/`, static assets in `public/`, and research notes in `docs/`. Future 3D models and textures should use directories such as `public/assets/models/` and `public/assets/textures/`.

## Build, Test, and Development Commands

- `npm ci` — install the locked dependency set.
- `npm run dev` — start the vinext development server.
- `npm run build` — compile the Cloudflare-compatible production bundle.
- `npm test` — build and verify the server-rendered HTML.
- `npm run lint` — run ESLint across the source tree.

## Coding Style & Naming Conventions

Use two-space indentation for TypeScript, JSON, CSS, and YAML. Name React and Three.js components in `PascalCase`, functions and variables in `camelCase`, and non-component files and asset directories in `kebab-case`. Keep frame-loop updates imperative and avoid React state updates inside `useFrame`. Reuse geometries and materials for repeated objects. Do not commit generated `.next/`, `.vinext/`, `dist/`, or Wrangler output.

## Testing Guidelines

The current suite uses Node’s built-in test runner to inspect the production render. Add unit tests for timeline mapping and integration tests for stage navigation or asset failures. Use names such as `lithography-timeline.test.ts`. Bug fixes should include regression tests where practical. Verify keyboard, touch, reduced-motion, and WebGL fallback behavior for interaction changes.

## Commit & Pull Request Guidelines

The existing history uses a Conventional Commit prefix (`chore:`). Continue with concise, imperative messages such as `feat: add wafer slicing stage` or `fix: release texture resources`.

Pull requests should explain the user-visible change, list verification performed, and link related issues. Include screenshots or short recordings for visual or animation changes, and call out new assets, performance impact, or configuration changes.

## Security & Configuration

Never commit `.env` files, credentials, licensed assets, or unapproved third-party models. Provide redacted examples such as `.env.example` for required configuration and document asset licenses in the pull request.
