import type { NextConfig } from "next";
import { join } from "node:path";

const nextConfig: NextConfig = {
  agentRules: false,
  output: "standalone",
  outputFileTracingRoot: join(__dirname, "../../"),
  experimental: {
    agentUpgrade: false,
    optimizePackageImports: ["@mantine/core", "@mantine/hooks"],
  },
};

export default nextConfig;
