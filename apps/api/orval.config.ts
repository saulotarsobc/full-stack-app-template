import type { Config } from "orval";

const config: Config = {
  web: {
    input: {
      target: "./openapi.json",
    },
    output: {
      target: "../web/src/utils/api/client.ts",
      clean: false,
      client: "axios-functions",
      override: {
        header: false,
        enumGenerationType: "union",
        mutator: {
          name: "axiosMutator",
          path: "../web/src/utils/api/axios.mutator.ts",
        },
      },
      mode: "split",
    },
  },
  // mobile: {
  //   input: {
  //     target: "./openapi.json",
  //   },
  //   output: {
  //     target: "../mobile/utils/api/client.ts",
  //     clean: false,
  //     client: "axios-functions",
  //     override: {
  //       header: false,
  //       enumGenerationType: "union",
  //       mutator: {
  //         name: "axiosMutator",
  //         path: "../mobile/utils/api/axios.mutator.ts",
  //       },
  //     },
  //     mode: "split",
  //   },
  // },
};

export default config;
