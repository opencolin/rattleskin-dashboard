"use client";

import Link from "@tiptap/extension-link";
import { generateHTML } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useMemo } from "react";
import { extractRichTextOutline } from "@/lib/utils/rich-text-outline";

interface RichTextRendererProps {
  content: string;
}

const HEADING_RE = /<(h[23])([^>]*)>/g;

export function RichTextRenderer({ content }: RichTextRendererProps) {
  const html = useMemo(() => {
    try {
      const json = JSON.parse(content);
      const rawHtml = generateHTML(json, [StarterKit, Link]);
      const outline = extractRichTextOutline(content);
      let idx = 0;
      return rawHtml.replace(
        HEADING_RE,
        (match, tag: string, attrs: string) => {
          const item = outline[idx];
          idx += 1;
          if (!item) {
            return match;
          }
          return `<${tag}${attrs} id="${item.id}">`;
        }
      );
    } catch {
      return null;
    }
  }, [content]);

  if (!html) {
    return null;
  }

  return (
    <div
      className="tiptap-prose text-muted-foreground text-sm"
      // Safe: generateHTML only renders known Tiptap node types — no arbitrary HTML
      // biome-ignore lint/security/noDangerouslySetInnerHtml: controlled Tiptap output
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
