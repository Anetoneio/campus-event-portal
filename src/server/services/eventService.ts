import { Prisma } from "../../generated/prisma/client";
import { EventStatus, RegistrationStatus } from "../../generated/prisma/enums";
import type { Category } from "../../generated/prisma/enums";
import { db } from "../../lib/db";
import { AppError, ErrorCode } from "../../lib/errors";
import type { CreateEventInput, UpdateEventInput } from "../../lib/validation/event";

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

  /** Fetch an event owned by the organiser (404 if missing, 403 if not owner). */
  async getOrganiserEvent(id: string, organiserId: string) {
    const event = await db.event.findUnique({ where: { id } });
    if (!event) {
      throw new AppError(ErrorCode.NOT_FOUND, "Event not found.", 404);
    }
    if (event.createdById !== organiserId) {
      throw new AppError(ErrorCode.FORBIDDEN, "You are not allowed to access this event.", 403);
    }
    return event;
  },

  /** List all events (draft + published) created by an organiser with active counts. */
  async listOrganiserEvents(organiserId: string) {
    const events = await db.event.findMany({
      where: { createdById: organiserId },
      orderBy: { startsAt: "asc" },
      include: {
        _count: {
          select: {
            registrations: { where: { status: RegistrationStatus.REGISTERED } },
          },
        },
      },
    });
    return events.map(({ _count, ...event }) => ({
      ...event,
      registeredCount: _count.registrations,
      seatsLeft: event.capacity - _count.registrations,
    }));
  },

  /** Create a new event as DRAFT owned by the organiser (BR-7). */
  async createEvent(input: CreateEventInput, organiserId: string) {
    return db.event.create({
      data: {
        title: input.title,
        description: input.description,
        category: input.category as Category,
        venue: input.venue,
        startsAt: new Date(input.startsAt),
        capacity: input.capacity,
        status: EventStatus.DRAFT,
        createdById: organiserId,
      },
    });
  },

  /**
   * Update an organiser's event inside a transaction with FOR UPDATE row lock
   * so capacity reductions serialize against concurrent register() calls (BR-8).
   */
  async updateEvent(id: string, input: UpdateEventInput, organiserId: string) {
    return db.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${id} FOR UPDATE`;

        const event = await tx.event.findUnique({ where: { id } });
        if (!event) {
          throw new AppError(ErrorCode.NOT_FOUND, "Event not found.", 404);
        }
        if (event.createdById !== organiserId) {
          throw new AppError(ErrorCode.FORBIDDEN, "You are not allowed to edit this event.", 403);
        }
        if (event.startsAt <= new Date()) {
          throw new AppError(
            ErrorCode.EVENT_CLOSED,
            "Cannot edit an event that has already started.",
            422
          );
        }

        if (input.capacity !== undefined) {
          const activeCount = await tx.registration.count({
            where: { eventId: id, status: RegistrationStatus.REGISTERED },
          });
          if (input.capacity < activeCount) {
            throw new AppError(
              ErrorCode.CAPACITY_BELOW_REGISTRATIONS,
              "Capacity cannot be lower than current active registrations.",
              409
            );
          }
        }

        return tx.event.update({
          where: { id },
          data: {
            title: input.title,
            description: input.description,
            category: input.category as Category | undefined,
            venue: input.venue,
            startsAt: input.startsAt !== undefined ? new Date(input.startsAt) : undefined,
            capacity: input.capacity,
          },
        });
      },
      { timeout: 15000 }
    );
  },

  /** Publish a DRAFT event (idempotent if already PUBLISHED). */
  async publishEvent(id: string, organiserId: string) {
    const event = await this.getOrganiserEvent(id, organiserId);
    if (event.status === EventStatus.PUBLISHED) {
      return event;
    }
    if (event.startsAt <= new Date()) {
      throw new AppError(
        ErrorCode.VALIDATION_ERROR,
        "Start date must be in the future.",
        400,
        { startsAt: "Start date must be in the future" }
      );
    }
    await db.event.updateMany({
      where: { id, status: EventStatus.DRAFT },
      data: { status: EventStatus.PUBLISHED },
    });
    return db.event.findUniqueOrThrow({ where: { id } });
  },

  /** List active (REGISTERED) attendees for an organiser's event without exposing passwordHash. */
  async listEventRegistrations(id: string, organiserId: string) {
    await this.getOrganiserEvent(id, organiserId);
    const rows = await db.registration.findMany({
      where: { eventId: id, status: RegistrationStatus.REGISTERED },
      orderBy: { createdAt: "asc" },
      select: {
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
    });
    return rows.map((row) => ({
      name: row.user.name,
      email: row.user.email,
      registeredAt: row.createdAt,
    }));
  },
};
