import { cpSync } from "node:fs";
import { chdir } from "node:process";
import { fileURLToPath } from "node:url";

const root = new URL("../apps/web/.next/", import.meta.url);
const app = new URL("standalone/apps/web/", root);
cpSync(new URL("static", root), new URL(".next/static", app), { recursive: true });
chdir(fileURLToPath(app));
await import(new URL("server.js", app));
