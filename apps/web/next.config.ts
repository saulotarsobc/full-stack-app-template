import type { NextConfig } from "next";
import { join } from "node:path";

const nextConfig: NextConfig = {
  // Gera um server mínimo (.next/standalone) para a imagem Docker.
  output: "standalone",
  // Em monorepo, rastreia deps a partir da raiz (deps hoisted como socket.io-client).
  outputFileTracingRoot: join(__dirname, "../../"),
  experimental: {
    optimizePackageImports: ["@mantine/core", "@mantine/hooks"],
  },
};

export default nextConfig;
