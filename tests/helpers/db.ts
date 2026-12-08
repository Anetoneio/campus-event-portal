import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Tests run against TEST_DATABASE_URL only; DATABASE_URL stays untouched.
// Mirror the adapter pattern used by src/lib/db.ts and prisma/seed.ts.
const adapter = new PrismaPg({
  connectionString: process.env.TEST_DATABASE_URL!,
  connectionTimeoutMillis: 5000,
  max: 5,
});

export const testDb = new PrismaClient({ adapter });

export async function resetDb() {
  await testDb.registration.deleteMany({});
  await testDb.event.deleteMany({});
  await testDb.user.deleteMany({});
}

export async function createUser(data: {
  name?: string;
  email?: string;
  password?: string;
  role?: "STUDENT" | "ORGANISER";
} = {}) {
  const email = (data.email ?? `user-${Date.now()}@example.test`).toLowerCase();
  const passwordHash = await bcrypt.hash(data.password ?? "Password1", 10);
  return testDb.user.create({
    data: {
      name: data.name ?? "Test User",
      email,
      passwordHash,
      role: data.role ?? "STUDENT",
    },
  });
}
