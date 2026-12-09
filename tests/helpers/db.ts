import "dotenv/config";
import bcrypt from "bcryptjs";

// Reuse the app's Prisma client (src/lib/db) so test fixtures and service reads
// hit the exact same client instance. Vitest runs test files serially
// (maxThreads: 1), so there is no cross-file state leakage.
import { db } from "../../src/lib/db";

// Guard: resetDb must not run if TEST_DATABASE_URL is not set or equals
// the real production DATABASE_URL (which setup.ts overrides). This prevents
// accidental data loss on the dev/prod database.
// The check is performed inside the function body at call time.
export async function resetDb() {
  // TEST_DATABASE_URL must be set; the existing guard in tests/setup.ts
  // already ensures it differs from the real production DATABASE_URL
  // (exits if they are equal). We only check here that it's set.
  if (!process.env.TEST_DATABASE_URL) {
    throw new Error(
      "resetDb called without TEST_DATABASE_URL set. " +
      "Set TEST_DATABASE_URL to a local Postgres URL distinct from DATABASE_URL."
    );
  }
  // Single TRUNCATE statement via $executeRaw for speed.
  // Order matters: truncate registration first (has FK to User/Event),
  // then event, then user. CASCADE handles the rest.
  await db.$executeRaw`TRUNCATE "Registration", "Event", "User" CASCADE`;
}

export { db };

export async function createUser(data: {
  name?: string;
  email?: string;
  password?: string;
  role?: "STUDENT" | "ORGANISER";
} = {}) {
  const email = (data.email ?? `user-${Date.now()}@example.test`).toLowerCase();
  const passwordHash = await bcrypt.hash(data.password ?? "Password1", 10);
  return db.user.create({
    data: {
      name: data.name ?? "Test User",
      email,
      passwordHash,
      role: data.role ?? "STUDENT",
    },
  });
}

/** Fixture helper for directory tests. Mirrors seed.ts style (plain enum strings). */
export async function createEvent(data: {
  title?: string;
  description?: string;
  category?: "TECH" | "CULTURAL" | "SPORTS" | "WORKSHOP" | "CAREER";
  venue?: string;
  startsAt?: Date;
  capacity?: number;
  status?: "DRAFT" | "PUBLISHED";
  createdById?: string;
} = {}) {
  const organiserId =
    data.createdById ?? (await createUser({ role: "ORGANISER" })).id;
  const NOW = new Date();
  return db.event.create({
    data: {
      title: data.title ?? "Sample Event",
      description: data.description ?? "A sample event description.",
      category: data.category ?? "TECH",
      venue: data.venue ?? "Hall A",
      startsAt:
        data.startsAt ?? new Date(NOW.getTime() + 7 * 24 * 60 * 60 * 1000),
      capacity: data.capacity ?? 10,
      status: data.status ?? "PUBLISHED",
      createdById: organiserId,
    },
  });
}