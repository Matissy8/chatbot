"use client";

import { useState } from "react";
import { Bookmark, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";

interface SaveNoteButtonProps {
  content: string;
  subject?: string;
  chatId?: string | null;
}

export function SaveNoteButton({ content, subject = "Mūzikas teorija", chatId = null }: SaveNoteButtonProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (saving || saved || !content.trim()) return;
    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, subject, chatId }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: unknown };
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Neizdevās saglabāt piezīmi.");
      }
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Neizdevās saglabāt piezīmi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => void handleSave()}
        disabled={saving || saved}
        aria-label={tr("Saglabāt atbildi piezīmēs")}
        className={cn(
          "inline-flex min-h-9 items-center gap-1 rounded-lg px-2 py-1 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          saved ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        {saving ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : saved ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{tr(saved ? "Piezīmēs ✓" : "Saglabāt piezīmēs")}</span>
      </button>
      {error && (
        <span role="alert" className="text-[11px] text-destructive">
          {tr(error)}
        </span>
      )}
    </span>
  );
}

export default SaveNoteButton;
