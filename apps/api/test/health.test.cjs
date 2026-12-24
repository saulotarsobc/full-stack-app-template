const assert = require("node:assert/strict");
const test = require("node:test");
const { NestFactory } = require("@nestjs/core");
const { AppModule } = require("../src/app.module");

const { AppService } = require("../src/app.service");
const { configureHttp } = require("../src/http");
const { readEnvironment } = require("../src/environment");

test("API sem serviços externos responde com identificadores e erros seguros", async (t) => {
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  configureHttp(app);
  t.after(() => app.close());
  await app.listen(0, "127.0.0.1");
  const response = await fetch(`${await app.getUrl()}/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
  const missing = await fetch((await app.getUrl()) + "/inexistente?secret=oculto");
  assert.equal(missing.status, 404);
  const requestId = missing.headers.get("x-request-id");
  assert.ok(requestId);
  assert.notEqual(requestId, response.headers.get("x-request-id"));
  assert.deepEqual(await missing.json(), { statusCode: 404, message: "Não encontrado", requestId });

  t.mock.method(app.get(AppService), "health", () => {
    throw new Error("Detalhe interno");
  });
  const failed = await fetch((await app.getUrl()) + "/health");
  assert.equal(failed.status, 500);
  assert.deepEqual(await failed.json(), {
    statusCode: 500,
    message: "Erro interno do servidor",
    requestId: failed.headers.get("x-request-id"),
  });
});

test("valida ambiente e desativa documentação por padrão em produção", () => {
  for (const config of [
    { PORT: "70000" },
    { ENABLE_DOCUMENTATION: "yes" },
    { CORS_ORIGINS: "*" },
    { NODE_ENV: "production" },
  ]) {
    assert.throws(() => readEnvironment(config));
  }
  assert.equal(readEnvironment({ NODE_ENV: "production", CORS_ORIGINS: "https://example.org" }).documentation, false);
});
