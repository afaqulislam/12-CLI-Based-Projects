#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const STEPS = {
  build: ["build"],
  typecheck: ["typecheck"],
  test: ["test"],
  verify: ["clean", "build", "typecheck", "test"],
};

const command = process.argv[2];
const steps = STEPS[command];

if (steps === undefined) {
  console.error(`Usage: node scripts/run-all.mjs <${Object.keys(STEPS).join("|")}>`);
  process.exit(1);
}

const projects = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("CLI "))
  .map((entry) => entry.name)
  .sort();

let failed = 0;

for (const project of projects) {
  const cwd = join(root, project);

  if (!existsSync(join(cwd, "package.json"))) {
    continue;
  }

  for (const step of steps) {
    console.log(`\n>>> ${project} :: npm run ${step}`);

    const result = spawnSync("npm", ["run", step], {
      cwd,
      shell: true,
      stdio: "inherit",
    });

    if (result.status !== 0) {
      failed += 1;
      console.error(`\n>>> FAILED: ${project} (${step})`);
      break;
    }
  }
}

if (failed > 0) {
  console.error(`\n${failed} project(s) failed.`);
  process.exit(1);
}

console.log(`\nAll ${projects.length} projects passed: ${steps.join(" -> ")}.`);
