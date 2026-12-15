import type { ITtscLintConfig } from "@ttsc/lint";

/**
 * Rules for the unit suites alone, which `lint.config.ts` extends.
 *
 * The package source keeps `any` only in constraints of its published
 * declarations, which the compatibility contract freezes, so
 * `no-explicit-any` binds the suites only.
 */
export default {
  files: ["src/**/*.test.ts", "src/internal/test/**"],
  rules: {
    "typescript/no-explicit-any": "error",
  },
} satisfies ITtscLintConfig;
