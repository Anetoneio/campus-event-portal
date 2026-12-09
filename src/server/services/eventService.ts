import { Prisma } from "../../generated/prisma/client";
import { EventStatus, RegistrationStatus } from "../../generated/prisma/enums";
import type { Category } from "../../generated/prisma/enums";
import { db } from "../../lib/db";
import { AppError } from "../../lib/errors";

const PAGE_SIZE = 12;

export type PublicEvent = {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  startsAt: Date;
  capacity: number;
  seatsLeft: number;
};

export const eventService = {
  /** BR-1: only PUBLISHED events starting in the future.
   *  BR-2: seatsLeft = capacity - active REGISTERED registrations, always computed (never stored).
   *  No N+1: registrations are counted in the same query via a filtered relation include. */
  async listPublicEvents(input: {
    q: string;
    category?: string;
    page: number;
  }) {
    const where: Prisma.EventWhereInput = {
      status: EventStatus.PUBLISHED,
      startsAt: { gte: new Date() },
      ...(input.category && { category: input.category as Category }),
      ...(input.q
        ? {
            OR: [
              { title: { contains: input.q, mode: "insensitive" } },
              { description: { contains: input.q, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [events, total] = await db.$transaction([
      db.event.findMany({
        where,
        orderBy: { startsAt: "asc" },
        take: PAGE_SIZE,
        skip: (input.page - 1) * PAGE_SIZE,
        include: {
          registrations: {
            where: { status: RegistrationStatus.REGISTERED },
            select: { id: true },
          },
        },
      }),
      db.event.count({ where }),
    ]);

    return {
      events: events.map(({ registrations, ...rest }) => ({
        ...rest,
        seatsLeft: rest.capacity - registrations.length,
      })),
      total,
    };
  },

  /** Get a single event with seatsLeft and optional myRegistration. Drafts (BR-7) are 404 unless the viewer is the owner. */
  async getEventById(id: string, viewerUserId?: string) {
    const event = await db.event.findUnique({
      where: { id },
      include: {
        registrations: {
          where: { status: RegistrationStatus.REGISTERED },
          select: { id: true, userId: true, status: true, createdAt: true },
        },
      },
    });
    if (!event) {
      throw new AppError("NOT_FOUND", "Event not found.", 404);
    }
    if (event.status === EventStatus.DRAFT && event.createdById !== viewerUserId) {
      throw new AppError("NOT_FOUND", "Event not found.", 404);
    }
    const { registrations, ...rest } = event;
    const ownReg = viewerUserId
      ? registrations.find((r) => r.userId === viewerUserId) ?? null
      : null;
    const myRegistration = ownReg
      ? { id: ownReg.id, status: ownReg.status, createdAt: ownReg.createdAt }
      : null;
    return {
      ...rest,
      seatsLeft: rest.capacity - registrations.length,
      myRegistration,
    };
  },
};
