"use client";

import { KeyRoundIcon, LogOutIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/components/session/session-gate";
import { toast } from "sonner";

export function SessionStatus() {
  const { status, maskedKey, forget, openKeyDialog } = useSession();

  if (status === "checking") {
    return (
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        <span className="inline-block size-2 animate-pulse rounded-full bg-muted-foreground" />
        Session…
      </div>
    );
  }

  if (status === "locked") {
    return (
      <Badge variant="secondary" className="font-normal">
        Locked — add API key
      </Badge>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Badge variant="outline" className="max-w-[min(100%,280px)] truncate font-mono text-xs font-normal">
        {maskedKey ?? "Session"}
      </Badge>
      <Button type="button" variant="outline" size="sm" onClick={() => openKeyDialog()}>
        <KeyRoundIcon className="size-4" />
        Change key
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          void forget().then(() => toast.success("Session cleared"));
        }}
      >
        <LogOutIcon className="size-4" />
        Forget key
      </Button>
    </div>
  );
}
