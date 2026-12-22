export interface OutlineItem {
  id: string;
  level: 2 | 3;
  text: string;
}

interface TiptapNode {
  attrs?: { level?: number };
  content?: TiptapNode[];
  text?: string;
  type?: string;
}

const NON_ALNUM_RE = /[^a-z0-9]+/g;
const EDGE_DASH_RE = /^-+|-+$/g;

export function slugifyHeading(text: string): string {
  const base = text
    .toLowerCase()
    .replace(NON_ALNUM_RE, "-")
    .replace(EDGE_DASH_RE, "");
  return base || "section";
}

function collectText(node: TiptapNode): string {
  if (typeof node.text === "string") {
    return node.text;
  }
  if (!Array.isArray(node.content)) {
    return "";
  }
  return node.content.map(collectText).join("");
}

export function extractRichTextOutline(content: string): OutlineItem[] {
  try {
    const doc = JSON.parse(content) as TiptapNode;
    if (!Array.isArray(doc.content)) {
      return [];
    }
    const items: OutlineItem[] = [];
    const seen = new Map<string, number>();

    for (const node of doc.content) {
      if (node.type !== "heading") {
        continue;
      }
      const level = node.attrs?.level;
      if (level !== 2 && level !== 3) {
        continue;
      }
      const text = collectText(node).trim();
      if (!text) {
        continue;
      }
      const base = slugifyHeading(text);
      const count = (seen.get(base) ?? 0) + 1;
      seen.set(base, count);
      const id = count === 1 ? base : `${base}-${count}`;
      items.push({ id, level, text });
    }
    return items;
  } catch {
    return [];
  }
}
