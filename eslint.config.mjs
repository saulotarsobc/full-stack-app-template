import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import ts from "typescript-eslint";

export default defineConfig(
  { ignores: ["**/dist/**", "**/.next/**", "**/.turbo/**", "**/generated/**", "**/next-env.d.ts", "**/coverage/**"] },
  {
    files: ["**/*.{ts,tsx,mjs,cjs,js}"],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  { files: ["**/*.{ts,tsx}"], extends: [ts.configs.recommended] },
  {
    files: ["apps/api/src/**/*.ts"],
    extends: [ts.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: { "@typescript-eslint/no-unsafe-argument": "warn" },
  },
);
