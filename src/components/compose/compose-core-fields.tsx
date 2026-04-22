"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Props = {
  from: string;
  onFromChange: (v: string) => void;
  to: string;
  onToChange: (v: string) => void;
  subject: string;
  onSubjectChange: (v: string) => void;
};

export function ComposeCoreFields({ from, onFromChange, to, onToChange, subject, onSubjectChange }: Props) {
  return (
    <>
      <Field>
        <FieldLabel htmlFor="from">From</FieldLabel>
        <Input
          id="from"
          value={from}
          onChange={(e) => onFromChange(e.target.value)}
          placeholder='you@verified-domain.com or "Name" <you@domain.com>'
          autoComplete="off"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="to">To</FieldLabel>
        <Input
          id="to"
          value={to}
          onChange={(e) => onToChange(e.target.value)}
          placeholder="comma or semicolon separated"
          autoComplete="off"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="subject">Subject</FieldLabel>
        <Input id="subject" value={subject} onChange={(e) => onSubjectChange(e.target.value)} />
      </Field>
    </>
  );
}
