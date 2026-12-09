import { Prisma } from "../../generated/prisma/client";
import { EventStatus, RegistrationStatus } from "../../generated/prisma/enums";
import { db } from "../../lib/db";
import { AppError, ErrorCode } from "../../lib/errors";

export const registrationService = {
  /**
   * Registers a student for a published, upcoming event.
   * Follows 03-DATA-MODEL.md section 4.
   */
  async register(userId: string, eventId: string) {
    try {
      return await db.$transaction(
        async (tx) => {
          // Lock the Event row so concurrent register() calls for the same event
          // serialize here. Without FOR UPDATE, two simultaneous transactions could
          // both read activeCount < capacity and both insert, overselling the event.
          await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${eventId} FOR UPDATE`;

          const event = await tx.event.findUnique({ where: { id: eventId } });
          if (!event || event.status !== EventStatus.PUBLISHED) {
            throw new AppError(ErrorCode.NOT_FOUND, "Event not found.", 404);
          }

          if (event.startsAt <= new Date()) {
            throw new AppError(
              ErrorCode.EVENT_CLOSED,
              "Registration is closed because this event has already started.",
              422
            );
          }

          const existing = await tx.registration.findUnique({
            where: { userId_eventId: { userId, eventId } },
          });
          if (existing?.status === RegistrationStatus.REGISTERED) {
            throw new AppError(
              ErrorCode.ALREADY_REGISTERED,
              "You are already registered for this event.",
              409
            );
          }

          const activeCount = await tx.registration.count({
            where: { eventId, status: RegistrationStatus.REGISTERED },
          });
          if (activeCount >= event.capacity) {
            throw new AppError(ErrorCode.EVENT_FULL, "This event is full.", 409);
          }

          // Reuse a previously cancelled row so (userId, eventId) uniqueness holds
          // across cancel -> re-register without creating duplicate rows.
          if (existing) {
            return tx.registration.update({
              where: { id: existing.id },
              data: { status: RegistrationStatus.REGISTERED, cancelledAt: null },
            });
          }

          return tx.registration.create({
            data: { userId, eventId, status: RegistrationStatus.REGISTERED },
          });
        },
        { timeout: 15000 }
      );
    } catch (err) {
      // Safety net: map DB unique constraint violation (P2002) to ALREADY_REGISTERED.
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new AppError(
          ErrorCode.ALREADY_REGISTERED,
          "You are already registered for this event.",
          409
        );
      }
      throw err;
    }
  },

  /**
   * Soft-cancels an active registration before the event starts.
   */
  async cancel(userId: string, eventId: string) {
    const registration = await db.registration.findUnique({
      where: { userId_eventId: { userId, eventId } },
      include: { event: { select: { startsAt: true } } },
    });

    if (!registration || registration.status !== RegistrationStatus.REGISTERED) {
      throw new AppError(ErrorCode.NOT_FOUND, "Registration not found.", 404);
    }

    if (registration.event.startsAt <= new Date()) {
      throw new AppError(
        ErrorCode.EVENT_CLOSED,
        "Cannot cancel registration after the event has started.",
        422
      );
    }

    return db.registration.update({
      where: { id: registration.id },
      data: {
        status: RegistrationStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });
  },

  /**
   * Lists a student's active registrations ordered by upcoming event date.
   */
  async listMyRegistrations(userId: string) {
    return db.registration.findMany({
      where: {
        userId,
        status: RegistrationStatus.REGISTERED,
      },
      orderBy: { event: { startsAt: "asc" } },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            category: true,
            venue: true,
            startsAt: true,
            capacity: true,
            status: true,
          },
        },
      },
    });
  },
};
