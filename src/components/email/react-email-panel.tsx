"use client";

import { useMemo, useState } from "react";
import { Loader2Icon, SparklesIcon } from "lucide-react";
import {
  isReactEmailTemplateId,
  REACT_EMAIL_TEMPLATES_META,
  type ReactEmailTemplateId,
} from "@/lib/react-email/meta";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

type Props = {
  templateId: ReactEmailTemplateId;
  onTemplateIdChange: (id: ReactEmailTemplateId) => void;
  propsJson: string;
  onPropsJsonChange: (json: string) => void;
  onPreviewRendered: (html: string, text: string) => void;
};

export function ReactEmailPanel({
  templateId,
  onTemplateIdChange,
  propsJson,
  onPropsJsonChange,
  onPreviewRendered,
}: Props) {
  const [loading, setLoading] = useState(false);
  const meta = REACT_EMAIL_TEMPLATES_META[templateId];

  const defaultJson = useMemo(
    () => JSON.stringify(meta.defaultProps, null, 2),
    [meta.defaultProps]
  );

  async function renderPreview() {
    setLoading(true);
    let props: Record<string, unknown>;
    try {
      props = JSON.parse(propsJson) as Record<string, unknown>;
    } catch {
      toast.error("Props must be valid JSON.");
      setLoading(false);
      return;
    }
    const started = performance.now();
    try {
      const res = await fetch("/api/render-react-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, props }),
      });
      const data = (await res.json()) as { ok?: boolean; html?: string; text?: string; error?: string };
      if (!res.ok || !data.ok || !data.html) {
        toast.error(data.error ?? "Render failed");
        return;
      }
      onPreviewRendered(data.html, data.text ?? "");
      toast.success(`Rendered in ${Math.round(performance.now() - started)}ms`);
    } catch {
      toast.error("Network error during render.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <FieldGroup className="gap-4">
      <Field>
        <FieldLabel htmlFor="re-template">Template</FieldLabel>
        <Select
          value={templateId}
          onValueChange={(v) => {
            if (v && isReactEmailTemplateId(v)) onTemplateIdChange(v);
          }}
        >
          <SelectTrigger id="re-template" className="w-full" size="default">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(REACT_EMAIL_TEMPLATES_META) as ReactEmailTemplateId[]).map((id) => (
              <SelectItem key={id} value={id}>
                {REACT_EMAIL_TEMPLATES_META[id].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldDescription>{meta.description}</FieldDescription>
      </Field>
      <Field>
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor="re-props">Template props (JSON)</FieldLabel>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8"
            onClick={() => onPropsJsonChange(defaultJson)}
          >
            Reset defaults
          </Button>
        </div>
        <Textarea
          id="re-props"
          value={propsJson}
          onChange={(e) => onPropsJsonChange(e.target.value)}
          spellCheck={false}
          className="min-h-[200px] font-mono text-xs"
        />
      </Field>
      <Button type="button" variant="secondary" onClick={() => void renderPreview()} disabled={loading}>
        {loading ? <Loader2Icon className="size-4 animate-spin" /> : <SparklesIcon className="size-4" />}
        Render preview
      </Button>
    </FieldGroup>
  );
}
