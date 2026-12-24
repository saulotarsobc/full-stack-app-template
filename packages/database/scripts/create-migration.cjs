const { execFileSync } = require("node:child_process");

const [name, ...extra] = process.argv.slice(2);
if (!name || extra.length || !/^[A-Za-z][A-Za-z0-9]*$/.test(name)) {
  console.error("Informe um nome sem caminho ou extensão. Exemplo: pnpm migrate:create CreateCustomers");
  process.exit(1);
}

execFileSync(process.execPath, [require.resolve("typeorm/cli"), "migration:create", `typeorm/migration/${name}`], {
  stdio: "inherit",
});
