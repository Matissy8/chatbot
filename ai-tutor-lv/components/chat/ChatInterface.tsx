"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Camera,
  ChevronDown,
  FileText,
  GraduationCap,
  Layers,
  Lightbulb,
  Map,
  Mic,
  Music2,
  Plus,
  Send,
  Sigma,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { LimitReachedModal } from "@/components/chat/LimitReachedModal";
import type { ChatMessage as ChatMessageData } from "@/lib/chat-types";
import { useAppSession } from "@/components/providers/app-provider";
import { streamChatReply } from "@/lib/chat-client";
import { isAbort, isLimitReached } from "@/lib/fetch-json";
import { translate } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { SubjectSelector } from "@/components/chat/SubjectSelector";
import { MUSIC_SUBJECTS } from "@/lib/music-subjects";
import { subjectTone } from "@/lib/subject-styles";

// Accounts without a grade (teachers, independent learners, guests) can see every subject.
const OPEN_GRADE_LEVEL = 12;

const quickActions = [
  { label: "Izskaidro vienkārši", prompt: "Izskaidro vienkārši: ", icon: Lightbulb },
  { label: "Dod piemēru", prompt: "Dod piemēru: ", icon: FileText },
  { label: "Palīdzi ar mājasdarbu", prompt: "Palīdzi ar mājasdarbu: ", icon: GraduationCap },
  { label: "Pārbaudi atbildi", prompt: "Pārbaudi manu atbildi: ", icon: BarChart3 },
];
const chipSubjectIds = ["solfedzo", "muzikas_teorija", "harmonija", "muzikas_literatura"];

type SpeechRecognitionEventLike = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const speechLocales = { lv: "lv-LV", en: "en-US", ru: "ru-RU" } as const;
const subscribeNothing = () => () => undefined;

function getSpeechRecognition(): SpeechRecognitionConstructor | null {
  const speechWindow = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

const suggestions = [
  { title: "Paskaidro D7 akorda atrisinājumu", subject: "Mūzika · Harmonija", subjectId: "harmonija", icon: Music2 },
  { title: "Izskaidro taktsmēru un notu garumu muzikālās attiecības", subject: "Mūzikas teorija · Ritms", subjectId: "muzikas_teorija", icon: Sigma },
  { title: "Dod man solfedžo ritma uzdevumu", subject: "Mūzika · Solfedžo", subjectId: "solfedzo", icon: BookOpen },
  { title: "Kā veidojas skaņas viļņi un instrumentu rezonanse?", subject: "Mūzikas teorija · Akustika", subjectId: "muzikas_teorija", icon: Sparkles },
];

export function ChatInterface({
  chatId: initialChatId,
  initialMessages = [],
  initialPrompt,
  initialSubject,
}: {
  chatId?: string;
  initialMessages?: ChatMessageData[];
  initialPrompt?: string;
  initialSubject?: string;
}) {
  const router = useRouter();
  const { refreshSession, language, session } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const [chatId, setChatId] = useState(initialChatId);
  const [messages, setMessages] = useState<ChatMessageData[]>(initialMessages);
  const [input, setInput] = useState(initialPrompt ?? "");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsButtonRef = useRef<HTMLButtonElement>(null);
  const voiceSupported = useSyncExternalStore(subscribeNothing, () => getSpeechRecognition() !== null, () => false);
  const [limit, setLimit] = useState<number | null>(null);
  const [selectedSubject, setSelectedSubject] = useState(initialSubject ?? "solfedzo");
  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busyRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (messages.length > 0) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, loading]);

  useEffect(() => () => {
    abortRef.current?.abort();
    recognitionRef.current?.stop();
  }, []);

  function toggleVoiceInput() {
    if (isRecording) {
      recognitionRef.current?.stop();
      return;
    }

    const Recognition = getSpeechRecognition();
    if (!Recognition) return;

    const recognition = new Recognition();
    const baseText = input.trim();
    recognition.lang = speechLocales[language];
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const spoken = Array.from(event.results).map((result) => result[0].transcript).join(" ").trim();
      setInput(baseText ? `${baseText} ${spoken}` : spoken);
    };
    recognition.onerror = () => setVoiceError(tr("Neizdevās izmantot mikrofonu. Pārbaudi pārlūka atļaujas."));
    recognition.onend = () => {
      recognitionRef.current = null;
      setIsRecording(false);
    };

    setVoiceError("");
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsRecording(true);
    } catch {
      recognitionRef.current = null;
      setVoiceError(tr("Neizdevās izmantot mikrofonu. Pārbaudi pārlūka atļaujas."));
    }
  }

  // A suggestion for a subject the student's grade doesn't cover keeps the current selection.
  function subjectForGrade(subjectId: string) {
    const gradeLevel = session?.grade ?? OPEN_GRADE_LEVEL;
    return MUSIC_SUBJECTS.some((subject) => subject.id === subjectId && gradeLevel >= subject.minGrade) ? subjectId : selectedSubject;
  }

  async function sendMessage(text: string, subject = selectedSubject) {
    const trimmed = text.trim();
    // The ref blocks double submits that happen before React re-renders the disabled state.
    if (!trimmed || busyRef.current) return;
    busyRef.current = true;
    recognitionRef.current?.stop();
    setSelectedSubject(subject);

    const nextMessages: ChatMessageData[] = [...messages, { role: "user", content: trimmed }];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let frame: number | null = null;
    let latest = "";
    const flush = () => {
      frame = null;
      setMessages([...nextMessages, { role: "assistant", content: latest }]);
    };

    try {
      const result = await streamChatReply({
        messages: nextMessages,
        chatId,
        subject,
        language,
        signal: controller.signal,
        onText: (value) => {
          latest = value;
          if (frame === null) frame = requestAnimationFrame(flush);
        },
      });
      if (frame !== null) cancelAnimationFrame(frame);
      setMessages([...nextMessages, { role: "assistant", content: result.text }]);
      setChatId(result.chatId);

      void refreshSession().catch(() => undefined);
      if (result.chatId && result.chatId !== chatId) {
        router.replace(`/chat/${result.chatId}`, { scroll: false });
      }
      window.dispatchEvent(new Event("chat-history-updated"));
    } catch (error) {
      if (frame !== null) cancelAnimationFrame(frame);
      if (isAbort(error)) return;
      if (isLimitReached(error)) {
        // The server rejected this question before saving it, so keep the thread as it was and let the user retry later.
        setMessages(messages);
        setInput(trimmed);
        setLimit(error.limit ?? 0);
        return;
      }
      const message = tr(error instanceof Error && error.message ? error.message : "Neizdevās sazināties ar AI asistentu.");
      // Keep any partial text the user already saw and append the error below it.
      const partial = latest.trim();
      setMessages([
        ...nextMessages,
        { role: "assistant", content: partial ? `${partial}\n\n_Atvaino — ${message}_` : `Atvaino — ${message}` },
      ]);
    } finally {
      busyRef.current = false;
      abortRef.current = null;
      setLoading(false);
    }
  }

  function startFromPrompt(prompt: string) {
    setInput(tr(prompt));
    inputRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  return (
    <section className="relative flex h-full min-h-0 flex-col overflow-hidden bg-background lg:min-h-[480px]">
      <header className="z-10 flex shrink-0 items-center justify-between gap-2 border-b border-border bg-background/90 px-4 py-2 backdrop-blur sm:px-6">
        <div>
          <h1 className="text-[18px] font-semibold tracking-tight">{tr("Mācību dialogs")}</h1>
          <p className="mt-0.5 text-xs text-muted-foreground short-chat:hidden">{tr("Uzdod jautājumu par mūzikas skolas priekšmetiem — solfedžo, teoriju, mūzikas literatūru un citiem.")}</p>
        </div>
        {messages.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setMessages([]);
              setChatId(undefined);
              router.push("/chat");
            }}
            disabled={loading}
            className="min-h-11 shrink-0 gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> {tr("Jauna saruna")}
          </Button>
        )}
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 compact-chat:py-2">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-4xl flex-col items-center py-1 text-center sm:py-3 compact-chat:py-1">
            <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm lg:flex compact-chat:hidden!">
              <Sparkles className="h-7 w-7 stroke-[1.5]" />
            </div>
            <h2 className="text-lg font-semibold tracking-tight lg:mt-3 lg:text-2xl compact-chat:mt-0 compact-chat:text-lg short-chat:hidden">{tr("Sveiks,")} {session?.displayName}!</h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground compact-chat:hidden">
              {tr("Turpini mācīties sev ērtā tempā. Izvēlies priekšmetu vai uzdod jautājumu palīgam.")}
            </p>

            <details className="group/examples mt-2 hidden w-full rounded-xl border border-border bg-card text-left compact-chat:block">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <span className="inline-flex items-center gap-2"><Lightbulb className="size-4 text-primary" aria-hidden="true" />{tr("Piemēri")}</span>
                <ChevronDown className="size-4 text-muted-foreground group-open/examples:rotate-180" aria-hidden="true" />
              </summary>
              <div className="grid gap-1.5 border-t border-border p-2 min-[350px]:grid-cols-2">
                {quickActions.map(({ label, prompt, icon: ActionIcon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={(event) => {
                      const details = event.currentTarget.closest("details");
                      if (details) details.open = false;
                      startFromPrompt(prompt);
                    }}
                    className="flex min-h-11 items-center gap-1.5 rounded-lg border border-border px-2 py-1 text-left text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ActionIcon className="size-4 shrink-0 text-primary" aria-hidden="true" /> {tr(label)}
                  </button>
                ))}
              </div>
            </details>

            <div className="mt-3 grid w-full grid-cols-1 gap-2 text-left sm:grid-cols-2 compact-chat:mt-2">
              {suggestions.map(({ title, subject, subjectId, icon: Icon }) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => void sendMessage(tr(title), subjectForGrade(subjectId))}
                  disabled={loading}
                  className="group rounded-2xl border border-border bg-card p-3 text-left shadow-sm compact-chat:py-2.5 transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  <div className={cn("mb-2 hidden h-8 w-8 items-center justify-center rounded-full sm:flex compact-chat:hidden!", subjectTone(subjectId).badge)}>
                    <Icon className="h-4 w-4 stroke-[1.75]" />
                  </div>
                  <p className="text-sm font-medium leading-snug">{tr(title)}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{tr(subject)}</p>
                </button>
              ))}
            </div>

            <div className="mt-6 w-full">
              <h3 className="mb-3 text-left text-sm font-semibold">{tr("Treniņi un atkārtošana")}</h3>
              <div className="grid gap-3 text-left sm:grid-cols-3">
                {[
                  { href: "/quiz", icon: Zap, title: "Sāc zibens-viktorīnu", description: "Pieci īsi jautājumi" },
                  { href: "/flashcards", icon: Layers, title: "Mūzikas kartītes", description: "Atkārto terminus un akordus" },
                  { href: "/learning-path", icon: Map, title: "Mācību ceļvedis", description: "Turpini pa līmeņiem" },
                ].map(({ href, icon: Icon, title, description }) => (
                  <Link
                    key={href}
                    href={href}
                    className="rounded-2xl border border-border bg-card p-3 shadow-sm transition-colors hover:border-primary/50 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Icon className="h-4 w-4 text-primary" /> {tr(title)}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{tr(description)}</p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-6 w-full">
              <h3 className="mb-3 text-left text-sm font-semibold">{tr("Mācību priekšmeti")}</h3>
              <div className="grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
                {MUSIC_SUBJECTS.filter((subject) => (session?.grade ?? OPEN_GRADE_LEVEL) >= subject.minGrade).map((subject) => {
                  const tone = subjectTone(subject.id);
                  const SubjectIcon = tone.icon;
                  return (
                    <div key={subject.id} className={cn("flex flex-col rounded-2xl border p-4", tone.card)}>
                      <div className={cn("mb-2 hidden h-8 w-8 items-center justify-center rounded-full sm:flex", tone.badge)}>
                        <SubjectIcon className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
                      </div>
                      <p className="text-sm font-semibold">{tr(subject.name)}</p>
                      <p className="mt-1 flex-1 text-xs leading-relaxed opacity-80">{tr(subject.description)}</p>
                      <button
                        type="button"
                        onClick={() => void sendMessage(`${tr("Pastāsti par")} ${tr(subject.name)} ${tr("pamatiem")}`, subject.id)}
                        disabled={loading}
                        className="mt-3 self-start text-xs font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                      >
                        {tr("Atvērt")} →
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-8">
            {messages.map((message, index) => (
              <ChatMessage key={`${message.role}-${index}`} message={message} />
            ))}
            {loading && (
              <div className="mx-auto flex w-full max-w-[768px] items-center gap-2 text-xs text-muted-foreground" role="status">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                {tr("Asistents veido atbildi…")}
              </div>
            )}
            <div ref={endRef} aria-hidden="true" />
          </div>
        )}
      </div>

      <footer className="sticky bottom-0 z-10 shrink-0 border-t border-border bg-background/90 px-3 py-2 backdrop-blur sm:px-6 sm:py-3 compact-chat:py-1.5">
        <div className="mx-auto max-w-[768px]">
          <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-1.5 sm:grid-cols-[minmax(0,1fr)_auto_auto] rounded-2xl border border-border bg-card p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring/20">
            <Textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleInputKeyDown}
              onFocus={() => window.setTimeout(() => endRef.current?.scrollIntoView({ block: "end" }), 300)}
              placeholder={tr("Ieraksti jautājumu šeit…")}
              aria-label={tr("Jautājums AI asistentam")}
              rows={1}
              className="col-start-1 row-start-1 max-h-36 min-h-11 resize-none sm:col-span-3 border-0 bg-transparent px-2 py-2 text-base shadow-none focus-visible:ring-0 md:text-sm"
            />
            <div className="col-start-1 row-start-2 min-w-0">
                <SubjectSelector selectedSubject={selectedSubject} onSelect={setSelectedSubject} gradeLevel={session?.grade ?? OPEN_GRADE_LEVEL} language={language} />
              </div>
            <div className="relative col-start-2 row-start-2 min-w-0" onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setToolsOpen(false);
              }} onKeyDown={(event) => {
                if (event.key === "Escape" && toolsOpen) {
                  setToolsOpen(false);
                  toolsButtonRef.current?.focus();
                }
              }}>
                <Button ref={toolsButtonRef} type="button" variant="ghost" aria-controls="maestro-composer-tools" aria-expanded={toolsOpen} onClick={() => setToolsOpen((value) => !value)} className="min-h-11 gap-2 rounded-xl text-muted-foreground hover:text-foreground">
                  {isRecording && <span className="size-2 rounded-full bg-destructive" aria-hidden="true" />} {tr("Rīki")}
                </Button>
                <div id="maestro-composer-tools" hidden={!toolsOpen} className="absolute bottom-full right-0 z-30 mb-2 w-max max-w-[75vw] rounded-xl border border-border bg-card p-1 shadow-lg">
                <Link
                  href="/assistant-screen"
                  aria-label={tr("Pievienot foto")}
                  title={tr("Pievienot foto")}
                  className={cn(buttonVariants({ variant: "ghost" }), "min-h-11 w-full justify-start gap-2 rounded-xl px-3 text-muted-foreground hover:text-foreground")}
                >
                  <Camera className="h-5 w-5 stroke-[1.75]" aria-hidden="true" /> {tr("Pievienot foto")}
                </Link>
                {voiceSupported && (
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={tr(isRecording ? "Apturēt balss ievadi" : "Balss ievade")}
                    aria-pressed={isRecording}
                    title={tr("Balss ievade")}
                    onClick={toggleVoiceInput}
                    className={cn("min-h-11 w-full justify-start gap-2 rounded-xl", isRecording ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
                  >
                    <Mic className="h-5 w-5 stroke-[1.75]" aria-hidden="true" /> {tr(isRecording ? "Apturēt balss ievadi" : "Balss ievade")}
                  </Button>
                )}
                </div>
                {isRecording && <span className="sr-only" role="status">{tr("Balss režīms")}</span>}
              </div>
              <Button
                type="submit"
                size="icon"
                aria-label={tr("Nosūtīt ziņu")}
                disabled={loading || !input.trim()}
                className="col-start-2 row-start-1 h-11 w-11 justify-self-end rounded-xl bg-primary text-primary-foreground hover:bg-primary/85 sm:col-start-3 sm:row-start-2"
              >
                <Send className="h-4 w-4 stroke-[1.75]" />
              </Button>
          </form>
          {voiceError && <p className="mt-2 text-center text-xs text-destructive" role="alert">{voiceError}</p>}
          {messages.length === 0 && (
            <div className="mt-3 space-y-2 compact-chat:hidden">
              <div className="hidden flex-wrap justify-center gap-2 sm:flex" role="group" aria-label={tr("Mācību priekšmets")}>
                {MUSIC_SUBJECTS.filter((subject) => chipSubjectIds.includes(subject.id) && (session?.grade ?? OPEN_GRADE_LEVEL) >= subject.minGrade).map((subject) => {
                  const tone = subjectTone(subject.id);
                  const SubjectIcon = tone.icon;
                  const active = selectedSubject === subject.id;
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSubject(subject.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active ? tone.chipActive : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <SubjectIcon className="h-3.5 w-3.5" aria-hidden="true" /> {tr(subject.name)}
                    </button>
                  );
                })}
              </div>
              <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
                {quickActions.map(({ label, prompt, icon: ActionIcon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => startFromPrompt(prompt)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ActionIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> {tr(label)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="mt-2 text-center text-[10px] text-muted-foreground short-chat:sr-only">
            {tr("Pārbaudi svarīgu informāciju un izmanto atbildes kā mācību atbalstu.")}
          </p>
        </div>
      </footer>

      <LimitReachedModal open={limit !== null} onOpenChange={(open) => !open && setLimit(null)} limit={limit || undefined} />
    </section>
  );
}
