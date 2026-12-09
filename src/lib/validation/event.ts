import { z } from "zod";

export const baseEventSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120, "Title is too long"),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000, "Description is too long"),
  venue: z.string().trim().min(2, "Venue must be at least 2 characters").max(120, "Venue is too long"),
  category: z.enum(["TECH", "CULTURAL", "SPORTS", "WORKSHOP", "CAREER"] as const),
  startsAt: z.string().datetime(),
  capacity: z.number().int().min(1).max(5000),
});

export const createEventSchema = baseEventSchema.refine(
  (data) => new Date(data.startsAt) > new Date(),
  { path: ["startsAt"], message: "Start date must be in the future" }
);

export const updateEventSchema = baseEventSchema.partial().refine(
  (data) => data.startsAt === undefined || new Date(data.startsAt) > new Date(),
  { path: ["startsAt"], message: "Start date must be in the future" }
);

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
