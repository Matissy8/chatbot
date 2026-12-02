"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MessageSquare, Pin, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/providers/app-provider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { translate } from "@/lib/i18n";
import Link from "next/link";
import { NavItem } from "./NavItem";

type ChatRow = { id: string; title: string; is_pinned?: boolean };

export function SidebarChatHistory() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const isGuest = Boolean(session?.isGuest);
  const [userChats, setUserChats] = useState<ChatRow[]>([]);
  const [chatHistoryError, setChatHistoryError] = useState(false);
  const [deleteError, setDeleteError] = useState(false);

  const loadUserChats = useCallback(async () => {
    if (!session?.id || isGuest) {
      setUserChats([]);
      setChatHistoryError(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      let rows: ChatRow[] | null = null;
      const pinned = await supabase
        .from("chats")
        .select("id, title, is_pinned")
        .order("is_pinned", { ascending: false })
        .order("updated_at", { ascending: false })
        .limit(25);

      if (pinned.error) {
        const plain = await supabase
          .from("chats")
          .select("id, title")
          .order("updated_at", { ascending: false })
          .limit(25);
        if (plain.error) throw plain.error;
        rows = plain.data;
      } else {
        rows = pinned.data;
      }

      setUserChats(rows ?? []);
      setChatHistoryError(false);
    } catch (error) {
      console.error("Unable to load recent chats:", error);
      setUserChats([]);
      setChatHistoryError(true);
    }
  }, [session?.id, isGuest]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => void loadUserChats(), 0);
    window.addEventListener("chat-history-updated", loadUserChats);
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("chat-history-updated", loadUserChats);
    };
  }, [loadUserChats, pathname]);

  async function togglePinChat(chatId: string, currentlyPinned: boolean) {
    setDeleteError(false);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("chats")
        .update({ is_pinned: !currentlyPinned })
        .eq("id", chatId);
      if (error) throw error;
      setUserChats((current) =>
        current
          .map((chat) =>
            chat.id === chatId ? { ...chat, is_pinned: !currentlyPinned } : chat,
          )
          .sort(
            (a, b) =>
              Number(Boolean(b.is_pinned)) - Number(Boolean(a.is_pinned)),
          ),
      );
    } catch (error) {
      console.error("Unable to pin the chat:", error);
      setDeleteError(true);
    }
  }

  async function deleteChat(chatId: string) {
    if (!window.confirm(tr("Vai dzēst šo sarunu? To nevar atsaukt."))) return;
    setDeleteError(false);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from("chats").delete().eq("id", chatId);
      if (error) throw error;
      setUserChats((current) => current.filter((chat) => chat.id !== chatId));
      if (pathname === `/chat/${chatId}`) router.push("/chat");
    } catch (error) {
      console.error("Unable to delete the chat:", error);
      setDeleteError(true);
    }
  }

  return (
    <div className="space-y-1">
      <Link
        href="/chat"
        aria-current={pathname === "/chat" ? "page" : undefined}
        className="mb-2 flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Plus className="h-4 w-4" />
        {tr("Jauna saruna")}
      </Link>
      <p className="px-3 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {tr("Pēdējās sarunas")}
      </p>

      {userChats.length > 0 ? (
        <div className="max-h-64 space-y-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {userChats.map((chat) => (
            <div key={chat.id} className="group relative">
              <NavItem
                href={`/chat/${chat.id}`}
                icon={chat.is_pinned ? Pin : MessageSquare}
                label={chat.title}
                active={pathname === `/chat/${chat.id}`}
                title={chat.title}
                className="pr-16"
              />
              <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
                <button
                  type="button"
                  onClick={() => void togglePinChat(chat.id, Boolean(chat.is_pinned))}
                  aria-label={`${tr(chat.is_pinned ? "Atspraust sarunu" : "Piespraust sarunu")}: ${chat.title}`}
                  aria-pressed={Boolean(chat.is_pinned)}
                  title={tr(chat.is_pinned ? "Atspraust sarunu" : "Piespraust sarunu")}
                  className={cn(
                    "rounded-md p-1.5 opacity-100 transition-opacity hover:bg-muted focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:opacity-0 group-hover:opacity-100",
                    pathname === `/chat/${chat.id}`
                      ? "text-primary-foreground hover:bg-primary-foreground/20"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Pin
                    className={cn("h-3.5 w-3.5", chat.is_pinned && "fill-current")}
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => void deleteChat(chat.id)}
                  aria-label={`${tr("Dzēst sarunu")}: ${chat.title}`}
                  title={tr("Dzēst sarunu")}
                  className={cn(
                    "rounded-md p-1.5 opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:opacity-0 group-hover:opacity-100",
                    pathname === `/chat/${chat.id}`
                      ? "text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : chatHistoryError ? (
        <p className="px-3 py-2 text-xs text-destructive" role="status">
          {tr("Neizdevās ielādēt nesenās sarunas.")}
        </p>
      ) : (
        <p className="px-3 py-2 text-xs text-muted-foreground">
          {tr("Sarunu vēl nav")}
        </p>
      )}
      {deleteError && (
        <p className="px-3 py-1 text-xs text-destructive" role="alert">
          {tr("Neizdevās izdzēst sarunu.")}
        </p>
      )}
    </div>
  );
}
