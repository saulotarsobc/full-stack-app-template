import type { Config } from "orval";

const config: Config = {
  apiClient: {
    input: {
      target: "./openapi.json",
    },
    output: {
      target: "./src/generated/client.ts",
      clean: false,
      client: "axios-functions",
      override: {
        header: false,
        enumGenerationType: "union",
        mutator: {
          name: "axiosMutator",
          path: "./src/axios.mutator.ts",
        },
      },
      mode: "split",
    },
  },
};

export default config;
