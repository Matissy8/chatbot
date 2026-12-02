"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Bookmark, Check, Copy, Loader2, Pin, Search, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";
import { MUSIC_SUBJECTS } from "@/lib/music-subjects";

interface SavedNoteItem {
  id: string;
  subject: string;
  title: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
}

interface LoadedNotes {
  key: string;
  notes: SavedNoteItem[];
  error: string | null;
}

const SEARCH_DEBOUNCE_MS = 250;

async function readError(response: Response, fallback: string): Promise<string> {
  const payload = (await response.json().catch(() => ({}))) as { error?: unknown };
  return typeof payload.error === "string" ? payload.error : fallback;
}

export default function NotesPage() {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [loaded, setLoaded] = useState<LoadedNotes | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchQuery(searchInput.trim()), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const requestKey = `${subjectFilter}|${searchQuery}|${reloadCount}`;

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (subjectFilter !== "all") params.set("subject", subjectFilter);
    if (searchQuery.length >= 2) params.set("q", searchQuery);

    async function load() {
      try {
        const response = await fetch(`/api/notes?${params.toString()}`, { signal: controller.signal });
        if (!response.ok) throw new Error(await readError(response, "Neizdevās ielādēt piezīmes."));
        const payload = (await response.json()) as { notes?: SavedNoteItem[] };
        setLoaded({ key: requestKey, notes: payload.notes ?? [], error: null });
      } catch (cause) {
        if (controller.signal.aborted) return;
        setLoaded({
          key: requestKey,
          notes: [],
          error: cause instanceof Error ? cause.message : "Neizdevās ielādēt piezīmes.",
        });
      }
    }
    void load();

    return () => controller.abort();
  }, [subjectFilter, searchQuery, requestKey]);

  const loading = loaded?.key !== requestKey;
  const notes = loaded?.notes ?? [];
  const loadError = loaded?.key === requestKey ? loaded.error : null;

  function patchLocal(update: (current: SavedNoteItem[]) => SavedNoteItem[]) {
    setLoaded((current) => (current ? { ...current, notes: update(current.notes) } : current));
  }

  // Optimistic update; on failure the list is reloaded so it shows the real state.
  async function mutate(request: () => Promise<Response>, optimistic: (current: SavedNoteItem[]) => SavedNoteItem[]) {
    setActionError(null);
    patchLocal(optimistic);
    try {
      const response = await request();
      if (!response.ok) throw new Error(await readError(response, "Neizdevās atjaunināt piezīmi."));
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Neizdevās atjaunināt piezīmi.");
      setReloadCount((count) => count + 1);
    }
  }

  function togglePin(note: SavedNoteItem) {
    const isPinned = !note.is_pinned;
    void mutate(
      () =>
        fetch("/api/notes", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: note.id, isPinned }),
        }),
      (current) =>
        current
          .map((item) => (item.id === note.id ? { ...item, is_pinned: isPinned } : item))
          .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned))
    );
  }

  function deleteNote(id: string) {
    void mutate(
      () => fetch(`/api/notes?id=${encodeURIComponent(id)}`, { method: "DELETE" }),
      (current) => current.filter((item) => item.id !== id)
    );
  }

  async function copyNote(note: SavedNoteItem) {
    try {
      await navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
      setCopiedId(note.id);
      window.setTimeout(() => setCopiedId((current) => (current === note.id ? null : current)), 1800);
    } catch {
      setActionError(tr("Neizdevās nokopēt piezīmi."));
    }
  }

  const error = actionError ?? loadError;
  const iconButton =
    "inline-flex h-11 w-11 items-center justify-center rounded-xl transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="space-y-1">
        <div className="flex items-center gap-2">
          <Bookmark className="h-6 w-6 text-primary" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-foreground">{tr("Saglabātās piezīmes")}</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          {tr("Tavs personīgais mūzikas teorijas un solfedžo konspekts no Maestro atbildēm.")}
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={tr("Meklēt piezīmēs...")}
            aria-label={tr("Meklēt piezīmēs...")}
            className="min-h-[44px] w-full rounded-xl border border-border bg-card pl-9 pr-3 text-base text-foreground focus:border-primary focus:outline-none md:text-sm"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(event) => setSubjectFilter(event.target.value)}
          aria-label={tr("Mācību priekšmets")}
          className="min-h-[44px] rounded-xl border border-border bg-card px-3 text-base text-foreground md:text-sm"
        >
          <option value="all">{tr("Visi priekšmeti")}</option>
          {MUSIC_SUBJECTS.map((subject) => (
            <option key={subject.id} value={subject.name}>
              {tr(subject.name)}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-500">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{tr(error)}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground" role="status" aria-label={tr("Ielādē…")}>
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
      ) : notes.length === 0 && !loadError ? (
        <div className="space-y-2 rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-sm font-medium text-foreground">{tr("Piezīmju saraksts pagaidām ir tukšs.")}</p>
          <p className="text-xs text-muted-foreground">
            {tr("Čatā zem jebkuras Maestro atbildes spied “Saglabāt piezīmēs”, lai šeit izveidotu konspektu.")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <article key={note.id} className="space-y-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {tr(note.subject)}
                    </span>
                    <time dateTime={note.created_at} className="text-[11px] text-muted-foreground">
                      {new Date(note.created_at).toLocaleDateString(language === "lv" ? "lv-LV" : language === "ru" ? "ru-RU" : "en-GB")}
                    </time>
                  </div>
                  <h2 className="break-words text-base font-semibold text-foreground">{note.title}</h2>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => togglePin(note)}
                    aria-pressed={note.is_pinned}
                    aria-label={tr(note.is_pinned ? "Atspraust" : "Piespraust")}
                    className={cn(iconButton, note.is_pinned ? "text-amber-500" : "text-muted-foreground")}
                  >
                    <Pin className={cn("h-4 w-4", note.is_pinned && "fill-current")} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyNote(note)}
                    aria-label={tr("Kopēt piezīmi")}
                    className={cn(iconButton, "text-muted-foreground hover:text-foreground")}
                  >
                    {copiedId === note.id ? (
                      <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNote(note.id)}
                    aria-label={tr("Dzēst piezīmi")}
                    className={cn(iconButton, "text-muted-foreground hover:bg-red-500/10 hover:text-red-500")}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{note.content}</div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
