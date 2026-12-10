"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Field, Input, fieldDescribedBy } from "@/components/ui/Field";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const json = await res.json();
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else if (res.status === 400 && json.error?.fields) {
        setFieldErrors(json.error.fields as Record<string, string>);
      } else {
        setServerError(json.error?.message ?? "Sign up failed. Try again.");
      }
    } catch {
      setServerError("Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const passwordHint = "At least 8 characters, with at least one letter and one number.";

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-text">Create account</h1>
          <p className="mt-1.5 text-sm text-muted">
            Sign up as a student to register for campus events.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-5 rounded-control border border-red-200 bg-danger-bg p-3 text-sm text-danger"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <Field id="name" label="Full name" error={fieldErrors.name}>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              required
              hasError={Boolean(fieldErrors.name)}
              aria-describedby={fieldDescribedBy("name", fieldErrors.name)}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>

          <Field id="email" label="Email" error={fieldErrors.email}>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              hasError={Boolean(fieldErrors.email)}
              aria-describedby={fieldDescribedBy("email", fieldErrors.email)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field
            id="password"
            label="Password"
            hint={passwordHint}
            error={fieldErrors.password}
          >
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              hasError={Boolean(fieldErrors.password)}
              aria-describedby={fieldDescribedBy(
                "password",
                fieldErrors.password,
                passwordHint
              )}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>

          <Button type="submit" loading={submitting} className="mt-2 w-full min-h-[44px]">
            {submitting ? "Creating account..." : "Create account"}
          </Button>

          <p className="pt-2 text-center text-sm text-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-sm"
            >
              Sign in
            </Link>
          </p>
        </form>
      </Card>
    </main>
  );
}
