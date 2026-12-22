"use client";

import { List } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { OutlineItem } from "@/lib/utils/rich-text-outline";

interface EventOutlineProps {
  items: OutlineItem[];
  title?: string;
}

export function EventOutline({
  items,
  title = "Meeting Outline",
}: EventOutlineProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) {
      return;
    }
    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: 0 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <List className="size-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <nav aria-label="Meeting outline">
          <ul className="space-y-1 border-border border-l pl-3 text-sm">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    className={cn(
                      "block rounded py-1 leading-snug transition-colors hover:text-foreground",
                      item.level === 3 ? "pl-3 text-xs" : "font-medium",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                    href={`#${item.id}`}
                    onClick={() => setActiveId(item.id)}
                  >
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </CardContent>
    </Card>
  );
}
