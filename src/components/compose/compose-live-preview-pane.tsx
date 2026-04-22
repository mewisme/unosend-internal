"use client";

import { EmailPreview } from "@/components/email/email-preview";

type Props = {
  previewHtml: string;
};

export function ComposeLivePreviewPane({ previewHtml }: Props) {
  return (
    <div className="flex h-full flex-col gap-2 border-t bg-muted/10 p-4 md:border-t-0 md:border-l md:p-6">
      <h3 className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">Live preview</h3>
      <EmailPreview
        html={previewHtml || '<p class="p-4 text-muted-foreground">Nothing to preview yet.</p>'}
        className="border-0"
        inboxRealityNote
      />
    </div>
  );
}
