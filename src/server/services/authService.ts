import bcrypt from "bcryptjs";
import { db } from "../../lib/db";
import { AppError } from "../../lib/errors";
import { signToken } from "../../lib/auth/session";
import { loginSchema, registerSchema } from "../../lib/validation/auth";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ORGANISER";
};

export const authService = {
  /** Always creates a STUDENT (self sign-up); passwords are hashed, emails stored lowercase. */
  async register(input: unknown) {
    const { name, email, password } = registerSchema.parse(input);

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError("EMAIL_TAKEN", "An account with this email already exists.", 409, {
        email: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.user.create({
      data: { name, email, passwordHash, role: "STUDENT" },
    });
    return { user };
  },

  async login(input: unknown) {
    const { email, password } = loginSchema.parse(input);

    const user = await db.user.findUnique({ where: { email } });
    const passwordHash = user?.passwordHash ?? "";
    const valid = user ? await bcrypt.compare(password, passwordHash) : false;

    // Same message whether the email is unknown or the password is wrong.
    if (!user || !valid) {
      throw new AppError("UNAUTHENTICATED", "Invalid email or password.", 401);
    }
    return { user };
  },

  async findUserById(id: string) {
    return db.user.findUnique({ where: { id } });
  },

  async signTokenFor(user: Pick<AuthUser, "id" | "role">) {
    return signToken({ sub: user.id, role: user.role });
  },
};
