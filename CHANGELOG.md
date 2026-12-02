# Changelog

All notable changes to this repository are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-11-19

A complete rewrite of all twelve CLI projects as production-grade TypeScript
packages.

### Added

- Typed domain modules for every project, separated from the interactive CLI
  layer.
- Vitest test suites covering success paths, edge cases, and validation.
- Injectable `now`, `rng`, and ID factories for deterministic tests.
- Strict compiler configuration (`strict`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noImplicitOverride`,
  `noFallthroughCasesInSwitch`).
- ESM builds with declaration files in `dist/` and npm-ready package metadata.
- Root tooling: ESLint flat config, Prettier, shared scripts, and a Node 20/22/24
  CI matrix.
- Documentation: root README, per-project READMEs, contributing guide, code of
  conduct, security policy, changelog, and GitHub templates.
- Graceful `Ctrl+C` handling (`ExitPromptError`) across all interactive CLIs.
- MIT license for the repository and every package.

### Changed

- All packages bumped to `2.0.0`.
- Package/bin naming standardized to `<name>-cli-aui` (e.g. `todo-list-cli-aui`).
- Every CLI now validates input and reports actionable errors instead of
  crashing or exiting silently.
- Calculator operators are a typed union with display symbols.
- Currency conversion routes through a USD base rate.
- ATM and bank amounts are rounded to cents to avoid floating-point drift.
- Student fee payments must match the outstanding balance exactly.
- Adventure combat is fully deterministic when a random source is injected.
- ToDo storage override env var renamed to `TODO_LIST_CLI_AUI_FILE`.

### Fixed

- **ATM Machine:** entering a wrong PIN no longer exits the program silently;
  users get a clear error and can retry.
- **ATM Machine:** fast-cash withdrawals can no longer overdraw an account.
- **Simple Calculator:** replaced the `"Module"` typo with a real `modulo`
  operation and added a division-by-zero guard.
- **Adventure Game:** removed the three duplicated opponent blocks and fixed
  turn resolution so defeated enemies do not retaliate.
- **Word Counter:** character counting now excludes trailing whitespace
  consistently.
- **ToDo List:** writes are atomic (temporary file + rename) and corrupted
  stores are rejected with a clear error.
- **OOP Campus:** duplicate students are rejected case-insensitively.
- **OOP My Bank:** deposits above the threshold charge the documented fee, and
  insufficient-funds withdrawals leave the balance untouched.

### Removed

- Legacy single-file `main.ts`/`main.js` entry points.
- Nested Git repositories inside individual project folders.
- Stale lockfiles that referenced unpublished dependencies.

[2.0.0]: https://github.com/afaqulislam/12-CLI-Based-Projects/releases/tag/v2.0.0
