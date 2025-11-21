import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // Allow `any` in this repository to reduce friction during development.
      "@typescript-eslint/no-explicit-any": "off",
      // Ignore variables that start with an underscore (e.g. `_geist`) as intentionally unused.
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Some files used `module` as an identifier; disable the Next.js rule that forbids it.
      "@next/next/no-assign-module-variable": "off",
    },
  },
];

export default eslintConfig;
