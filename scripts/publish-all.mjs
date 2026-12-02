import { spawnSync } from "node:child_process";
import { readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);

const projects = readdirSync(ROOT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(path.join(ROOT, entry.name, "package.json")))
  .map((entry) => entry.name)
  .sort();

if (projects.length === 0) {
  console.error("No publishable packages found.");
  process.exit(1);
}

for (const project of projects) {
  console.log(`\n>>> Publishing ${project}`);
  const result = spawnSync("npm", ["publish", ...args], {
    cwd: path.join(ROOT, project),
    stdio: "inherit",
    shell: true,
  });

  if (result.status !== 0) {
    console.error(`\nPublish failed for ${project}. Fix the error and run again.`);
    process.exit(result.status ?? 1);
  }
}

console.log(`\nPublish complete for ${projects.length} packages.`);
