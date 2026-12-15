import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    pool: "threads",
    include: ["src/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/lib/**"],
    testTimeout: 120_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/internal/test/**"],
      reporter: ["text-summary", "text"],
      // MEASURED 99.9 / 98.16 / 100 / 100; THE REST ARE NAMESPACE IIFE
      // ARTIFACTS, HOST CHECKS, CALLS MATCHING NO OVERLOAD AND NUMERICAL
      // SAFEGUARDS AGAINST AN EXACT ZERO
      thresholds: {
        statements: 99.5,
        branches: 98,
        functions: 100,
        lines: 100,
      },
    },
  },
});
