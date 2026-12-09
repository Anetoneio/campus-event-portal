import "dotenv/config";
import bcrypt from "bcryptjs";

// Reuse the app's Prisma client (src/lib/db) so test fixtures and service reads
// hit the exact same client instance. Vitest runs test files serially
// (maxThreads: 1), so there is no cross-file state leakage.
import { db } from "../../src/lib/db";

export { db };

export async function resetDb() {
  await db.registration.deleteMany({});
  await db.event.deleteMany({});
  await db.user.deleteMany({});
}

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
