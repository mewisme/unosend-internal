"use client";

import { HtmlEditor } from "@/components/email/html-editor";
import { Field, FieldLabel } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type RawBodyTab = "html" | "plaintext";

type Props = {
  rawBodyTab: RawBodyTab;
  onRawBodyTabChange: (tab: RawBodyTab) => void;
  html: string;
  onHtmlChange: (v: string) => void;
  text: string;
  onTextChange: (v: string) => void;
};

export function ComposeRawBodyTabs({
  rawBodyTab,
  onRawBodyTabChange,
  html,
  onHtmlChange,
  text,
  onTextChange,
}: Props) {
  return (
    <Tabs value={rawBodyTab} onValueChange={(v) => onRawBodyTabChange(v as RawBodyTab)} className="gap-0">
      <TabsList
        variant="line"
        className="h-auto min-h-9 w-full flex-wrap justify-start gap-0 rounded-none border-b border-border bg-transparent p-0"
      >
        <TabsTrigger value="html">HTML body</TabsTrigger>
        <TabsTrigger value="plaintext">Plain text</TabsTrigger>
      </TabsList>
      <TabsContent value="html" className="mt-4 min-h-0">
        <Field>
          <FieldLabel>HTML body</FieldLabel>
          <HtmlEditor value={html} onChange={onHtmlChange} />
        </Field>
      </TabsContent>
      <TabsContent value="plaintext" className="mt-4 min-h-0">
        <Field>
          <FieldLabel htmlFor="plaintext">Plain text (optional)</FieldLabel>
          <Textarea
            id="plaintext"
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            className="min-h-[200px] font-mono text-xs"
            placeholder="Falls back for clients without HTML…"
          />
        </Field>
      </TabsContent>
    </Tabs>
  );
}
