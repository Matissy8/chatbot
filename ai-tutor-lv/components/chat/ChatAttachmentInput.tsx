"use client";

import React, { useEffect, useRef, useState } from "react";
import { translate } from "@/lib/i18n";
import { useAppSession } from "@/components/providers/app-provider";
import {
  Paperclip,
  X,
  FileText,
  Music,
  AlertCircle,
  Loader2,
  UploadCloud,
} from "lucide-react";

const MAX_BYTES = 10 * 1024 * 1024;
const MIN_IMAGE_BYTES = 12 * 1024;
const ALLOWED_EXTENSIONS = /\.(png|jpe?g|webp|pdf|musicxml|xml)$/i;

export interface UploadedAnalysisResult {
  attachmentId: string | null;
  signedUrl: string | null;
  fileName: string;
  mimeType: string;
  xpAwarded: number;
  analysis: {
    imageQualityOk: boolean;
    qualityNoteLv: string;
    detectedKeyLv: string;
    detectedTimeSignature: string;
    score: number;
    summaryLv: string;
    detectedIssues: Array<{
      measureNumber: number;
      voice: string;
      category: string;
      severity: string;
      explanationLv: string;
      howToFixLv: string;
    }>;
  };
}

interface ChatAttachmentInputProps {
  chatId?: string | null;
  activePeriodId?: string | null;
  isGuest?: boolean;
  onAnalysisComplete: (
    result: UploadedAnalysisResult,
    promptUsed: string
  ) => void;
}

export function ChatAttachmentInput({
  chatId,
  activePeriodId,
  isGuest = false,
  onAnalysisComplete,
}: ChatAttachmentInputProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language,text);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notePrompt, setNotePrompt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Object URLs are released whenever the preview changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const validateAndSetFile = (file: File) => {
    setError(null);
    if (isGuest) {
      setError("Failu un nošu attēlu analīzei nepieciešams reģistrēts konts.");
      return;
    }

    if (!ALLOWED_EXTENSIONS.test(file.name)) {
      setError(
        "Atbalstītie formāti: PNG, JPEG, WebP, PDF vai MusicXML (.musicxml / .xml)."
      );
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("Fails ir pārāk liels (maksimums 10 MB).");
      return;
    }

    if (file.type.startsWith("image/") && file.size < MIN_IMAGE_BYTES) {
      setError(
        "Attēls ir pārāk mazas izšķirtspējas — notis nebūs salasāmas. Nofotografē tuvāk."
      );
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isAnalyzing || isGuest) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("language", language);
      const effectivePrompt =
        notePrompt.trim() ||
        tr("Pārbaudi harmoniju, kadences, ritmu un balssvedību šajā failā.");
      formData.append("prompt", effectivePrompt);
      if (chatId) formData.append("chatId", chatId);
      if (activePeriodId) formData.append("periodId", activePeriodId);

      const res = await fetch("/api/chat/analyze-file", {
        method: "POST",
        body: formData,
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || "Neizdevās izanalizēt failu.");
      }

      onAnalysisComplete(payload as UploadedAnalysisResult, effectivePrompt);
      setNotePrompt("");
      clearFile();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Radās kļūda faila analīzē."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) validateAndSetFile(file);
      }}
      className={`rounded-2xl border p-3 transition ${
        isDragging ? "border-primary bg-primary/10" : "border-border bg-card"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,.pdf,.musicxml,.xml"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) validateAndSetFile(f);
        }}
      />

      {!selectedFile ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={isGuest}
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition hover:bg-muted/60 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            <Paperclip className="h-4 w-4 text-primary" />
            <span>{tr("Pievienot nošu attēlu, PDF vai MusicXML failu")}</span>
          </button>

          <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
            <UploadCloud className="h-4 w-4" />
            <span>{tr("Vari arī ievilkt failu šeit (līdz 10 MB)")}</span>
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-2.5">
            <div className="flex min-w-0 items-center gap-3">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt={selectedFile.name}
                  className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                  {/xml/i.test(selectedFile.name) ? (
                    <Music className="h-6 w-6" />
                  ) : (
                    <FileText className="h-6 w-6" />
                  )}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(0)} KB • {tr("Neaugšupielādē personas datus")}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={clearFile}
              disabled={isAnalyzing}
              aria-label={tr("Noņemt failu")}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={notePrompt}
              onChange={(e) => setNotePrompt(e.target.value)}
              disabled={isAnalyzing}
              maxLength={1000}
              placeholder={tr("Ko pārbaudīt? (piem., vai nav paralēlu kvintu un vai D7 pareizi atrisināts)")}
              className="min-h-[44px] flex-1 rounded-xl border border-border bg-background px-3.5 py-2 text-base text-foreground focus:border-primary focus:outline-none md:text-sm"
            />
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || isGuest}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-95 disabled:opacity-50"
            >
              {isAnalyzing && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{tr(isAnalyzing ? "Analizē..." : "Pārbaudīt un analizēt")}</span>
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-2 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-500"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{tr(error)}</span>
        </div>
      )}
    </div>
  );
}

export default ChatAttachmentInput;
