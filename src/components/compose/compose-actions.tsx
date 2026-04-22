"use client";

import { Loader2Icon, RotateCcwIcon, SendIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  sending: boolean;
  onSend: () => void;
  onReset: () => void;
};

export function ComposeActions({ sending, onSend, onReset }: Props) {
  return (
    <div className="flex flex-wrap gap-2 pt-2">
      <Button type="button" onClick={onSend} disabled={sending}>
        {sending ? <Loader2Icon className="size-4 animate-spin" /> : <SendIcon className="size-4" />}
        Send
      </Button>
      <Button type="button" variant="outline" onClick={onReset} disabled={sending}>
        <RotateCcwIcon className="size-4" />
        Reset
      </Button>
    </div>
  );
}
