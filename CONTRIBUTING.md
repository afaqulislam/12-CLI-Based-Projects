# Contributing

Thanks for your interest in improving these projects. This guide covers the
local setup, coding standards, and pull request process.

## Prerequisites

- Node.js 20 or newer
- npm 9 or newer
- Git

## Setup

```bash
git clone https://github.com/afaqulislam/12-CLI-Based-Projects.git
cd 12-CLI-Based-Projects
npm install            # root tooling (lint, format)
npm run install:all    # dependencies for all 12 projects
npm run verify         # build, typecheck, and test everything
```

If you only work on one project, `cd` into it and run `npm install` there.

## Project structure

Each project follows the same layout:

```text
CLI <Name>/
├── src/
│   ├── index.ts        # CLI: prompts, formatting, error presentation
│   └── <domain>.ts     # pure logic, no terminal or process coupling
├── test/<domain>.test.ts
├── package.json
├── tsconfig.json
└── tsconfig.test.json
```

Rules of thumb:

- Put business rules in the domain module, not in `index.ts`.
- Inject `now`, `rng`, and ID factories instead of calling them directly.
- Throw typed errors with actionable messages.
- Keep the CLI layer thin: parse input, call the domain, print results.

## Coding standards

- TypeScript strict mode is required; do not weaken `tsconfig.json`.
- Use ESM imports with explicit `.js` extensions for relative paths.
- Prefer `readonly` data and pure functions where practical.
- No `any` unless unavoidable; prefer `unknown` plus narrowing.
- No commented-out code or stray `console.log` debugging.
- Add or update tests for every behavior change.
- Keep public APIs documented with short JSDoc comments when the intent is not
  obvious.

Run the full quality gate before opening a pull request:

```bash
npm run lint
npm run format:check
npm run verify
```

Use `npm run format` to apply Prettier automatically.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
feat(atm): add printable receipt option
fix(bank): prevent overdraw on fast cash
docs(readme): document the verify script
test(quiz): cover empty answer handling
chore(ci): cache npm downloads
```

Scope should match the project or area (`atm`, `bank`, `campus`, `adventure`,
`ci`, `scripts`, ...).

## Pull requests

1. Fork the repository and create a topic branch.
2. Keep changes focused; avoid unrelated refactors.
3. Add tests and update documentation (including `CHANGELOG.md` if user-facing).
4. Make sure `npm run verify`, `npm run lint`, and `npm run format:check` pass.
5. Open the pull request and fill in the template.

CI runs linting, formatting checks, and the build/typecheck/test matrix on
Node 20, 22, and 24. Pull requests must be green before review.

## Adding a new project

1. Create a folder named `CLI <Name>`.
2. Copy the structure and configuration from an existing project.
3. Update `package.json` (`name`, `description`, `keywords`, `bin`).
4. Add `src/<domain>.ts`, `src/index.ts`, and `test/<domain>.test.ts`.
5. Write a focused README with install, usage, and examples.
6. Run `npm install` in the new project, then `npm run verify` from the root.
7. Add the project to the root `README.md` table.

## Reporting bugs

Use the issue templates. Include the project name, version or commit, Node
version, operating system, and the exact steps to reproduce. For security
issues, do not open a public issue — see [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
