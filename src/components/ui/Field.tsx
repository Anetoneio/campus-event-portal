import { type InputHTMLAttributes, type ReactNode } from "react";

export function inputClassName(hasError = false, extra = ""): string {
  return [
    "w-full min-h-[42px] rounded-control border bg-surface px-3.5 py-2 text-sm text-text placeholder:text-muted transition-colors",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
    hasError ? "border-danger focus-visible:ring-danger" : "border-border",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  hasError?: boolean;
};

export function Input({ hasError = false, className = "", ...props }: InputProps) {
  return <input className={inputClassName(hasError, className)} aria-invalid={hasError || undefined} {...props} />;
}

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

/**
 * Wraps a form control with a visible label, optional hint, and accessible error message.
 * Pass `aria-describedby` on the child control using `fieldDescribedBy(id, error, hint)`.
 */
export function fieldDescribedBy(
  id: string,
  error?: string,
  hint?: string
): string | undefined {
  const ids: string[] = [];
  if (hint) ids.push(`${id}-hint`);
  if (error) ids.push(`${id}-error`);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export function Field({ id, label, error, hint, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-text">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
