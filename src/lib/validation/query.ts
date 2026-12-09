import { z } from "zod";
import { Category } from "../../generated/prisma/enums";

/** Directory query params. Page component safeParse's + falls back to defaults;
 *  API route parse()'s -> 400 VALIDATION_ERROR on invalid input. */
export const querySchema = z.object({
  q: z.string().trim().max(100, "Search must be at most 100 characters").default(""),
  // Zod 4: z.enum instead of z.nativeEnum for the Prisma Category enum.
  category: z.enum(Object.values(Category) as [string, ...string[]]).optional(),
  page: z.coerce.number().int().min(1, "Page must be at least 1").default(1),
});

export type QueryInput = z.infer<typeof querySchema>;
