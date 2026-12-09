import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "./errors";

export function ok(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  return NextResponse.json({ data }, { status, headers });
}

export function fail(
  code: string,
  message: string,
  status: number,
  fields?: Record<string, string>,
  headers: HeadersInit = {}
): Response {
  return NextResponse.json({ error: { code, message, fields } }, { status, headers });
}

export type RouteHandler = (request: Request) => Promise<Response> | Response;

/**
 * Wraps a route handler so the handler itself stays thin:
 * guard -> Zod validate -> service -> JSON.
 * AppError and ZodError become the standard JSON error shape;
 * anything unexpected is logged server-side and becomes a generic 500.
 */
export function handle(handler: RouteHandler): RouteHandler {
  return async (request: Request): Promise<Response> => {
    try {
      return await handler(request);
    } catch (err) {
      unstable_rethrow(err);
      if (err instanceof AppError) {
        return fail(err.code, err.message, err.status, err.fields);
      }
      if (err instanceof SyntaxError) {
        return fail("VALIDATION_ERROR", "Invalid JSON body.", 400);
      }
      if (err instanceof ZodError) {
        const fields: Record<string, string> = {};
        for (const issue of err.issues) {
          const path = issue.path.length ? issue.path.join(".") : "form";
          fields[path] = issue.message;
        }
        return fail("VALIDATION_ERROR", "Check the form and try again.", 400, fields);
      }
      console.error(err);
      return fail("INTERNAL", "Something went wrong on the server.", 500);
    }
  };
}
