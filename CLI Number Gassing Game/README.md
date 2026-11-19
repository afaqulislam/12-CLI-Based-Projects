# Number Guessing Game

[![npm version](https://img.shields.io/npm/v/aui-cli-number-gassing-game?style=flat-square&logo=npm&label=npm)](https://www.npmjs.com/package/aui-cli-number-gassing-game)
[![npm downloads](https://img.shields.io/npm/dm/aui-cli-number-gassing-game?style=flat-square&logo=npm)](https://www.npmjs.com/package/aui-cli-number-gassing-game)
[![Node.js](https://img.shields.io/node/v/aui-cli-number-gassing-game?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](./LICENSE)

> A number guessing game with higher/lower feedback, a limited number of attempts and instant replay.

Part of the [**12 CLI Based Projects**](https://github.com/afaqulislam/12-CLI-Based-Projects) collection — a set of production-grade
TypeScript command-line applications by [Afaq Ul Islam](https://github.com/afaqulislam).

## Features

- Random target between 1 and 10
- Higher/lower feedback after every guess
- Limited attempts to keep it challenging
- Instant replay support

## Quick start

Run instantly with `npx`:

```bash
npx aui-cli-number-gassing-game
```

```text
$ npx aui-cli-number-gassing-game
? Please guess a number between 1-10: 5
Too low. You have 4 attempt(s) left.
? Please guess a number between 1-10: 7
Congratulations! You guessed the number 7.
```

### Install globally

```bash
npm install -g aui-cli-number-gassing-game
aui-cli-number-gassing-game
```

### Install locally

```bash
npm install aui-cli-number-gassing-game
npx aui-cli-number-gassing-game
```

## Usage

The app is fully interactive. Launch it and follow the prompts. Every screen
validates its input and shows a helpful message instead of crashing on bad data.
Use `Ctrl+C` at any time to quit.

## How it works

The project separates the **pure domain logic** (`src/game.ts`) from the
**CLI layer** (`src/index.ts`). The domain module contains no I/O, which makes it
easy to test and reuse; the CLI layer is only responsible for prompting the user
and rendering results.

```text
CLI Number Gassing Game/
├── src/
│   ├── index.ts        # Interactive CLI entry point
│   └── game.ts         # Pure, testable domain logic
├── test/
│   └── game.test.ts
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
