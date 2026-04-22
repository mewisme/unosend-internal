"use client";

import { ReactEmailPanel } from "@/components/email/react-email-panel";
import { ComposeActions } from "@/components/compose/compose-actions";
import { ComposeAuthoringBar } from "@/components/compose/compose-authoring-bar";
import { ComposeCoreFields } from "@/components/compose/compose-core-fields";
import { ComposeLivePreviewPane } from "@/components/compose/compose-live-preview-pane";
import { ComposeOptionalFields, type EmailPriority } from "@/components/compose/compose-optional-fields";
import { ComposeRawBodyTabs } from "@/components/compose/compose-raw-body-tabs";
import { FieldGroup } from "@/components/ui/field";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import type { ReactEmailTemplateId } from "@/lib/react-email/meta";
import type { ContentMode } from "@/stores/ui-store";

type RawBodyTab = "html" | "plaintext";

type Props = {
  contentMode: ContentMode;
  onContentMode: (m: ContentMode) => void;
  from: string;
  onFromChange: (v: string) => void;
  to: string;
  onToChange: (v: string) => void;
  subject: string;
  onSubjectChange: (v: string) => void;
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
  rawBodyTab: RawBodyTab;
  onRawBodyTabChange: (t: RawBodyTab) => void;
  html: string;
  onHtmlChange: (v: string) => void;
  text: string;
  onTextChange: (v: string) => void;
  reTemplateId: ReactEmailTemplateId;
  onTemplateIdChange: (id: ReactEmailTemplateId) => void;
  rePropsJson: string;
  onPropsJsonChange: (json: string) => void;
  onReactPreviewRendered: (html: string, text: string) => void;
  previewHtml: string;
  sending: boolean;
  onSend: () => void;
  onReset: () => void;
};

export function ComposeComposeTabPanel(props: Props) {
  const {
    contentMode,
    onContentMode,
    from,
    onFromChange,
    to,
    onToChange,
    subject,
    onSubjectChange,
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
    rawBodyTab,
    onRawBodyTabChange,
    html,
    onHtmlChange,
    text,
    onTextChange,
    reTemplateId,
    onTemplateIdChange,
    rePropsJson,
    onPropsJsonChange,
    onReactPreviewRendered,
    previewHtml,
    sending,
    onSend,
    onReset,
  } = props;

  return (
    <div className="mt-3 sm:mt-4 md:mt-5">
      <ResizablePanelGroup
        orientation="horizontal"
        className="min-h-[560px] overflow-hidden rounded-xl border p-1 sm:p-1.5 md:p-2"
      >
        <ResizablePanel id="compose-panel" defaultSize="58%" minSize="300px">
          <div className="h-full space-y-5 overflow-auto p-4 md:p-6">
            <ComposeAuthoringBar contentMode={contentMode} onContentMode={onContentMode} />
            <FieldGroup className="gap-4">
              <ComposeCoreFields
                from={from}
                onFromChange={onFromChange}
                to={to}
                onToChange={onToChange}
                subject={subject}
                onSubjectChange={onSubjectChange}
              />
              <ComposeOptionalFields
                showOptionalFields={showOptionalFields}
                onShowOptionalFieldsChange={onShowOptionalFieldsChange}
                cc={cc}
                onCcChange={onCcChange}
                bcc={bcc}
                onBccChange={onBccChange}
                replyTo={replyTo}
                onReplyToChange={onReplyToChange}
                preheader={preheader}
                onPreheaderChange={onPreheaderChange}
                scheduledDate={scheduledDate}
                onScheduledDateChange={onScheduledDateChange}
                scheduledTime={scheduledTime}
                onScheduledTimeChange={onScheduledTimeChange}
                scheduleOpen={scheduleOpen}
                onScheduleOpenChange={onScheduleOpenChange}
                priority={priority}
                onPriorityChange={onPriorityChange}
                trackOpen={trackOpen}
                onTrackOpenChange={onTrackOpenChange}
                trackClick={trackClick}
                onTrackClickChange={onTrackClickChange}
              />
            </FieldGroup>

            {contentMode === "raw" ? (
              <ComposeRawBodyTabs
                rawBodyTab={rawBodyTab}
                onRawBodyTabChange={onRawBodyTabChange}
                html={html}
                onHtmlChange={onHtmlChange}
                text={text}
                onTextChange={onTextChange}
              />
            ) : (
              <ReactEmailPanel
                templateId={reTemplateId}
                onTemplateIdChange={onTemplateIdChange}
                propsJson={rePropsJson}
                onPropsJsonChange={onPropsJsonChange}
                onPreviewRendered={onReactPreviewRendered}
              />
            )}

            <ComposeActions sending={sending} onSend={onSend} onReset={onReset} />
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel id="preview-panel" defaultSize="42%" minSize="260px">
          <ComposeLivePreviewPane previewHtml={previewHtml} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
