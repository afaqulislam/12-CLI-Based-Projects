# 12 CLI-Based Projects

[![CI](https://github.com/afaqulislam/12-CLI-Based-Projects/actions/workflows/ci.yml/badge.svg)](https://github.com/afaqulislam/12-CLI-Based-Projects/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Twelve small command-line applications, rebuilt as production-grade TypeScript
packages. Every project ships typed domain logic, unit tests, strict compiler
settings, a build pipeline, and documentation — while keeping the friendly
interactive feel of the original beginner projects.

Originally written as practice exercises, version 2.0.0 is a full rewrite:
testable core logic separated from the CLI layer, validated input, graceful
error handling, and reproducible tooling.

## Projects

| #  | Project | Package | Highlights |
| -- | ------- | ------- | ---------- |
| 1  | [Simple Calculator](CLI%20Simple%20Calculator) | [`simple-calculator-cli-aui`](https://www.npmjs.com/package/simple-calculator-cli-aui) | Add, subtract, multiply, divide, modulo; guards for non-finite input and division by zero |
| 2  | [Word Counter](CLI%20Word%20Counter) | [`word-counter-cli-aui`](https://www.npmjs.com/package/word-counter-cli-aui) | Words, characters, sentences, and reading time with configurable words-per-minute |
| 3  | [Currency Converter](CLI%20Currency%20Converter%20Project) | [`currency-converter-cli-aui`](https://www.npmjs.com/package/currency-converter-cli-aui) | USD, EUR, GBP, INR, PKR with conversions routed through a USD base rate |
| 4  | [ATM Machine](CLI%20ATM%20Machine) | [`atm-machine-cli-aui`](https://www.npmjs.com/package/atm-machine-cli-aui) | Four-digit PIN, deposits, withdrawals, fast cash, and transaction receipts |
| 5  | [Number Guessing Game](CLI%20Number%20Gassing%20Game) | [`number-gassing-game-cli-aui`](https://www.npmjs.com/package/number-gassing-game-cli-aui) | Low/high/correct feedback, attempt tracking, injectable RNG for tests |
| 6  | [Countdown Timer](CLI%20Countdown%20Timer) | [`countdown-timer-cli-aui`](https://www.npmjs.com/package/countdown-timer-cli-aui) | MM:SS countdown with validation, progress ticks, and clean cancellation |
| 7  | [Quiz System](CLI%20Quiz%20System) | [`quiz-system-cli-aui`](https://www.npmjs.com/package/quiz-system-cli-aui) | TypeScript multiple-choice questions, scoring, and an answer review |
| 8  | [ToDo List](CLI%20ToDo%20List) | [`todo-list-cli-aui`](https://www.npmjs.com/package/todo-list-cli-aui) | Persistent JSON storage with atomic writes, add/complete/remove, filters |
| 9  | [Student Management](CLI%20Student%20Managment%20System) | [`student-management-system-cli-aui`](https://www.npmjs.com/package/student-management-system-cli-aui) | Course enrollment, fee collection, and balance tracking with exact payments |
| 10 | [OOP Campus](CLI%20Object%20Oriented%20Programming) | [`object-oriented-programming-cli-aui`](https://www.npmjs.com/package/object-oriented-programming-cli-aui) | Class-based student registry with duplicate detection and case-insensitive lookup |
| 11 | [OOP My Bank](CLI%20OOP%20My%20Bank) | [`oop-bank-app-cli-aui`](https://www.npmjs.com/package/oop-bank-app-cli-aui) | Accounts, deposits with service fees, withdrawals, history, multiple customers |
| 12 | [Adventure Game](CLI%20Adventure%20Game) | [`adventure-game-cli-aui`](https://www.npmjs.com/package/adventure-game-cli-aui) | Turn-based combat, three enemies, attack/heal/flee, deterministic tests |

## Highlights

- **Strict TypeScript** — `strict`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, and friends enabled across every project.
- **Testable architecture** — pure domain modules (`src/<domain>.ts`) with no
  terminal coupling, wrapped by a thin interactive CLI (`src/index.ts`).
- **Real tests** — Vitest suites covering success paths, edge cases, and error
  handling. Time and randomness are injected, so tests are deterministic.
- **Consistent tooling** — shared compiler options, build scripts, `dist/`
  output with source maps, and npm-ready package metadata.
- **Safety first** — validated prompts, typed errors, no silent failures, no
  unhandled promise rejections.
- **CI** — linting, formatting checks, and the full build/typecheck/test matrix
  on Node 20, 22, and 24.

## Quick start

Requirements: **Node.js 20+** and npm 9+.

```bash
git clone https://github.com/afaqulislam/12-CLI-Based-Projects.git
cd 12-CLI-Based-Projects

npm run install:all   # installs dependencies for all 12 projects
npm run verify        # clean, build, typecheck, and test every project
```

Run a single project from source:

```bash
cd "CLI Word Counter"
npm run build
npm start
```

Or, once the packages are published:

```bash
npx word-counter-cli-aui
```

## Repository layout

```text
.
├── CLI Adventure Game/
│   ├── src/
│   │   ├── game.ts          # pure domain logic
│   │   └── index.ts         # interactive CLI entry point
│   ├── test/game.test.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
├── ... (11 more projects, same structure)
├── scripts/
│   ├── install-all.mjs      # fresh install for every project
│   ├── run-all.mjs          # build / typecheck / test / verify all
│   └── ci.mjs               # CI install, build, typecheck, test
├── .github/workflows/ci.yml
├── eslint.config.js
├── package.json             # root workspace tooling
└── README.md
```

Every project is an independent npm package with the same conventions:

- `src/index.ts` — prompt handling, output formatting, error presentation.
- `src/<domain>.ts` — framework-free logic that can be imported and tested.
- `test/<domain>.test.ts` — Vitest coverage of the domain module.
- `dist/` — compiled ESM output and source maps (generated).

## Root scripts

| Command | Description |
| ------- | ----------- |
| `npm run install:all` | Regenerate lockfiles and install dependencies in all 12 projects |
| `npm run build` | Compile every project |
| `npm run typecheck` | Typecheck source and tests |
| `npm test` | Run all Vitest suites |
| `npm run verify` | `clean → build → typecheck → test` for every project |
| `npm run lint` | ESLint over the repository |
| `npm run format` | Prettier write |
| `npm run format:check` | Prettier check (used in CI) |
| `npm run ci` | Install, build, typecheck, and test each project (CI entry point) |
| `npm run publish:all` | Publish all 12 packages (run `npm login` first) |

Inside any project, the standard scripts are `build`, `start`, `dev`, `test`,
`test:watch`, `typecheck`, and `clean`.

## Development workflow

```bash
# work on one project
cd "CLI OOP My Bank"
npm install
npm run dev        # run the CLI with tsx, no build step
npm test           # watch-free test run
npm run typecheck
npm run build
npm start          # run the compiled CLI
```

## Design notes

**Domain first.** Business rules live in plain classes and functions. They
accept dependencies such as `now`, `rng`, or an `idFactory`, which makes tests
fast and deterministic.

**Thin CLI.** The `index.ts` files own prompts and presentation only. They
translate user input into domain calls and domain errors into readable
messages, then exit cleanly on `Ctrl+C`.

**Explicit failures.** Domain modules throw typed errors (`BankError`,
`GameError`, `TodoError`, ...) with actionable messages instead of returning
magic values or exiting the process.

**Modern ESM.** Packages are `"type": "module"`, compiled with `NodeNext`
resolution, and ship source maps for debugging.

## What changed in 2.0.0

- Full TypeScript rewrite with strict compiler settings and ESM output.
- Extracted pure domain modules and added Vitest suites for all 12 projects.
- Fixed the ATM wrong-PIN flow that previously exited silently.
- Fixed fast-cash withdrawals that could overdraw an account.
- Replaced the calculator's `"Module"` typo with a real modulo operation and
  added a division-by-zero guard.
- Removed the duplicated enemy blocks in the adventure game and made combat
  deterministic under test.
- Added validated prompts, typed errors, graceful cancellation, and receipts.
- Added shared tooling: ESLint, Prettier, CI, issue/PR templates, and docs.

See [CHANGELOG.md](CHANGELOG.md) for details.

## Roadmap

- Terminal recordings and GIF demos for each project.
- Configurable currency rates loaded from a local file.
- Expanded quiz bank and difficulty levels.
- Automated npm releases from tags.
- Optional JSON export for ATM and bank statements.

## Publishing

Each package is published independently. After `npm login`, publish everything
from the root:

```bash
npm login
npm run publish:all
```

To publish one package, run `npm publish` inside its folder. `prepublishOnly`
builds and tests the package first. Packages are public; no access flag is
required.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and
[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first. For security issues, follow
[SECURITY.md](SECURITY.md).

## Author

**Afaq Ul Islam**

- GitHub: [@afaqulislam](https://github.com/afaqulislam)
- npm: [@afaq-ul-islam](https://www.npmjs.com/~afaq-ul-islam)

## License

[MIT](LICENSE) © 2026 Afaq Ul Islam
