import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import { reactRefresh } from "eslint-plugin-react-refresh";
import storybook from "eslint-plugin-storybook";
import tailwind from "eslint-plugin-tailwindcss";

export default tseslint.config(
  {
    ignores: ["dist", "storybook-static", "src-tauri"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  ...storybook.configs["flat/recommended"],
  tailwind.configs.recommended,
  {
    files: ["**/*.{js,ts,tsx}"],
    plugins: {
      "react-refresh": reactRefresh.plugin,
    },
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    settings: {
      tailwindcss: {
        cssConfigPath: "./src/index.css",
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      // Theme replaces Tailwind's default fontSize scale, so these utilities
      // are project-specific rather than unknown classes.
      "tailwindcss/no-custom-classname": "off",
      // Existing effects intentionally sync React state; keep lint focused on
      // upgrade/regression issues rather than rewriting those flows.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/immutability": "off",
    },
  },
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
);
