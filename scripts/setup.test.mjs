import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");
const initialized = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).templateInitialized;

test("inicialização valida antes de gravar e preserva os ambientes", { skip: initialized }, (t) => {
  const dir = mkdtempSync(join(tmpdir(), "template-setup-"));
  t.after(() => {
    if (dirname(dir) === resolve(tmpdir()) && basename(dir).startsWith("template-setup-"))
      rmSync(dir, { recursive: true, force: true });
  });
  const file = (path) => join(dir, path);
  const read = (path) => readFileSync(file(path), "utf8");
  const run = (...args) =>
    spawnSync(process.execPath, ["scripts/setup.mjs", "--yes", ...args], { cwd: dir, encoding: "utf8" });
  for (const path of [
    "apps",
    "packages",
    ".codex/agents",
    ".codex/skills",
    "docs",
    "README.md",
    "AGENTS.md",
    "Dockerfile",
    "package.json",
    "docker-compose.yaml",
    "pnpm-lock.yaml",
    "scripts/setup.mjs",
  ]) {
    cpSync(join(root, path), file(path), {
      recursive: true,
      filter: (source) => {
        const name = basename(source);
        return (
          ![".next", ".turbo", "dist", "coverage", "node_modules"].includes(name) &&
          (!name.startsWith(".env") || name === ".env.example")
        );
      },
    });
  }
  writeFileSync(file("apps/api/.env"), "PRESERVAR=1");
  const original = read("package.json");
  assert.notEqual(run("--api", "5432", "--database").status, 0);
  assert.notEqual(run("--web", "4500", "--api", "4500").status, 0);
  assert.notEqual(run("--slug", "../teste").status, 0);
  const args = ["--name", "Gestão de Obras", "--api", "4500", "--web", "4501", "--database"];
  assert.equal(run(...args, "--dry-run").status, 0);
  assert.equal(read("package.json"), original);
  assert.ok(!existsSync(file("apps/web/.env")));
  const result = run(...args);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(read("apps/api/.env"), "PRESERVAR=1");
  assert.equal(JSON.parse(read("apps/api/package.json")).name, "@gestao-de-obras/api");
  assert.match(read("apps/web/.env"), /localhost:4500/);
  assert.match(read("apps/web/package.json"), /next dev -p 4501/);
  assert.match(read("docker-compose.yaml"), /profiles: \["redis"\]/);
  assert.equal(read("packages/database/.env"), read("packages/database/.env.example"));
  assert.match(read("apps/api/.env.example"), /^DATABASE_URL="postgresql:.*:5432\/dev"/m);

  assert.notEqual(run(...args).status, 0);
});
