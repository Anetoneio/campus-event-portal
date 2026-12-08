import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
  connectionTimeoutMillis: 5000,
  max: 10,
});

const db = new PrismaClient({ adapter });

const NOW = new Date();
const days = (n: number) => new Date(NOW.getTime() + n * 24 * 60 * 60 * 1000);

async function main() {
  // Hash all passwords BEFORE opening the transaction.
  const organiserHash = await bcrypt.hash("Organiser@123", 10);
  const studentHash = await bcrypt.hash("Student@123", 10);

  await db.$transaction(
    async (tx) => {
      // Clear in FK-safe order, then recreate demo data (re-run safe).
      await tx.registration.deleteMany({});
      await tx.event.deleteMany({});
      await tx.user.deleteMany({});

      // Demo accounts (emails match README demo accounts table).
      const organiser = await tx.user.create({
        data: {
          name: "Demo Organiser",
          email: "organiser@demo.test",
          passwordHash: organiserHash,
          role: "ORGANISER",
        },
      });
      const student1 = await tx.user.create({
        data: {
          name: "Student One",
          email: "student1@demo.test",
          passwordHash: studentHash,
          role: "STUDENT",
        },
      });
      const student2 = await tx.user.create({
        data: {
          name: "Student Two",
          email: "student2@demo.test",
          passwordHash: studentHash,
          role: "STUDENT",
        },
      });
      const student3 = await tx.user.create({
        data: {
          name: "Student Three",
          email: "student3@demo.test",
          passwordHash: studentHash,
          role: "STUDENT",
        },
      });

      // 9 events per docs/01-SPEC.md section 8.
      await tx.event.create({
        data: {
          title: "Intro to Web Dev Workshop",
          description: "Learn HTML, CSS, and JavaScript fundamentals.",
          category: "WORKSHOP",
          venue: "Building A, Room 101",
          startsAt: days(7),
          capacity: 40,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });
      await tx.event.create({
        data: {
          title: "AI/ML Study Jam",
          description: "Hands-on machine learning with TensorFlow and PyTorch.",
          category: "TECH",
          venue: "Building B, Lab 2",
          startsAt: days(8),
          capacity: 30,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });
      await tx.event.create({
        data: {
          title: "Cultural Night 2026",
          description: "Music, dance, and food from around campus.",
          category: "CULTURAL",
          venue: "Auditorium",
          startsAt: days(10),
          capacity: 200,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });
      await tx.event.create({
        data: {
          title: "Inter-Hostel Football Cup",
          description: "Football tournament between hostels.",
          category: "SPORTS",
          venue: "Ground 1",
          startsAt: days(12),
          capacity: 22,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });
      await tx.event.create({
        data: {
          title: "Resume and Internship Clinic",
          description: "Get your resume reviewed by industry mentors.",
          category: "CAREER",
          venue: "Career Centre",
          startsAt: days(14),
          capacity: 25,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });
      const e6 = await tx.event.create({
        data: {
          title: "Hack Night (FULL DEMO)",
          description: "3-hour hackathon. Already full via seeded registrations.",
          category: "TECH",
          venue: "Lab 3",
          startsAt: days(16),
          capacity: 3,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });
      const e7 = await tx.event.create({
        data: {
          title: "Almost Full Demo",
          description: "Only one seat left.",
          category: "TECH",
          venue: "Lab 4",
          startsAt: days(18),
          capacity: 2,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });
      await tx.event.create({
        data: {
          title: "Secret Planning Meeting",
          description: "Organiser-only draft event.",
          category: "CAREER",
          venue: "Boardroom",
          startsAt: days(20),
          capacity: 10,
          status: "DRAFT",
          createdById: organiser.id,
        },
      });
      await tx.event.create({
        data: {
          title: "Past Seminar",
          description: "Already happened, hidden by BR-1.",
          category: "TECH",
          venue: "Hall A",
          startsAt: days(-7),
          capacity: 50,
          status: "PUBLISHED",
          createdById: organiser.id,
        },
      });

      // Seeded registrations for full and almost-full events.
      // Hack Night (capacity 3): 3 registrations -> full.
      await tx.registration.create({
        data: { userId: student1.id, eventId: e6.id, status: "REGISTERED" },
      });
      await tx.registration.create({
        data: { userId: student2.id, eventId: e6.id, status: "REGISTERED" },
      });
      await tx.registration.create({
        data: { userId: student3.id, eventId: e6.id, status: "REGISTERED" },
      });

      // Almost Full Demo (capacity 2): 1 registration.
      await tx.registration.create({
        data: { userId: student1.id, eventId: e7.id, status: "REGISTERED" },
      });
    },
    { timeout: 20000 },
  );

  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});