import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts"],
    testTimeout: 30000,
    hookTimeout: 30000,
    // Disable file parallelism so each test file runs exclusively against
    // the shared TEST_DATABASE_URL. This prevents resetDb() in one file
    // from wiping another file's in-flight fixtures.
    fileParallelism: false,
  },
});
