"use client";

import { ReactEmailPanel } from "@/components/email/react-email-panel";
import type { ReactEmailTemplateId } from "@/lib/react-email/meta";

type Props = {
  templateId: ReactEmailTemplateId;
  onTemplateIdChange: (id: ReactEmailTemplateId) => void;
  propsJson: string;
  onPropsJsonChange: (json: string) => void;
  onPreviewRendered: (html: string, text: string) => void;
};

export function ComposeReactEmailTabPanel({
  templateId,
  onTemplateIdChange,
  propsJson,
  onPropsJsonChange,
  onPreviewRendered,
}: Props) {
  return (
    <div className="mt-3 sm:mt-4 md:mt-5">
      <div className="rounded-xl border bg-card p-4 md:p-6">
        <ReactEmailPanel
          templateId={templateId}
          onTemplateIdChange={onTemplateIdChange}
          propsJson={propsJson}
          onPropsJsonChange={onPropsJsonChange}
          onPreviewRendered={onPreviewRendered}
        />
      </div>
    </div>
  );
}
