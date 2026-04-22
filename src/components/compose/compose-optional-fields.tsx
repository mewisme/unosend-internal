"use client";

import { ComposeScheduleField } from "@/components/compose/compose-schedule-field";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const OPTIONAL_ITEM = "optional" as const;

export type EmailPriority = "high" | "normal" | "low";

type Props = {
  showOptionalFields: boolean;
  onShowOptionalFieldsChange: (open: boolean) => void;
  cc: string;
  onCcChange: (v: string) => void;
  bcc: string;
  onBccChange: (v: string) => void;
  replyTo: string;
  onReplyToChange: (v: string) => void;
  preheader: string;
  onPreheaderChange: (v: string) => void;
  scheduledDate: Date | undefined;
  onScheduledDateChange: (d: Date | undefined) => void;
  scheduledTime: string;
  onScheduledTimeChange: (v: string) => void;
  scheduleOpen: boolean;
  onScheduleOpenChange: (open: boolean) => void;
  priority: EmailPriority;
  onPriorityChange: (p: EmailPriority) => void;
  trackOpen: boolean;
  onTrackOpenChange: (v: boolean) => void;
  trackClick: boolean;
  onTrackClickChange: (v: boolean) => void;
};

export function ComposeOptionalFields({
  showOptionalFields,
  onShowOptionalFieldsChange,
  cc,
  onCcChange,
  bcc,
  onBccChange,
  replyTo,
  onReplyToChange,
  preheader,
  onPreheaderChange,
  scheduledDate,
  onScheduledDateChange,
  scheduledTime,
  onScheduledTimeChange,
  scheduleOpen,
  onScheduleOpenChange,
  priority,
  onPriorityChange,
  trackOpen,
  onTrackOpenChange,
  trackClick,
  onTrackClickChange,
}: Props) {
  return (
    <Accordion
      value={showOptionalFields ? [OPTIONAL_ITEM] : []}
      onValueChange={(next) => onShowOptionalFieldsChange(next.includes(OPTIONAL_ITEM))}
      className="rounded-lg border border-dashed bg-muted/10 px-2"
    >
      <AccordionItem value={OPTIONAL_ITEM} className="border-0">
        <AccordionTrigger className="px-2 py-3 hover:no-underline">
          <span className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left">
            <span className="text-foreground">Optional fields</span>
            <span className="text-muted-foreground text-xs font-normal">
              Cc, Bcc, reply-to, preheader, schedule, priority, and tracking.
            </span>
          </span>
        </AccordionTrigger>
        <AccordionContent className="px-2 pb-3">
          <div className="space-y-4 border-t border-border/60 pt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="cc">Cc (optional)</FieldLabel>
                <Input id="cc" value={cc} onChange={(e) => onCcChange(e.target.value)} autoComplete="off" />
              </Field>
              <Field>
                <FieldLabel htmlFor="bcc">Bcc (optional)</FieldLabel>
                <Input id="bcc" value={bcc} onChange={(e) => onBccChange(e.target.value)} autoComplete="off" />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="replyTo">Reply-To (optional)</FieldLabel>
              <Input id="replyTo" value={replyTo} onChange={(e) => onReplyToChange(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="preheader">Preview text / preheader (optional)</FieldLabel>
              <Input id="preheader" value={preheader} onChange={(e) => onPreheaderChange(e.target.value)} maxLength={500} />
              <FieldDescription>
                Injected as a hidden snippet at the top of HTML for inbox previews.
              </FieldDescription>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <ComposeScheduleField
                scheduledDate={scheduledDate}
                onScheduledDateChange={onScheduledDateChange}
                scheduledTime={scheduledTime}
                onScheduledTimeChange={onScheduledTimeChange}
                scheduleOpen={scheduleOpen}
                onScheduleOpenChange={onScheduleOpenChange}
              />
              <Field>
                <FieldLabel htmlFor="priority">Priority</FieldLabel>
                <Select
                  value={priority}
                  onValueChange={(v) => {
                    if (v === "high" || v === "normal" || v === "low") onPriorityChange(v);
                  }}
                >
                  <SelectTrigger id="priority" className="w-full" size="default">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">high</SelectItem>
                    <SelectItem value="normal">normal</SelectItem>
                    <SelectItem value="low">low</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="flex flex-wrap gap-6 rounded-lg border bg-muted/20 px-4 py-3">
              <div className="flex items-center gap-2">
                <Switch id="to-open" checked={trackOpen} onCheckedChange={onTrackOpenChange} />
                <FieldLabel htmlFor="to-open" className="font-normal">
                  Open tracking
                </FieldLabel>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="to-click" checked={trackClick} onCheckedChange={onTrackClickChange} />
                <FieldLabel htmlFor="to-click" className="font-normal">
                  Click tracking
                </FieldLabel>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
