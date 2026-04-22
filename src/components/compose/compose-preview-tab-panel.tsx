"use client";

import { EmailPreview } from "@/components/email/email-preview";

type Props = {
  previewHtml: string;
};

export function ComposePreviewTabPanel({ previewHtml }: Props) {
  return (
    <div className="mt-3 sm:mt-4 md:mt-5">
      <div className="rounded-xl border bg-card p-4">
        <EmailPreview
          html={
            previewHtml ||
            '<p class="p-6 text-muted-foreground">Compose HTML or render a React Email template.</p>'
          }
          inboxRealityNote
        />
      </div>
    </div>
  );
}
