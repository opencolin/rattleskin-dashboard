import type React from "react";
import { cn } from "@/lib/utils";

export function LogoIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      className={cn("rattle-mark size-5 text-primary", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M12 2L19 7L12 12L5 7L12 2Z" />
      <path d="M12 8L19 13L12 18L5 13L12 8Z" />
      <path d="M12 14L17 18L12 22L7 18L12 14Z" />
    </svg>
  );
}

export function Logo({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "rattle-brand inline-flex items-center gap-2 font-medium font-mono text-foreground text-sm tracking-tight",
        className
      )}
      {...props}
    >
      <LogoIcon className="size-5 shrink-0" />
      <span>
        rattleskin<span className="text-muted-foreground"> / rattle.skin</span>
      </span>
    </span>
  );
}
