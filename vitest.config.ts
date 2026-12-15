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
      thresholds: {
        statements: 0,
        branches: 0,
      },
    },
  },
});
