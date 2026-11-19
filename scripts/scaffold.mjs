import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { format as formatWithPrettier } from "prettier";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO = "https://github.com/afaqulislam/12-CLI-Based-Projects";

const projects = [
  {
    folder: "CLI Adventure Game",
    pkg: "aui-cli-adventure-game",
    title: "Adventure Game",
    domain: "game",
    summary:
      "A turn-based terminal adventure game where you battle skeletons, aliens and zombies, manage your health and try to survive.",
    features: [
      "Turn-based combat against three enemy types (Skeleton, Alien, Zombie)",
      "Health system with healing potions",
      "Randomised attack outcomes for replayable runs",
      "Play-again loop with a clean exit",
    ],
    keywords: ["adventure", "game", "rpg", "terminal-game"],
    demo: [
      "$ npx aui-cli-adventure-game",
      "? Enter your hero's name: Afaq",
      "? Choose your enemy: Skeleton — a rattling skeleton (60 HP, 15 damage)",
      "? What will you do? Attack",
      "Afaq hits Skeleton for 34 damage. Skeleton strikes back for 15 damage.",
      "Afaq: [#################---] 85/100",
      "Skeleton: [#########-----------] 26/60",
    ],
  },
  {
    folder: "CLI ATM Machine",
    pkg: "aui-cli-atm-machine",
    title: "ATM Machine",
    domain: "atm",
    summary:
      "A console ATM simulator with PIN authentication, withdrawals, fast cash and balance enquiries, protected against overdrawing.",
    features: [
      "PIN authentication with a limited number of attempts",
      "Withdraw, fast-cash and check-balance operations",
      "Insufficient-funds and overdraw protection",
      "Session menu that runs until you exit",
    ],
    keywords: ["atm", "banking", "simulator", "finance"],
    demo: [
      "$ npx aui-cli-atm-machine",
      "? Enter your 4-digit PIN: ****",
      "? Please select an option: Withdraw",
      "? Enter the amount to withdraw: 5000",
      "Withdrew $5000.00.",
      "Remaining balance: $95000.00",
    ],
  },
  {
    folder: "CLI Countdown Timer",
    pkg: "aui-cli-countdown-timer",
    title: "Countdown Timer",
    domain: "countdown",
    summary:
      "A precise terminal countdown timer built on absolute timestamps so it never drifts, with validated input and clean exit handling.",
    features: [
      "Accurate countdown based on absolute timestamps (no drift)",
      "MM:SS formatting with zero padding",
      "Input validation (1-3599 seconds)",
      "Graceful Ctrl+C handling",
    ],
    keywords: ["timer", "countdown", "stopwatch", "productivity"],
    demo: [
      "$ npx aui-cli-countdown-timer",
      "? Please enter the amount of seconds: 5",
      "Starting countdown...",
      "00:05",
      "00:04",
      "00:03",
      "00:02",
      "00:01",
      "Time's up! Goodbye!",
    ],
  },
  {
    folder: "CLI Currency Converter Project",
    pkg: "aui-cli-currency-converter",
    title: "Currency Converter",
    domain: "converter",
    summary:
      "A terminal currency converter for USD, EUR, GBP, INR and PKR, using cross-rates through a USD base and validated input.",
    features: [
      "Supports USD, EUR, GBP, INR and PKR",
      "Cross-rate conversion through a USD base currency",
      "Amount and currency validation",
      "Formatted, rounded output",
    ],
    keywords: ["currency", "converter", "exchange-rate", "finance"],
    demo: [
      "$ npx aui-cli-currency-converter",
      "? Convert from: USD",
      "? Convert to: PKR",
      "? Enter the amount: 100",
      "100.00 USD = 28,000.00 PKR",
      "Rate: 1 USD = 280.0000 PKR",
    ],
  },
  {
    folder: "CLI Number Gassing Game",
    pkg: "aui-cli-number-gassing-game",
    title: "Number Guessing Game",
    domain: "game",
    summary:
      "A number guessing game with higher/lower feedback, a limited number of attempts and instant replay.",
    features: [
      "Random target between 1 and 10",
      "Higher/lower feedback after every guess",
      "Limited attempts to keep it challenging",
      "Instant replay support",
    ],
    keywords: ["game", "guessing-game", "numbers", "terminal-game"],
    demo: [
      "$ npx aui-cli-number-gassing-game",
      "? Please guess a number between 1-10: 5",
      "Too low. You have 4 attempt(s) left.",
      "? Please guess a number between 1-10: 7",
      "Congratulations! You guessed the number 7.",
    ],
  },
  {
    folder: "CLI Object Oriented Programming",
    pkg: "aui-cli-object-oriented-programming",
    title: "OOP Campus",
    domain: "campus",
    summary:
      "A small object-oriented program that models students and a campus, demonstrating classes, encapsulation and lookups.",
    features: [
      "Class-based Student and Campus model",
      "Add and look up students by name",
      "Duplicate detection",
      "Interactive menu loop",
    ],
    keywords: ["oop", "classes", "education", "campus"],
    demo: [
      "$ npx aui-cli-object-oriented-programming",
      "? Whom would you like to interact with? A student",
      "? Enter the student's name: Afaq",
      "Hello, I am Afaq. Nice to meet you!",
      "New student added. Campus size: 1.",
    ],
  },
  {
    folder: "CLI OOP My Bank",
    pkg: "aui-cli-oop-bank-app",
    title: "OOP Bank",
    domain: "bank",
    summary:
      "An object-oriented bank app with customer accounts, deposits (including a service fee), withdrawals, balances and transaction history.",
    features: [
      "Account lookup by account number",
      "Deposit (with a service fee above $100), withdraw and balance",
      "Full transaction history per account",
      "Insufficient-funds protection",
    ],
    keywords: ["oop", "bank", "banking", "finance"],
    demo: [
      "$ npx aui-cli-oop-bank-app",
      "? Enter your account number: 1001",
      "? Select an operation: Deposit",
      "? Enter the amount to deposit: 250",
      "Deposited $250.00 (service fee $1.00).",
      "New balance: $749.00",
    ],
  },
  {
    folder: "CLI Quiz System",
    pkg: "aui-cli-quiz-system",
    title: "Quiz System",
    domain: "quiz",
    summary:
      "A TypeScript quiz app with a scalable question bank, per-question review and a scored summary.",
    features: [
      "Five TypeScript questions",
      "Data-driven, scalable question bank",
      "Per-question correct/incorrect review",
      "Score and percentage summary",
    ],
    keywords: ["quiz", "trivia", "education", "typescript"],
    demo: [
      "$ npx aui-cli-quiz-system",
      "? Q1. What is the correct way to check if two values are not equal in TypeScript? a !== b",
      "✓ Q1: a !== b",
      "...",
      "Your score: 5/5 (100%)",
    ],
  },
  {
    folder: "CLI Simple Calculator",
    pkg: "aui-cli-simple-calculator",
    title: "Simple Calculator",
    domain: "calculator",
    summary:
      "A terminal calculator with add, subtract, multiply, divide and modulo operations, strong validation and division-by-zero protection.",
    features: [
      "Add, subtract, multiply, divide and modulo",
      "Division-by-zero protection",
      "Numeric input validation",
      "Repeat calculations in a single session",
    ],
    keywords: ["calculator", "math", "arithmetic", "utility"],
    demo: [
      "$ npx aui-cli-simple-calculator",
      "? Enter the first number: 12",
      "? Enter the second number: 4",
      "? Select an operator: Division (÷)",
      "12 ÷ 4 = 3",
    ],
  },
  {
    folder: "CLI Student Managment System",
    pkg: "aui-cli-student-management-system",
    title: "Student Management System",
    domain: "student",
    summary:
      "A student management system with a course catalogue, enrollment, fee payment, unique student IDs and status lookup.",
    features: [
      "Course catalogue with per-course fees",
      "Enrollment plus exact-balance fee payment",
      "Unique, randomly generated student IDs",
      "Balance lookup and enrolled-student listing",
    ],
    keywords: ["students", "management", "education", "enrollment"],
    demo: [
      "$ npx aui-cli-student-management-system",
      "? Choose an action: Enroll a student",
      "? Student name: Afaq",
      "? Select a course: JS (Rs. 4,000)",
      "Student enrolled successfully.",
      "ID:        STU-042317",
      "Name:      Afaq",
      "Course:    JS",
      "Total fee: Rs. 4,000",
      "Balance:   Rs. 4,000",
    ],
  },
  {
    folder: "CLI ToDo List",
    pkg: "aui-cli-todo-list",
    title: "ToDo List",
    domain: "todo",
    summary:
      "A persistent terminal to-do list with add, update, delete, complete and clear operations stored in a local JSON file.",
    features: [
      "Add, update, delete and complete tasks",
      "Persistent JSON storage between runs",
      "Input validation and clear error messages",
      "Bulk view and clear operations",
    ],
    keywords: ["todo", "tasks", "productivity", "notes"],
    demo: [
      "$ npx aui-cli-todo-list",
      "? Select an operation: Add",
      "? Add an item to the list: Ship the production rewrite",
      "Added: Ship the production rewrite",
      "1. [ ] Ship the production rewrite",
    ],
  },
  {
    folder: "CLI Word Counter",
    pkg: "aui-cli-word-counter",
    title: "Word Counter",
    domain: "word-counter",
    summary:
      "A text analytics tool that reports words, characters, sentences, lines and estimated reading time.",
    features: [
      "Word, character, sentence and line counts",
      "Whitespace-normalised counting",
      "Reading-time estimate",
      "Handles empty input safely",
    ],
    keywords: ["words", "counter", "text", "analytics"],
    demo: [
      "$ npx aui-cli-word-counter",
      "? Enter the text you want to analyse: TypeScript makes JavaScript safer.",
      "--- Text report ---",
      "Words:                5",
      "Characters:           34",
      "Characters (no space):30",
      "Sentences:            1",
      "Lines:                1",
      "Reading time:         2s",
    ],
  },
];

function packageJson(p) {
  return {
    name: p.pkg,
    version: "2.0.0",
    description: `${p.summary} Run it with: npx ${p.pkg}`,
    keywords: [
      "cli",
      "command-line",
      "typescript",
      "nodejs",
      "inquirer",
      "portfolio",
      "afaq-ul-islam",
      ...p.keywords,
    ],
    homepage: `${REPO}/tree/main/${encodeURIComponent(p.folder)}`,
    bugs: { url: `${REPO}/issues` },
    repository: { type: "git", url: `git+${REPO}.git`, directory: p.folder },
    license: "MIT",
    author: { name: "Afaq Ul Islam", url: "https://github.com/afaqulislam" },
    type: "module",
    main: "dist/index.js",
    types: "dist/index.d.ts",
    exports: { ".": { types: "./dist/index.d.ts", import: "./dist/index.js" } },
    bin: "dist/index.js",
    files: ["dist", "README.md", "LICENSE"],
    engines: { node: ">=20" },
    scripts: {
      build: "tsc -p tsconfig.json",
      start: "node dist/index.js",
      dev: "tsx src/index.ts",
      test: "vitest run",
      "test:watch": "vitest",
      typecheck: "tsc -p tsconfig.test.json",
      clean: "node -e \"require('node:fs').rmSync('dist',{recursive:true,force:true})\"",
      prepublishOnly: "npm run clean && npm run build && npm test",
    },
    dependencies: { inquirer: "^9.2.16" },
    devDependencies: {
      "@types/inquirer": "^9.0.7",
      "@types/node": "^22.10.0",
      tsx: "^4.19.0",
      typescript: "^5.7.0",
      vitest: "^2.1.0",
    },
    publishConfig: { access: "public" },
  };
}

const tsconfig = {
  compilerOptions: {
    target: "ES2022",
    lib: ["ES2022"],
    module: "NodeNext",
    moduleResolution: "NodeNext",
    outDir: "dist",
    rootDir: "src",
    declaration: true,
    declarationMap: true,
    sourceMap: true,
    strict: true,
    noUncheckedIndexedAccess: true,
    exactOptionalPropertyTypes: true,
    noImplicitOverride: true,
    noFallthroughCasesInSwitch: true,
    esModuleInterop: true,
    forceConsistentCasingInFileNames: true,
    skipLibCheck: true,
    resolveJsonModule: true,
  },
  include: ["src/**/*.ts"],
  exclude: ["node_modules", "dist", "test"],
};

const tsconfigTest = {
  extends: "./tsconfig.json",
  compilerOptions: {
    noEmit: true,
    rootDir: ".",
    module: "ESNext",
    moduleResolution: "Bundler",
    allowImportingTsExtensions: true,
    declaration: false,
    declarationMap: false,
    sourceMap: false,
    outDir: "./.tsbuild",
  },
  include: ["src/**/*.ts", "test/**/*.ts"],
  exclude: ["node_modules", "dist"],
};

const gitignore = `node_modules/
dist/
coverage/
*.tsbuildinfo
.env
.env.*
*.log
.DS_Store
Thumbs.db
.idea/
.vscode/
`;

function readme(p) {
  const q = "```";
  const badges = [
    "[![npm version](https://img.shields.io/npm/v/" +
      p.pkg +
      "?style=flat-square&logo=npm&label=npm)](https://www.npmjs.com/package/" +
      p.pkg +
      ")",
    "[![npm downloads](https://img.shields.io/npm/dm/" +
      p.pkg +
      "?style=flat-square&logo=npm)](https://www.npmjs.com/package/" +
      p.pkg +
      ")",
    "[![Node.js](https://img.shields.io/node/v/" +
      p.pkg +
      "?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)",
    "[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)",
    "[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](./LICENSE)",
  ].join("\n");

  const lines = [
    "# " + p.title,
    "",
    badges,
    "",
    "> " + p.summary,
    "",
    "Part of the [**12 CLI Based Projects**](" + REPO + ") collection — a set of production-grade",
    "TypeScript command-line applications by [Afaq Ul Islam](https://github.com/afaqulislam).",
    "",
    "## Features",
    "",
    ...p.features.map((f) => "- " + f),
    "",
    "## Quick start",
    "",
    "Run instantly with `npx`:",
    "",
    q + "bash",
    "npx " + p.pkg,
    q,
    "",
    q + "text",
    ...p.demo,
    q,
    "",
    "### Install globally",
    "",
    q + "bash",
    "npm install -g " + p.pkg,
    p.pkg,
    q,
    "",
    "### Install locally",
    "",
    q + "bash",
    "npm install " + p.pkg,
    "npx " + p.pkg,
    q,
    "",
    "## Usage",
    "",
    "The app is fully interactive. Launch it and follow the prompts. Every screen",
    "validates its input and shows a helpful message instead of crashing on bad data.",
    "Use `Ctrl+C` at any time to quit.",
    "",
    "## How it works",
    "",
    "The project separates the **pure domain logic** (`src/" + p.domain + ".ts`) from the",
    "**CLI layer** (`src/index.ts`). The domain module contains no I/O, which makes it",
    "easy to test and reuse; the CLI layer is only responsible for prompting the user",
    "and rendering results.",
    "",
    q + "text",
    p.folder + "/",
    "├── src/",
    "│   ├── index.ts        # Interactive CLI entry point",
    "│   └── " +
      p.domain +
      ".ts" +
      " ".repeat(Math.max(1, 13 - p.domain.length)) +
      "# Pure, testable domain logic",
    "├── test/",
    "│   └── " + p.domain + ".test.ts",
    "├── package.json",
    "├── tsconfig.json       # Build config (NodeNext, strict)",
    "└── tsconfig.test.json  # Type-check config for tests",
    q,
    "",
    "## Scripts",
    "",
    "| Command | Description |",
    "| --- | --- |",
    "| `npm run build` | Compile TypeScript to `dist/` |",
    "| `npm start` | Run the compiled CLI |",
    "| `npm run dev` | Run the CLI from source with `tsx` |",
    "| `npm test` | Run the unit tests with Vitest |",
    "| `npm run typecheck` | Type-check source and tests |",
    "| `npm run clean` | Remove the build output |",
    "",
    "## Tech stack",
    "",
    "- **TypeScript** (strict mode, `NodeNext` modules)",
    "- **Node.js** 20+",
    "- **[Inquirer](https://github.com/SBoudrias/Inquirer.js)** for interactive prompts",
    "- **Vitest** for unit testing",
    "",
    "## Testing",
    "",
    q + "bash",
    "npm install",
    "npm test",
    q,
    "",
    "The test suite covers the domain logic, including edge cases and validation",
    "errors, without touching the interactive prompt layer.",
    "",
    "## Publishing",
    "",
    "This package is part of a monorepo but is published independently:",
    "",
    q + "bash",
    "npm login",
    "npm publish",
    q,
    "",
    "`prepublishOnly` automatically cleans, builds and tests before every publish.",
    "",
    "## Contributing",
    "",
    "Contributions are welcome. Please read the",
    "[contributing guide](../CONTRIBUTING.md) and open an issue or pull request.",
    "",
    "For security issues, follow the [security policy](../SECURITY.md).",
    "",
    "## License",
    "",
    "MIT © [Afaq Ul Islam](https://github.com/afaqulislam). See [LICENSE](./LICENSE).",
    "",
  ];
  return lines.join("\n");
}
let written = 0;
for (const p of projects) {
  const dir = path.join(ROOT, p.folder);
  mkdirSync(path.join(dir, "src"), { recursive: true });
  mkdirSync(path.join(dir, "test"), { recursive: true });

  writeFileSync(path.join(dir, "package.json"), JSON.stringify(packageJson(p), null, 2) + "\n");
  writeFileSync(
    path.join(dir, "tsconfig.json"),
    await formatWithPrettier(JSON.stringify(tsconfig), { parser: "json" }),
  );
  writeFileSync(
    path.join(dir, "tsconfig.test.json"),
    await formatWithPrettier(JSON.stringify(tsconfigTest), { parser: "json" }),
  );
  writeFileSync(path.join(dir, ".gitignore"), gitignore);
  writeFileSync(path.join(dir, "README.md"), readme(p));
  if (existsSync(path.join(ROOT, "LICENSE")) && !existsSync(path.join(dir, "LICENSE"))) {
    writeFileSync(path.join(dir, "LICENSE"), readFileSync(path.join(ROOT, "LICENSE")));
  }
  written += 1;
  console.log(`scaffolded: ${p.folder}`);
}
console.log(`\nDone. ${written} projects scaffolded.`);
