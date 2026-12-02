# OOP Campus

[![npm version](https://img.shields.io/npm/v/object-oriented-programming-cli-aui?style=flat-square&logo=npm&label=npm)](https://www.npmjs.com/package/object-oriented-programming-cli-aui)
[![npm downloads](https://img.shields.io/npm/dm/object-oriented-programming-cli-aui?style=flat-square&logo=npm)](https://www.npmjs.com/package/object-oriented-programming-cli-aui)
[![Node.js](https://img.shields.io/node/v/object-oriented-programming-cli-aui?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](./LICENSE)

> A small object-oriented program that models students and a campus, demonstrating classes, encapsulation and lookups.

Part of the [**12 CLI Based Projects**](https://github.com/afaqulislam/12-CLI-Based-Projects) collection — a set of production-grade
TypeScript command-line applications by [Afaq Ul Islam](https://github.com/afaqulislam).

## Features

- Class-based Student and Campus model
- Add and look up students by name
- Duplicate detection
- Interactive menu loop

## Quick start

Run instantly with `npx`:

```bash
npx object-oriented-programming-cli-aui
```

```text
$ npx object-oriented-programming-cli-aui
? Whom would you like to interact with? A student
? Enter the student's name: Afaq
Hello, I am Afaq. Nice to meet you!
New student added. Campus size: 1.
```

### Install globally

```bash
npm install -g object-oriented-programming-cli-aui
object-oriented-programming-cli-aui
```

### Install locally

```bash
npm install object-oriented-programming-cli-aui
npx object-oriented-programming-cli-aui
```

## Usage

The app is fully interactive. Launch it and follow the prompts. Every screen
validates its input and shows a helpful message instead of crashing on bad data.
Use `Ctrl+C` at any time to quit.

## How it works

The project separates the **pure domain logic** (`src/campus.ts`) from the
**CLI layer** (`src/index.ts`). The domain module contains no I/O, which makes it
easy to test and reuse; the CLI layer is only responsible for prompting the user
and rendering results.

```text
CLI Object Oriented Programming/
├── src/
│   ├── index.ts        # Interactive CLI entry point
│   └── campus.ts       # Pure, testable domain logic
├── test/
│   └── campus.test.ts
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
