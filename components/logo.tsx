import type React from "react";
import { cn } from "@/lib/utils";

export function LogoIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      className={cn("size-6", className)}
      fill="none"
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M14 2L25 14L14 26L3 14L14 2Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M14 7L20 14L14 21L8 14L14 7Z"
        fill="var(--primary)"
        fillOpacity="0.22"
        stroke="var(--primary)"
        strokeWidth="1.2"
      />
      <circle cx="14" cy="14" fill="var(--primary)" r="2" />
    </svg>
  );
}

export function Logo({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 font-medium font-mono text-foreground text-sm tracking-tight",
        className
      )}
      {...props}
    >
      <LogoIcon className="size-5 shrink-0" />
      <span>
        rattleskin <span className="text-muted-foreground">/ events</span>
      </span>
    </span>
  );
}
