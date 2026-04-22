"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/session/session-gate";
import { ComposeComposeTabPanel } from "@/components/compose/compose-compose-tab-panel";
import { ComposeDevDiagnostics } from "@/components/compose/compose-dev-diagnostics";
import { ComposePreviewTabPanel } from "@/components/compose/compose-preview-tab-panel";
import { ComposeReactEmailTabPanel } from "@/components/compose/compose-react-email-tab-panel";
import type { EmailPriority } from "@/components/compose/compose-optional-fields";
import { COMPOSE_DEFAULT_HTML } from "@/components/compose/compose-constants";
import { buildComposePreviewHtml, scheduledLocalToIso } from "@/components/compose/compose-utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { validateRecipientList } from "@/lib/validation/email";
import {
  REACT_EMAIL_TEMPLATES_META,
  type ReactEmailTemplateId,
} from "@/lib/react-email/meta";
import { useUIStore, type MainTab } from "@/stores/ui-store";

export function ComposeForm() {
  const { refresh } = useSession();
  const mainTab = useUIStore((s) => s.mainTab);
  const setMainTab = useUIStore((s) => s.setMainTab);
  const contentMode = useUIStore((s) => s.contentMode);
  const setContentMode = useUIStore((s) => s.setContentMode);
  const setDevDiag = useUIStore((s) => s.setDevDiag);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [subject, setSubject] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [preheader, setPreheader] = useState("");
  const [html, setHtml] = useState(COMPOSE_DEFAULT_HTML);
  const [text, setText] = useState("");
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>();
  const [scheduledTime, setScheduledTime] = useState("09:00");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [priority, setPriority] = useState<EmailPriority>("normal");
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackClick, setTrackClick] = useState(false);

  const [reTemplateId, setReTemplateId] = useState<ReactEmailTemplateId>("simple-notice");
  const [rePropsJson, setRePropsJson] = useState(
    () => JSON.stringify(REACT_EMAIL_TEMPLATES_META["simple-notice"].defaultProps, null, 2)
  );
  const [rePreviewHtml, setRePreviewHtml] = useState("");
  const [rePreviewText, setRePreviewText] = useState("");

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [showOptionalFields, setShowOptionalFields] = useState(false);
  const [rawBodyTab, setRawBodyTab] = useState<"html" | "plaintext">("html");

  const rawPreviewHtml = useMemo(() => buildComposePreviewHtml(html, preheader), [html, preheader]);

  const previewHtml = contentMode === "raw" ? rawPreviewHtml : rePreviewHtml;

  function handleReactTemplateChange(id: ReactEmailTemplateId) {
    setReTemplateId(id);
    setRePropsJson(JSON.stringify(REACT_EMAIL_TEMPLATES_META[id].defaultProps, null, 2));
  }

  function resetForm() {
    setFrom("");
    setTo("");
    setCc("");
    setBcc("");
    setSubject("");
    setReplyTo("");
    setPreheader("");
    setHtml(COMPOSE_DEFAULT_HTML);
    setText("");
    setScheduledDate(undefined);
    setScheduledTime("09:00");
    setPriority("normal");
    setTrackOpen(false);
    setTrackClick(false);
    handleReactTemplateChange("simple-notice");
    setRePreviewHtml("");
    setRePreviewText("");
    setFieldError(null);
    setShowOptionalFields(false);
    setRawBodyTab("html");
    toast.message("Form reset");
  }

  async function send() {
    setFieldError(null);

    const toCheck = validateRecipientList(to, "To");
    if (!toCheck.ok) {
      setFieldError(toCheck.error);
      return;
    }
    if (toCheck.emails.length === 0) {
      setFieldError("Add at least one To recipient.");
      return;
    }

    const ccCheck = validateRecipientList(cc, "Cc");
    if (!ccCheck.ok) {
      setFieldError(ccCheck.error);
      return;
    }
    const bccCheck = validateRecipientList(bcc, "Bcc");
    if (!bccCheck.ok) {
      setFieldError(bccCheck.error);
      return;
    }

    if (!from.trim()) {
      setFieldError("From is required.");
      return;
    }
    if (!subject.trim()) {
      setFieldError("Subject is required.");
      return;
    }

    if (replyTo.trim()) {
      const rt = validateRecipientList(replyTo, "Reply-To");
      if (!rt.ok) {
        setFieldError(rt.error);
        return;
      }
      if (rt.emails.length !== 1) {
        setFieldError("Reply-To must be a single email address.");
        return;
      }
    }

    let scheduledIso: string | undefined;
    if (scheduledDate) {
      const iso = scheduledLocalToIso(scheduledDate, scheduledTime);
      if (!iso) {
        setFieldError("Scheduled time is not valid; use a 24-hour time like 09:00.");
        return;
      }
      scheduledIso = iso;
    }

    let reactEmail: { templateId: string; props: Record<string, unknown> } | undefined;
    if (contentMode === "react-email") {
      try {
        reactEmail = {
          templateId: reTemplateId,
          props: JSON.parse(rePropsJson) as Record<string, unknown>,
        };
      } catch {
        setFieldError("React Email props must be valid JSON.");
        return;
      }
    } else {
      if (!html.trim() && !text.trim()) {
        setFieldError("Add HTML and/or plain text.");
        return;
      }
    }

    const payload = {
      from: from.trim(),
      to: toCheck.emails,
      cc: ccCheck.emails.length ? ccCheck.emails : undefined,
      bcc: bccCheck.emails.length ? bccCheck.emails : undefined,
      subject: subject.trim(),
      replyTo: replyTo.trim() || undefined,
      preheader: preheader.trim() || undefined,
      html: contentMode === "raw" ? html : undefined,
      text: contentMode === "raw" ? (text.trim() || undefined) : rePreviewText || undefined,
      scheduledAt: scheduledIso,
      priority,
      tracking:
        trackOpen || trackClick
          ? { open: trackOpen || undefined, click: trackClick || undefined }
          : undefined,
      contentMode,
      reactEmail,
    };

    setSending(true);
    const started = performance.now();
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        data?: { id?: string; status?: string };
        error?: string;
        code?: string;
      };

      if (process.env.NODE_ENV === "development") {
        setDevDiag({
          at: new Date().toISOString(),
          request: payload,
          response: data,
          ms: Math.round(performance.now() - started),
        });
      }

      if (data.code === "SESSION_INVALID" || data.code === "SESSION_MISSING") {
        toast.error(data.error ?? "Session expired");
        await refresh();
        return;
      }

      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Send failed");
        return;
      }

      toast.success(`Queued${data.data?.id ? ` · ${data.data.id}` : ""}`);
    } catch {
      toast.error("Network error while sending.");
    } finally {
      setSending(false);
    }
  }

  const devTabVisible = process.env.NODE_ENV === "development";

  return (
    <Card className="border-none bg-transparent shadow-none">
      <CardHeader className="px-4 pt-0 pb-1 sm:px-6 md:px-8">
        <CardTitle className="text-xl">Compose</CardTitle>
        <CardDescription>
          All sends go through this app&apos;s server; your UnoSend key stays in an HttpOnly session.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-4 sm:px-6 md:px-8">
        {fieldError ? (
          <FieldError className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
            {fieldError}
          </FieldError>
        ) : null}

        <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as MainTab)} className="gap-3 sm:gap-4">
          <TabsList
            variant="line"
            className="h-auto min-h-10 w-full flex-wrap justify-start gap-0 rounded-none border-b border-border bg-transparent p-0"
          >
            <TabsTrigger value="compose">Compose</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="react-email">React Email</TabsTrigger>
            {devTabVisible ? <TabsTrigger value="dev">Diagnostics</TabsTrigger> : null}
          </TabsList>

          <TabsContent value="compose" className="min-h-0">
            <ComposeComposeTabPanel
              contentMode={contentMode}
              onContentMode={setContentMode}
              from={from}
              onFromChange={setFrom}
              to={to}
              onToChange={setTo}
              subject={subject}
              onSubjectChange={setSubject}
              showOptionalFields={showOptionalFields}
              onShowOptionalFieldsChange={setShowOptionalFields}
              cc={cc}
              onCcChange={setCc}
              bcc={bcc}
              onBccChange={setBcc}
              replyTo={replyTo}
              onReplyToChange={setReplyTo}
              preheader={preheader}
              onPreheaderChange={setPreheader}
              scheduledDate={scheduledDate}
              onScheduledDateChange={setScheduledDate}
              scheduledTime={scheduledTime}
              onScheduledTimeChange={setScheduledTime}
              scheduleOpen={scheduleOpen}
              onScheduleOpenChange={setScheduleOpen}
              priority={priority}
              onPriorityChange={setPriority}
              trackOpen={trackOpen}
              onTrackOpenChange={setTrackOpen}
              trackClick={trackClick}
              onTrackClickChange={setTrackClick}
              rawBodyTab={rawBodyTab}
              onRawBodyTabChange={setRawBodyTab}
              html={html}
              onHtmlChange={setHtml}
              text={text}
              onTextChange={setText}
              reTemplateId={reTemplateId}
              onTemplateIdChange={handleReactTemplateChange}
              rePropsJson={rePropsJson}
              onPropsJsonChange={setRePropsJson}
              onReactPreviewRendered={(h, t) => {
                setRePreviewHtml(h);
                setRePreviewText(t);
              }}
              previewHtml={previewHtml}
              sending={sending}
              onSend={() => void send()}
              onReset={resetForm}
            />
          </TabsContent>

          <TabsContent value="preview">
            <ComposePreviewTabPanel previewHtml={previewHtml} />
          </TabsContent>

          <TabsContent value="react-email">
            <ComposeReactEmailTabPanel
              templateId={reTemplateId}
              onTemplateIdChange={handleReactTemplateChange}
              propsJson={rePropsJson}
              onPropsJsonChange={setRePropsJson}
              onPreviewRendered={(h, t) => {
                setRePreviewHtml(h);
                setRePreviewText(t);
              }}
            />
          </TabsContent>

          {devTabVisible ? (
            <TabsContent value="dev">
              <div className="mt-3 sm:mt-4 md:mt-5">
                <ComposeDevDiagnostics />
              </div>
            </TabsContent>
          ) : null}
        </Tabs>
      </CardContent>
    </Card>
  );
}
