import "dotenv/config";

// Tests must never touch the dev/prod database.
if (process.env.TEST_DATABASE_URL === process.env.DATABASE_URL) {
  console.error(
    "Refusing to run tests: TEST_DATABASE_URL must not equal DATABASE_URL"
  );
  process.exit(1);
}

// Point the app's Prisma client (used by services) at the test database so the
// test suite is hermetic and cannot pollute the dev database.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
