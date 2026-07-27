# Repository Guidelines

## Project Structure & Module Organization

This repository is currently a placeholder. `README.md` describes a planned frontend 3D experience covering silicon purification through chip packaging and testing. `.gitignore` excludes Node dependencies, build output, environment files, and logs.

As implementation is added, keep application code in `src/`, tests in `tests/` or beside modules as `*.test.*`, and static files in `public/`. Store 3D models, textures, and animation data in directories such as `public/assets/models/` and `public/assets/textures/`. Group process stages by domain; for example, `src/stages/lithography/`.

## Build, Test, and Development Commands

No package manifest or scripts are committed yet, so there are no install, development, build, lint, or test commands. When the frontend toolchain is introduced, expose the workflow through `package.json` scripts:

- `npm run dev` — start the local development server.
- `npm run build` — create the production bundle in `dist/`.
- `npm test` — run the automated test suite.
- `npm run lint` — run static analysis and formatting checks.

Update this file and `README.md` whenever those commands or prerequisites change.

## Coding Style & Naming Conventions

Use two-space indentation for JavaScript, TypeScript, JSON, CSS, and YAML. Prefer TypeScript for application modules. Name components and classes in `PascalCase`, functions and variables in `camelCase`, and non-component files and asset directories in `kebab-case`. Keep rendering logic within its stage module and do not commit generated `dist/` content. Run configured formatters and linters before committing.

## Testing Guidelines

Add unit tests for calculations, state transitions, and timeline logic; add integration tests for stage navigation and smoke tests for critical 3D assets. Use names such as `lithography-timeline.test.ts`. Bug fixes should include regression tests where practical. Document browser or GPU requirements for visual tests.

## Commit & Pull Request Guidelines

The existing history uses a Conventional Commit prefix (`chore:`). Continue with concise, imperative messages such as `feat: add wafer slicing stage` or `fix: release texture resources`.

Pull requests should explain the user-visible change, list verification performed, and link related issues. Include screenshots or short recordings for visual or animation changes, and call out new assets, performance impact, or configuration changes.

## Security & Configuration

Never commit `.env` files, credentials, licensed assets, or unapproved third-party models. Provide redacted examples such as `.env.example` for required configuration and document asset licenses in the pull request.
