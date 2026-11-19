#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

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

  const lockfile = join(cwd, "package-lock.json");

  if (existsSync(lockfile)) {
    rmSync(lockfile);
  }

  console.log(`\n>>> Installing dependencies for ${project}`);

  const result = spawnSync("npm", ["install", "--no-audit", "--no-fund"], {
    cwd,
    shell: true,
    stdio: "inherit",
  });

  if (result.status !== 0) {
    failed += 1;
    console.error(`\n>>> FAILED: ${project} (npm install)`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} project(s) failed to install.`);
  process.exit(1);
}

console.log(`\nDependencies installed for ${projects.length} projects.`);
