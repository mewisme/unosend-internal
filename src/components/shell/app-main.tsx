"use client";

import { ComposeForm } from "@/components/compose";
import { ModeToggle } from "./mode-toggle";
import { SessionStatus } from "@/components/session/session-status";
import { useSession } from "@/components/session/session-gate";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function AppMain() {
  const { status } = useSession();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div>
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Internal</p>
            <h1 className="text-lg font-semibold tracking-tight md:text-xl">UnoSend Mailer</h1>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 md:gap-3">
            <ModeToggle />
            <SessionStatus />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 md:px-8 md:py-10">
        {status === "checking" ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-[480px] w-full rounded-xl" />
          </div>
        ) : (
          <div
            className={cn(
              "min-h-0 flex-1 transition-opacity",
              status === "locked" && "pointer-events-none select-none opacity-25"
            )}
            aria-hidden={status === "locked"}
          >
            <ComposeForm />
          </div>
        )}
      </main>
    </div>
  );
}
