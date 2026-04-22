"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef } from "react";
import { BracesIcon, CopyIcon, Loader2Icon } from "lucide-react";
import { useTheme } from "next-themes";
import type { editor as MonacoEditorNS } from "monaco-editor";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const MonacoEditor = dynamic(
  async () => (await import("@monaco-editor/react")).Editor,
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] items-center justify-center gap-2 rounded-lg border bg-muted/30 text-muted-foreground text-sm">
        <Loader2Icon className="size-5 animate-spin" />
        Loading editor…
      </div>
    ),
  }
);

type Props = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

export function HtmlEditor({ value, onChange, className }: Props) {
  const { resolvedTheme } = useTheme();
  const editorRef = useRef<MonacoEditorNS.IStandaloneCodeEditor | null>(null);

  const format = useCallback(async () => {
    const ed = editorRef.current;
    if (!ed) {
      toast.error("Editor still loading.");
      return;
    }
    await ed.getAction("editor.action.formatDocument")?.run();
    toast.success("Formatted");
  }, []);

  const copyHtml = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("HTML copied");
    } catch {
      toast.error("Could not copy");
    }
  }, [value]);

  const monacoTheme = resolvedTheme === "dark" ? "vs-dark" : "vs";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => void format()}>
          <BracesIcon className="size-4" />
          Prettify
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => void copyHtml()}>
          <CopyIcon className="size-4" />
          Copy HTML
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border ring-1 ring-border">
        <MonacoEditor
          height={420}
          defaultLanguage="html"
          theme={monacoTheme}
          value={value}
          onChange={(v) => onChange(v ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            wordWrap: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            formatOnPaste: true,
            autoClosingBrackets: "always",
            folding: true,
            bracketPairColorization: { enabled: true },
          }}
          onMount={(ed) => {
            editorRef.current = ed;
          }}
        />
      </div>
    </div>
  );
}
