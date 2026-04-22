"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { toast } from "sonner";

type Props = {
  open: boolean;
  blocking: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
};

export function ApiKeyDialog({ open, blocking, onOpenChange, onSuccess }: Props) {
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    const trimmed = key.trim();
    if (!trimmed.startsWith("un_") || trimmed.length < 16) {
      setError("Enter a full UnoSend API key (starts with un_).");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: trimmed }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; maskedKey?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Could not save API key.");
        return;
      }
      setKey("");
      toast.success("UnoSend session saved");
      onSuccess();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => onOpenChange(nextOpen)}
      modal
      disablePointerDismissal={blocking}
    >
      <DialogContent className="sm:max-w-md" showCloseButton={!blocking}>
        <DialogHeader>
          <DialogTitle>UnoSend API key</DialogTitle>
          <DialogDescription>
            Your key is stored in an encrypted, HttpOnly cookie on this server. It is never exposed
            to browser JavaScript after you submit.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup className="gap-4">
          <Field data-invalid={error ? true : undefined}>
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1 space-y-2">
                <FieldLabel htmlFor="unosend-api-key">API key</FieldLabel>
                <Input
                  id="unosend-api-key"
                  name="unosend-api-key"
                  type={show ? "text" : "password"}
                  autoComplete="off"
                  spellCheck={false}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="un_…"
                  disabled={loading}
                  aria-invalid={Boolean(error)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void submit();
                  }}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide API key" : "Show API key"}
              >
                {show ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
              </Button>
            </div>
            {error ? <FieldError>{error}</FieldError> : null}
          </Field>
        </FieldGroup>
        <DialogFooter className="gap-2 sm:gap-0">
          {!blocking ? (
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
          ) : null}
          <Button type="button" onClick={() => void submit()} disabled={loading}>
            {loading ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Checking…
              </>
            ) : (
              "Save and continue"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
