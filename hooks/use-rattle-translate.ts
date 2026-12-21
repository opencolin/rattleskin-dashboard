"use client";

import { useEffect, useMemo, useState } from "react";

export type RattleLang = "en" | "zh" | "ko" | "pt" | "ru";

export const RATTLE_LANGS: Array<{ code: RattleLang; label: string }> = [
  { code: "en", label: "EN" },
  { code: "zh", label: "中文" },
  { code: "ko", label: "한국어" },
  { code: "pt", label: "PT" },
  { code: "ru", label: "RU" },
];

const NON_ASCII = /[^\x20-\x7E\r\n\t]/;
const STORAGE_KEY = "rattleskin-lang";

export function useRattleLang() {
  const [lang, setLangState] = useState<RattleLang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        STORAGE_KEY
      ) as RattleLang | null;
      if (saved && RATTLE_LANGS.some((l) => l.code === saved)) {
        setLangState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function setLang(next: RattleLang) {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }

  return { lang, setLang };
}

async function translateChunk(
  chunk: string[],
  lang: RattleLang
): Promise<[string, string][]> {
  try {
    const res = await fetch("/api/rattle/translate", {
      body: JSON.stringify({ target: lang, texts: chunk }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });
    if (!res.ok) {
      return [];
    }
    const data = (await res.json()) as { translations?: string[] };
    const out = data.translations ?? [];
    return chunk
      .map((src, idx): [string, string] => [`${lang}:${src}`, out[idx] ?? src])
      .filter(([, tr]) => Boolean(tr));
  } catch {
    return [];
  }
}

export function useRattleTranslate(
  texts: Array<string | null | undefined>,
  lang: RattleLang
) {
  const [map, setMap] = useState<Record<string, string>>({});

  const needed = useMemo(() => {
    const uniq = new Set<string>();
    for (const raw of texts) {
      const t = raw?.trim();
      if (t && (lang !== "en" || NON_ASCII.test(t))) {
        uniq.add(t);
      }
    }
    return Array.from(uniq);
  }, [texts, lang]);

  useEffect(() => {
    if (needed.length === 0) {
      return;
    }
    let cancelled = false;
    const chunks: string[][] = [];
    for (let i = 0; i < needed.length; i += 30) {
      chunks.push(needed.slice(i, i + 30));
    }

    Promise.all(chunks.map((c) => translateChunk(c, lang))).then((results) => {
      if (cancelled) {
        return;
      }
      const entries = results.flat();
      if (entries.length > 0) {
        setMap((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [needed, lang]);

  return function translate(raw: string | null | undefined): string {
    const t = raw?.trim();
    if (!t) {
      return "";
    }
    return map[`${lang}:${t}`] ?? t;
  };
}
