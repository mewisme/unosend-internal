"use client";

import { useUIStore } from "@/stores/ui-store";

export function ComposeDevDiagnostics() {
  const last = useUIStore((s) => s.lastDevDiag);
  if (!last) {
    return (
      <p className="text-muted-foreground text-sm">
        Send an email in development to capture the last request and response here.
      </p>
    );
  }
  return (
    <div className="space-y-3 rounded-xl border bg-muted/20 p-4 font-mono text-xs">
      <p className="text-muted-foreground">
        {last.at} · {last.ms}ms
      </p>
      <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-background p-3 ring-1 ring-border">
        {JSON.stringify(last.request, null, 2)}
      </pre>
      <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-background p-3 ring-1 ring-border">
        {JSON.stringify(last.response, null, 2)}
      </pre>
    </div>
  );
}
