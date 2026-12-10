import { type ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
};

export default function Card({ children, className = "", hover = false }: CardProps) {
  return (
    <div
      className={[
        "rounded-card border border-border bg-surface shadow-card",
        hover
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
