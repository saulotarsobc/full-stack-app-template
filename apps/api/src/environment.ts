export function readEnvironment(env: NodeJS.ProcessEnv) {
  const mode = env.NODE_ENV ?? "development";
  if (!["development", "test", "production"].includes(mode)) throw new Error("NODE_ENV inválido");
  const port = env.PORT ?? "4000";
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error("PORT inválida");
  const docs = env.ENABLE_DOCUMENTATION ?? String(mode === "development");
  if (!["true", "false"].includes(docs)) throw new Error("ENABLE_DOCUMENTATION deve ser true ou false");

  const origins = env.CORS_ORIGINS ?? (mode === "production" ? "" : "http://localhost:4001");
  const corsOrigins = origins.split(",").map((value) => {
    const origin = value.trim();
    if (!URL.canParse(origin) || !/^https?:\/\//.test(origin) || new URL(origin).origin !== origin)
      throw new Error("CORS_ORIGINS exige origens HTTP(S) separadas por vírgula, sem caminho");
    return origin;
  });

  return { port: Number(port), corsOrigins, documentation: docs === "true", production: mode === "production" };
}
