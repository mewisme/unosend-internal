"use client";

import { useLayoutEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const FALLBACK_LIGHT = {
  background: "oklch(1 0 0)",
  foreground: "oklch(0.145 0 0)",
  border: "oklch(0.922 0 0)",
} as const;

const FALLBACK_DARK = {
  background: "oklch(0.145 0 0)",
  foreground: "oklch(0.985 0 0)",
  border: "oklch(1 0 0 / 10%)",
} as const;

type Chrome = { background: string; foreground: string; border: string };

function buildPreviewSrcDoc(html: string, c: Chrome, colorScheme: "light" | "dark"): string {
  const inner = html.trim() || '<p style="opacity:0.65;margin:0">Nothing to preview yet.</p>';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="color-scheme" content="${colorScheme}"><style>
    html, body { margin: 0; }
    body {
      box-sizing: border-box;
      min-height: 100%;
      padding: 12px 16px;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      line-height: 1.5;
      background: ${c.background};
      color: ${c.foreground};
    }
  </style></head><body>${inner}</body></html>`;
}

type Props = {
  html: string;
  className?: string;
  /** Shown under the iframe; explains that many clients still use a white canvas. */
  inboxRealityNote?: boolean;
};

/** Sandboxed iframe: no scripts. Inner document uses app theme tokens from the host page. */
export function EmailPreview({ html, className, inboxRealityNote = false }: Props) {
  const { resolvedTheme } = useTheme();
  const colorScheme: "light" | "dark" = resolvedTheme === "dark" ? "dark" : "light";
  const [chrome, setChrome] = useState<Chrome>(() =>
    colorScheme === "dark" ? { ...FALLBACK_DARK } : { ...FALLBACK_LIGHT }
  );

  useLayoutEffect(() => {
    queueMicrotask(() => {
      const root = document.documentElement;
      const cs = getComputedStyle(root);
      const background = cs.getPropertyValue("--background").trim();
      const foreground = cs.getPropertyValue("--foreground").trim();
      const border = cs.getPropertyValue("--border").trim();
      if (background && foreground) {
        setChrome({
          background,
          foreground,
          border: border || (colorScheme === "dark" ? FALLBACK_DARK.border : FALLBACK_LIGHT.border),
        });
      } else {
        setChrome(colorScheme === "dark" ? { ...FALLBACK_DARK } : { ...FALLBACK_LIGHT });
      }
    });
  }, [colorScheme]);

  const srcDoc = useMemo(() => buildPreviewSrcDoc(html, chrome, colorScheme), [html, chrome, colorScheme]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1.5">
      <iframe
        title="Email HTML preview"
        sandbox=""
        srcDoc={srcDoc}
        className={cn(
          "h-[min(70vh,640px)] w-full min-h-0 flex-1 rounded-lg border border-border bg-transparent shadow-none",
          className
        )}
        style={{ borderColor: chrome.border }}
      />
      {inboxRealityNote ? (
        <p className="text-muted-foreground text-[11px] leading-snug">
          Preview follows this app&apos;s theme. Most inbox clients still render HTML on a white or very light
          background.
        </p>
      ) : null}
    </div>
  );
}
