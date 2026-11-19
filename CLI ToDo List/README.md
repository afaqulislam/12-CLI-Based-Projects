# ToDo List

[![npm version](https://img.shields.io/npm/v/aui-cli-todo-list?style=flat-square&logo=npm&label=npm)](https://www.npmjs.com/package/aui-cli-todo-list)
[![npm downloads](https://img.shields.io/npm/dm/aui-cli-todo-list?style=flat-square&logo=npm)](https://www.npmjs.com/package/aui-cli-todo-list)
[![Node.js](https://img.shields.io/node/v/aui-cli-todo-list?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](./LICENSE)

> A persistent terminal to-do list with add, update, delete, complete and clear operations stored in a local JSON file.

Part of the [**12 CLI Based Projects**](https://github.com/afaqulislam/12-CLI-Based-Projects) collection — a set of production-grade
TypeScript command-line applications by [Afaq Ul Islam](https://github.com/afaqulislam).

## Features

- Add, update, delete and complete tasks
- Persistent JSON storage between runs
- Input validation and clear error messages
- Bulk view and clear operations

## Quick start

Run instantly with `npx`:

```bash
npx aui-cli-todo-list
```

```text
$ npx aui-cli-todo-list
? Select an operation: Add
? Add an item to the list: Ship the production rewrite
Added: Ship the production rewrite
1. [ ] Ship the production rewrite
```

### Install globally

```bash
npm install -g aui-cli-todo-list
aui-cli-todo-list
```

### Install locally

```bash
npm install aui-cli-todo-list
npx aui-cli-todo-list
```

## Usage

The app is fully interactive. Launch it and follow the prompts. Every screen
validates its input and shows a helpful message instead of crashing on bad data.
Use `Ctrl+C` at any time to quit.

## How it works

The project separates the **pure domain logic** (`src/todo.ts`) from the
**CLI layer** (`src/index.ts`). The domain module contains no I/O, which makes it
easy to test and reuse; the CLI layer is only responsible for prompting the user
and rendering results.

```text
CLI ToDo List/
├── src/
│   ├── index.ts        # Interactive CLI entry point
│   └── todo.ts         # Pure, testable domain logic
├── test/
│   └── todo.test.ts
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
