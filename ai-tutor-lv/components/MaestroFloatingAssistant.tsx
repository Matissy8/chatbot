"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

type Position = { x: number; y: number };
type Language = "lv" | "en" | "ru";

type Props = {
  onAskJunior: () => void;
  onReportBug: () => void;
  language?: Language;
  supabase?: SupabaseClient;
  userId?: string | null;
};

const SIZE = 58;
const MARGIN = 12;
const DRAG_THRESHOLD = 6;
// Bottom-right, above the mobile navigation bar.
const DEFAULT_POSITION: Position = { x: 1, y: 0.88 };

const translations = {
  lv: {
    title: "Maestro palīdzība",
    junior: "Jautāt Maestro Junior",
    bug: "Ziņot par kļūdu",
    drag: "Pārvieto pogu sev ērtā vietā",
  },
  en: {
    title: "Maestro Help",
    junior: "Ask Maestro Junior",
    bug: "Report a bug",
    drag: "Move the button anywhere",
  },
  ru: {
    title: "Помощь Maestro",
    junior: "Спросить Maestro Junior",
    bug: "Сообщить об ошибке",
    drag: "Переместите кнопку",
  },
};

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function validPosition(value: unknown): value is Position {
  if (!value || typeof value !== "object") return false;
  const p = value as Position;
  return (
    Number.isFinite(p.x) &&
    Number.isFinite(p.y) &&
    p.x >= 0 &&
    p.x <= 1 &&
    p.y >= 0 &&
    p.y <= 1
  );
}

function readStoredPosition(key: string): Position {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (validPosition(parsed)) return { x: parsed.x, y: parsed.y };
    }
  } catch {
    // localStorage can be unavailable (private mode, blocked storage).
  }
  return DEFAULT_POSITION;
}

const actionClass =
  "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// Mount it with key={userId} so the stored position is re-read when the account changes.
export default function MaestroFloatingAssistant({
  onAskJunior,
  onReportBug,
  language = "lv",
  supabase,
  userId,
}: Props) {
  const t = translations[language];
  const storageKey = `maestro-assistant-position:${userId ?? "guest"}`;

  const [position, setPosition] = useState<Position>(() => readStoredPosition(storageKey));
  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  const positionRef = useRef(position);
  // Bumped on every local move so a slower Supabase read cannot overwrite the user's choice.
  const revision = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const drag = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originalX: 0,
    originalY: 0,
  });

  function updatePosition(next: Position) {
    positionRef.current = next;
    setPosition(next);
  }

  useEffect(() => {
    function resize() {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    if (!supabase || !userId) return;
    let cancelled = false;
    const initialRevision = revision.current;

    async function loadPosition() {
      const { data, error } = await supabase!
        .from("user_ui_preferences")
        .select("floating_assistant_x, floating_assistant_y")
        .eq("user_id", userId)
        .maybeSingle();

      if (cancelled || error || !data || revision.current !== initialRevision) return;

      const saved = { x: data.floating_assistant_x, y: data.floating_assistant_y };
      if (!validPosition(saved)) return;

      updatePosition(saved);
      try {
        localStorage.setItem(storageKey, JSON.stringify(saved));
      } catch {
        // The saved position still applies for this session.
      }
    }

    void loadPosition();
    return () => {
      cancelled = true;
    };
  }, [supabase, userId, storageKey]);

  async function savePosition(next: Position) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignored: the database copy below is still attempted.
    }

    if (!supabase || !userId) return;

    const { error } = await supabase.from("user_ui_preferences").upsert(
      {
        user_id: userId,
        floating_assistant_x: next.x,
        floating_assistant_y: next.y,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) console.error("Maestro position save error:", error.message);
  }

  const availableWidth = Math.max(0, viewport.width - SIZE - MARGIN * 2);
  const availableHeight = Math.max(0, viewport.height - SIZE - MARGIN * 2);
  const left = MARGIN + position.x * availableWidth;
  const top = MARGIN + position.y * availableHeight;

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;

    revision.current++;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      active: true,
      moved: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originalX: positionRef.current.x,
      originalY: positionRef.current.y,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current.active || current.pointerId !== event.pointerId) return;

    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;

    if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
      current.moved = true;
      setDragging(true);
      setOpen(false);
    }
    if (!current.moved) return;

    updatePosition({
      x: clamp(current.originalX + dx / Math.max(1, availableWidth)),
      y: clamp(current.originalY + dy / Math.max(1, availableHeight)),
    });
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!drag.current.active || drag.current.pointerId !== event.pointerId) return;

    drag.current.active = false;
    setDragging(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (drag.current.moved) void savePosition(positionRef.current);
  }

  useEffect(() => {
    if (!open) return;

    function outside(event: globalThis.PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const menuWidth = Math.min(270, viewport.width - MARGIN * 2);
  const menuLeft = Math.max(
    MARGIN,
    Math.min(left + SIZE / 2 - menuWidth / 2, viewport.width - menuWidth - MARGIN)
  );
  const openAbove = top > viewport.height / 2;

  return (
    <div ref={containerRef} data-junior-hide className="print:hidden">
      {open && (
        <div
          role="menu"
          style={{
            position: "fixed",
            left: menuLeft,
            width: menuWidth,
            ...(openAbove
              ? { bottom: viewport.height - top + 12 }
              : { top: top + SIZE + 12 }),
            maxHeight: Math.max(
              0,
              openAbove ? top - 24 : viewport.height - top - SIZE - 24
            ),
            zIndex: 10000,
          }}
          className="overflow-y-auto rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-2xl"
        >
          <div className="mb-2 px-2">
            <h3 className="text-sm font-semibold">{t.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{t.drag}</p>
          </div>

          <button
            type="button"
            role="menuitem"
            className={actionClass}
            onClick={() => {
              setOpen(false);
              onAskJunior();
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z" />
            </svg>
            {t.junior}
          </button>

          <button
            type="button"
            role="menuitem"
            className={actionClass}
            onClick={() => {
              setOpen(false);
              onReportBug();
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <rect x="7" y="7" width="10" height="13" rx="5" />
              <path d="m9 7-3-4m9 4 3-4M3 10h4m10 0h4M3 16h4m10 0h4M12 7v13" />
            </svg>
            {t.bug}
          </button>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        aria-label={t.title}
        aria-haspopup="menu"
        aria-expanded={open}
        title={t.drag}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onClick={(event) => {
          // A drag ends with a click on the button; only real (non-keyboard) clicks after a drag are swallowed.
          if (drag.current.moved && event.detail !== 0) {
            drag.current.moved = false;
            return;
          }
          setOpen((previous) => !previous);
        }}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 0.1 : 0.03;
          const next = { ...positionRef.current };

          switch (event.key) {
            case "ArrowLeft":
              next.x = clamp(next.x - step);
              break;
            case "ArrowRight":
              next.x = clamp(next.x + step);
              break;
            case "ArrowUp":
              next.y = clamp(next.y - step);
              break;
            case "ArrowDown":
              next.y = clamp(next.y + step);
              break;
            default:
              return;
          }

          event.preventDefault();
          revision.current++;
          updatePosition(next);
          void savePosition(next);
        }}
        style={{
          position: "fixed",
          left,
          top,
          width: SIZE,
          height: SIZE,
          zIndex: 10001,
          touchAction: "none",
          userSelect: "none",
          cursor: dragging ? "grabbing" : "grab",
          backgroundColor: "#5143E5",
        }}
        className="flex items-center justify-center rounded-full text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/50"
      >
        {open ? (
          <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 18V5l10-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="16" cy="16" r="3" />
            <path d="M4 3v6M1 6h6" />
          </svg>
        )}
      </button>
    </div>
  );
}
