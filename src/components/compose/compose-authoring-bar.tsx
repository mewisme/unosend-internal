"use client";

import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import type { ContentMode } from "@/stores/ui-store";

type Props = {
  contentMode: ContentMode;
  onContentMode: (mode: ContentMode) => void;
};

export function ComposeAuthoringBar({ contentMode, onContentMode }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
      <FieldLabel className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
        Authoring
      </FieldLabel>
      <div className="flex rounded-lg border bg-muted/40 p-1">
        <Button
          type="button"
          size="sm"
          variant={contentMode === "raw" ? "secondary" : "ghost"}
          className="h-8"
          onClick={() => onContentMode("raw")}
        >
          Raw HTML
        </Button>
        <Button
          type="button"
          size="sm"
          variant={contentMode === "react-email" ? "secondary" : "ghost"}
          className="h-8"
          onClick={() => onContentMode("react-email")}
        >
          React Email
        </Button>
      </div>
    </div>
  );
}
