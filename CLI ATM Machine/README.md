# ATM Machine

[![npm version](https://img.shields.io/npm/v/atm-machine-cli-aui?style=flat-square&logo=npm&label=npm)](https://www.npmjs.com/package/atm-machine-cli-aui)
[![npm downloads](https://img.shields.io/npm/dm/atm-machine-cli-aui?style=flat-square&logo=npm)](https://www.npmjs.com/package/atm-machine-cli-aui)
[![Node.js](https://img.shields.io/node/v/atm-machine-cli-aui?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](./LICENSE)

> A console ATM simulator with PIN authentication, withdrawals, fast cash and balance enquiries, protected against overdrawing.

Part of the [**12 CLI Based Projects**](https://github.com/afaqulislam/12-CLI-Based-Projects) collection — a set of production-grade
TypeScript command-line applications by [Afaq Ul Islam](https://github.com/afaqulislam).

## Features

- PIN authentication with a limited number of attempts
- Withdraw, fast-cash and check-balance operations
- Insufficient-funds and overdraw protection
- Session menu that runs until you exit

## Quick start

Run instantly with `npx`:

```bash
npx atm-machine-cli-aui
```

```text
$ npx atm-machine-cli-aui
? Enter your 4-digit PIN: ****
? Please select an option: Withdraw
? Enter the amount to withdraw: 5000
Withdrew $5000.00.
Remaining balance: $95000.00
```

### Install globally

```bash
npm install -g atm-machine-cli-aui
atm-machine-cli-aui
```

### Install locally

```bash
npm install atm-machine-cli-aui
npx atm-machine-cli-aui
```

## Usage

The app is fully interactive. Launch it and follow the prompts. Every screen
validates its input and shows a helpful message instead of crashing on bad data.
Use `Ctrl+C` at any time to quit.

## How it works

The project separates the **pure domain logic** (`src/atm.ts`) from the
**CLI layer** (`src/index.ts`). The domain module contains no I/O, which makes it
easy to test and reuse; the CLI layer is only responsible for prompting the user
and rendering results.

```text
CLI ATM Machine/
├── src/
│   ├── index.ts        # Interactive CLI entry point
│   └── atm.ts          # Pure, testable domain logic
├── test/
│   └── atm.test.ts
├── package.json
├── tsconfig.json       # Build config (NodeNext, strict)
└── tsconfig.test.json  # Type-check config for tests
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled CLI |
| `npm run dev` | Run the CLI from source with `tsx` |
| `npm test` | Run the unit tests with Vitest |
| `npm run typecheck` | Type-check source and tests |
| `npm run clean` | Remove the build output |

## Tech stack

- **TypeScript** (strict mode, `NodeNext` modules)
- **Node.js** 20+
- **[Inquirer](https://github.com/SBoudrias/Inquirer.js)** for interactive prompts
- **Vitest** for unit testing

## Testing

```bash
npm install
npm test
```

The test suite covers the domain logic, including edge cases and validation
errors, without touching the interactive prompt layer.

## Publishing

This package is part of a monorepo but is published independently:

```bash
npm login
npm publish
```

`prepublishOnly` automatically cleans, builds and tests before every publish.

## Contributing

Contributions are welcome. Please read the
[contributing guide](../CONTRIBUTING.md) and open an issue or pull request.

For security issues, follow the [security policy](../SECURITY.md).

## License

MIT © [Afaq Ul Islam](https://github.com/afaqulislam). See [LICENSE](./LICENSE).
