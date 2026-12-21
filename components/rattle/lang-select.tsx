"use client";

import { Languages } from "lucide-react";
import { RATTLE_LANGS, type RattleLang } from "@/hooks/use-rattle-translate";

export function LangSelect({
  lang,
  onChange,
}: {
  lang: RattleLang;
  onChange: (next: RattleLang) => void;
}) {
  return (
    <label className="inline-flex items-center gap-1.5 rounded-md border border-input bg-card px-2 py-1 text-muted-foreground text-xs">
      <Languages className="size-3.5 text-primary" />
      <select
        aria-label="Translate language"
        className="bg-transparent font-mono text-foreground text-xs outline-none"
        onChange={(e) => onChange(e.target.value as RattleLang)}
        value={lang}
      >
        {RATTLE_LANGS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
