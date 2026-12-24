import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { parseArgs } from "node:util";

const root = resolve(import.meta.dirname, "..");
const file = (name) => resolve(root, name);
const read = (name) => readFileSync(file(name), "utf8");
const manifest = JSON.parse(read("package.json"));
const { values } = parseArgs({
  options: {
    name: { type: "string" },
    slug: { type: "string" },
    api: { type: "string" },
    web: { type: "string" },
    database: { type: "boolean" },
    redis: { type: "boolean" },
    yes: { type: "boolean" },
    "dry-run": { type: "boolean" },
  },
});

async function collect() {
  if (!values.yes && !process.stdin.isTTY) throw new Error("Use --yes no modo não interativo.");
  const rl = values.yes ? null : createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (key, label, fallback) =>
    values[key] ?? ((await rl?.question(`${label} [${fallback}] `))?.trim() || fallback);
  try {
    const name = await ask("name", "Nome da aplicação", "Minha aplicação");
    if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .&'()-]{0,79}$/u.test(name)) throw new Error("Nome inválido.");
    const suggested = name
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-$/, "");
    const slug = await ask("slug", "Identificador", suggested);
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 50) throw new Error("Identificador inválido.");
    const api = await ask("api", "Porta da API", "4000");
    const web = await ask("web", "Porta da web", "4001");
    const enabled = async (key, label) => {
      const answer = await ask(key, label, "n");
      if (answer === true || /^(s|sim|y|yes)$/i.test(answer)) return true;
      if (/^(n|não|nao|no)$/i.test(answer)) return false;
      throw new Error("Responda sim ou não.");
    };
    const database = await enabled("database", "Usar PostgreSQL?");
    const redis = await enabled("redis", "Usar Redis?");
    const ports = [api, web, ...(database ? ["5432"] : []), ...(redis ? ["6379"] : [])];
    if (new Set(ports).size !== ports.length || ports.some((p) => !/^[1-9]\d{0,4}$/.test(p) || Number(p) > 65535))
      throw new Error("As portas devem ser válidas e distintas.");
    return { name, slug, api, web, database, redis };
  } finally {
    rl?.close();
  }
}

async function setup() {
  if (manifest.templateInitialized) throw new Error("Projeto já inicializado. Configuração preservada.");
  const { name, slug, api, web, database, redis } = await collect();
  const changes = new Map();
  const paths = [
    "package.json",
    "pnpm-lock.yaml",
    "docker-compose.yaml",
    "Dockerfile",
    "docs/desenvolvimento/README.md",
    "README.md",
    "AGENTS.md",
    "apps/api/package.json",
    "apps/web/package.json",
    "packages/database/package.json",
    "packages/api-client/package.json",
    "apps/api/.env.example",
    "apps/web/.env.example",
    "apps/api/src/environment.ts",
    "apps/api/src/prisma/prisma.service.ts",
    "apps/web/app/page.tsx",
    "packages/api-client/src/axios.mutator.ts",
    "packages/database/src/index.ts",
    ".codex/agents/swagger.toml",
    ".codex/skills/nestjs-engenier/SKILL.md",
    ".codex/skills/swagger-dto/SKILL.md",
    ".codex/skills/typeorm-migration/SKILL.md",
  ];
  for (const path of paths) {
    let content = read(path);
    if (path !== "pnpm-lock.yaml") content = content.replace(/\b400[01]\b/g, (p) => (p === "4000" ? api : web));
    changes.set(path, content.replaceAll("fullstack-app", slug));
  }
  const pkg = JSON.parse(changes.get("package.json"));
  pkg.templateInitialized = true;
  changes.set(
    "README.md",
    changes
      .get("README.md")
      .replace(/^# .*/, "# " + name)
      .replace(/## Personalizar um clone novo[\s\S]*?## Começar/, "## Começar"),
  );
  changes.set("AGENTS.md", changes.get("AGENTS.md").replace(/^# .*/, "# Guia do projeto " + name));
  changes.set(
    "apps/web/app/settings.ts",
    read("apps/web/app/settings.ts").replace('"Aplicação"', JSON.stringify(name)),
  );
  const compose =
    "name: " +
    slug +
    "\n" +
    changes
      .get("docker-compose.yaml")
      .replace("  database:", database ? "  database:" : '  database:\n    profiles: ["database"]')
      .replace("  redis:", redis ? "  redis:" : '  redis:\n    profiles: ["redis"]');
  changes.set("docker-compose.yaml", compose);
  let apiEnv = changes.get("apps/api/.env.example");
  if (database) apiEnv = apiEnv.replace("# DATABASE_URL", "DATABASE_URL");
  if (redis) apiEnv = apiEnv.replace("# REDIS_URL", "REDIS_URL");
  changes.set("apps/api/.env.example", apiEnv);
  const environments = ["apps/api", "apps/web", ...(database ? ["packages/database"] : [])];
  for (const dir of environments) {
    const env = dir + "/.env";
    if (existsSync(file(env))) console.warn("Preservado " + env + ". Confira as portas e URLs.");
    else changes.set(env, changes.get(env + ".example") ?? read(env + ".example"));
  }
  // Grave o marcador de inicialização por último.
  changes.delete("package.json");
  changes.set("package.json", JSON.stringify(pkg, null, 2) + "\n");
  for (const [path, content] of changes) {
    if (existsSync(file(path)) && read(path) === content) continue;
    console.log(path);
    if (!values["dry-run"]) writeFileSync(file(path), content, { flag: path.endsWith(".env") ? "wx" : "w" });
  }
  if (!values["dry-run"]) {
    console.log("Execute pnpm install para atualizar os links locais e pnpm dev para iniciar.");
    if (database || redis)
      console.log(
        "Serviços selecionados disponíveis via docker compose up -d --wait. Importe os módulos quando o fluxo precisar.",
      );
  }
}

setup().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
