import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // V8 COVERAGE CRASHES CONCURRENT WORKER THREADS ON NODE 24 FOR WINDOWS
    pool: "forks",
    include: ["src/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/lib/**"],
    testTimeout: 120_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/internal/test/**"],
      reporter: ["text-summary", "text"],
      // MEASURED 100 / 98.48 / 100 / 100; THE MISSING BRANCHES ARE NAMESPACE
      // IIFE ARTIFACTS AND THE HOST CHECKS OF _Get_root AND is_node
      thresholds: {
        statements: 100,
        branches: 98.4,
        functions: 100,
        lines: 100,
      },
    },
  },
});
