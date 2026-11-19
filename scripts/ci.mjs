#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const projects = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("CLI "))
  .map((entry) => entry.name)
  .sort();

const steps = ["npm ci", "npm run build", "npm run typecheck", "npm test"];

console.log(`Node ${process.version} on ${process.platform}`);

let failed = 0;

for (const project of projects) {
  const cwd = join(root, project);

  if (!existsSync(join(cwd, "package.json"))) {
    continue;
  }

  for (const step of steps) {
    console.log(`\n>>> ${project} :: ${step}`);

    const result = spawnSync(step, {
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

console.log(`\nCI passed for ${projects.length} projects.`);
