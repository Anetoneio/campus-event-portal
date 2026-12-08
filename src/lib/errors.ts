export class AppError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(code: string, message: string, status = 500, fields?: Record<string, string>) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

export const ErrorCode = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHENTICATED: "UNAUTHENTICATED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  ALREADY_REGISTERED: "ALREADY_REGISTERED",
  EVENT_FULL: "EVENT_FULL",
  EMAIL_TAKEN: "EMAIL_TAKEN",
  CAPACITY_BELOW_REGISTRATIONS: "CAPACITY_BELOW_REGISTRATIONS",
  EVENT_CLOSED: "EVENT_CLOSED",
  INTERNAL: "INTERNAL",
} as const;
