"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Props = {
  scheduledDate: Date | undefined;
  onScheduledDateChange: (d: Date | undefined) => void;
  scheduledTime: string;
  onScheduledTimeChange: (v: string) => void;
  scheduleOpen: boolean;
  onScheduleOpenChange: (open: boolean) => void;
};

export function ComposeScheduleField({
  scheduledDate,
  onScheduledDateChange,
  scheduledTime,
  onScheduledTimeChange,
  scheduleOpen,
  onScheduleOpenChange,
}: Props) {
  return (
    <Field>
      <FieldLabel htmlFor="scheduled">Scheduled send (optional)</FieldLabel>
      <Popover open={scheduleOpen} onOpenChange={onScheduleOpenChange}>
        <PopoverTrigger
          id="scheduled"
          render={
            <Button
              type="button"
              variant="outline"
              data-empty={!scheduledDate}
              className={cn(
                "h-8 w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
              )}
            />
          }
        >
          <CalendarIcon className="mr-2 size-4 shrink-0 opacity-70" />
          {scheduledDate ? (
            <>
              {format(scheduledDate, "PPP")}
              <span className="text-muted-foreground">
                {" · "}
                {scheduledTime.trim() || "09:00"}
              </span>
            </>
          ) : (
            <span>Pick a date & time</span>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={scheduledDate}
            onSelect={(d) => {
              onScheduledDateChange(d);
              if (d && !scheduledTime.trim()) onScheduledTimeChange("09:00");
            }}
          />
          <div className="flex items-center gap-2 border-t px-3 py-2">
            <span className="text-muted-foreground text-sm whitespace-nowrap">Time</span>
            <Input
              type="time"
              value={scheduledTime}
              onChange={(e) => onScheduledTimeChange(e.target.value)}
              className="h-8 max-w-[9rem]"
            />
          </div>
          <div className="flex justify-end border-t px-2 py-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8"
              onClick={() => {
                onScheduledDateChange(undefined);
                onScheduledTimeChange("09:00");
                onScheduleOpenChange(false);
              }}
            >
              Clear
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <FieldDescription>Sent to UnoSend as ISO 8601 UTC.</FieldDescription>
    </Field>
  );
}
