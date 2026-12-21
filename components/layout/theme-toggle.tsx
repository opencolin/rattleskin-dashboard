"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  return (
    <Button
      aria-label="Shed theme (Obsidian Scale / Shed Parchment)"
      className="font-mono text-xs"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      size="sm"
      title="Shed theme: Obsidian Scale / Shed Parchment"
      variant="ghost"
    >
      <span aria-hidden="true" className="mr-1 text-primary">
        ◈
      </span>
      Shed
    </Button>
  );
}
