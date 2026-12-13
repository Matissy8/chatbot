"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { calculateLevel } from "@/lib/gamification";
import type { AppSession } from "@/lib/session";
import { GUEST_COOKIE_NAME } from "@/lib/guest-mode";
import { parseLanguage, type Language } from "@/lib/i18n";
import { effectiveStreak } from "@/lib/streak";

const userTypes = ["school_student", "music_student", "music_high_school", "teacher", "independent"] as const;
type UserType = (typeof userTypes)[number];

// A language picked while signed out (on the login or register page) is applied to the profile at the next sign-in.
const PENDING_LANGUAGE_KEY = "ai-tutor-pending-language";

async function applyPendingLanguage(session: AppSession): Promise<AppSession> {
  const pending = parseLanguage(window.sessionStorage.getItem(PENDING_LANGUAGE_KEY)?.toLowerCase());
  window.sessionStorage.removeItem(PENDING_LANGUAGE_KEY);
  if (!pending || pending === session.language) return session;

  const { data, error } = await createSupabaseBrowserClient()
    .from("profiles")
    .update({ language: pending })
    .eq("id", session.id)
    .select("id")
    .maybeSingle();
  if (error || !data) console.error("Unable to save the language chosen before sign-in:", error);
  return { ...session, language: pending };
}

function createGuestSession(): AppSession {
  return {
    id: "guest-preview",
    email: "",
    displayName: "Viesis",
    userType: "independent",
    language: "lv",
    xp: 0,
    level: 1,
    streak: 0,
    lastActive: null,
    onboardingComplete: true,
    isGuest: true,
  };
}

function parseUserType(value: unknown): UserType {
  return userTypes.includes(value as UserType) ? (value as UserType) : "independent";
}

async function getAppSession(user: User): Promise<AppSession> {
  const supabase = createSupabaseBrowserClient();
  const { error: loginError } = await supabase.rpc("record_daily_login");
  if (loginError && loginError.code !== "PGRST202") {
    console.error("Unable to record the daily login:", loginError);
  }
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("display_name, role, grade_level, language, xp, streak, last_active_at, onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  const xp = Number(profile?.xp ?? 0);
  const level = calculateLevel(xp).level;
  const language = parseLanguage(profile?.language) ?? "lv";

  return {
    id: user.id,
    email: user.email ?? "",
    displayName: profile?.display_name || String(user.user_metadata?.display_name ?? user.email?.split("@")[0] ?? "Skolēns"),
    userType: parseUserType(profile?.role ?? user.user_metadata?.role),
    grade: profile?.grade_level ?? undefined,
    language,
    xp,
    level,
    streak: effectiveStreak(Number(profile?.streak ?? 0), profile?.last_active_at),
    lastActive: profile?.last_active_at ?? null,
    onboardingComplete: Boolean(profile?.onboarding_completed_at),
  };
}

type AppContextValue = {
  session: AppSession | null;
  language: Language;
  loading: boolean;
  profileError: boolean;
  onboardingComplete: boolean;
  changeLanguage: (language: Language) => Promise<void>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children, initialGuestMode = false }: { children: React.ReactNode; initialGuestMode?: boolean }) {
  const pathname = usePathname();
  const onAuthEntry = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password";
  const [session, setSession] = useState<AppSession | null>(() => initialGuestMode ? createGuestSession() : null);
  const [language, setLanguage] = useState<Language>("lv");
  const [loading, setLoading] = useState(() => !initialGuestMode && isSupabaseConfigured());
  const [checkedAuthEntry, setCheckedAuthEntry] = useState<boolean | null>(null);
  // True when the user is signed in but the profile could not be loaded; distinct from being signed out.
  const [profileError, setProfileError] = useState(false);

  useEffect(() => {
    if (session && !session.isGuest) return;
    const savedLanguage = parseLanguage(window.localStorage.getItem("ai-tutor-language")?.toLowerCase());
    if (!savedLanguage || savedLanguage === language) return;
    void Promise.resolve().then(() => {
      setLanguage(savedLanguage);
      setSession((current) => current?.isGuest ? { ...current, language: savedLanguage } : current);
    });
  }, [language, session]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const changeLanguage = useCallback(async (language: Language) => {
    const previousLanguage = session?.language ?? "lv";
    window.localStorage.setItem("ai-tutor-language", language.toUpperCase());
    if (!session) window.sessionStorage.setItem(PENDING_LANGUAGE_KEY, language);
    setLanguage(language);
    setSession((current) => current ? { ...current, language } : current);

    if (!session || session.isGuest) return;
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("profiles")
        .update({ language })
        .eq("id", session.id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Lietotāja profila valodas iestatījumu neizdevās saglabāt.");
    } catch (error) {
      window.localStorage.setItem("ai-tutor-language", previousLanguage.toUpperCase());
      setLanguage(previousLanguage);
      setSession((current) => current ? { ...current, language: previousLanguage } : current);
      throw error;
    }
  }, [session]);

  const refreshSession = useCallback(async () => {
    if (session?.isGuest) return;
    if (!isSupabaseConfigured()) {
      setSession(null);
      setLoading(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      const nextSession = user ? await getAppSession(user) : null;
      setSession(nextSession);
      setProfileError(false);
      if (nextSession) setLanguage(nextSession.language);
    } catch (error) {
      console.error("Unable to load the Supabase session:", error);
      // A failed refresh must not sign the user out of an already loaded session.
      setProfileError(true);
    } finally {
      setLoading(false);
    }
  }, [session?.isGuest]);

  useEffect(() => {
    if (initialGuestMode) return;

    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createSupabaseBrowserClient();
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, authSession) => {
      if (!authSession?.user) {
        setSession(null);
        setProfileError(false);
        setLoading(false);
        setCheckedAuthEntry(onAuthEntry);
        return;
      }

      setLoading(true);
      window.setTimeout(() => {
        void getAppSession(authSession.user).then(applyPendingLanguage).then((nextSession) => {
          if (active) {
            setSession(nextSession);
            setProfileError(false);
            setLanguage(nextSession.language);
          }
        }).catch((error: unknown) => {
          console.error("Unable to load the user profile:", error);
          if (active) {
            setSession(null);
            setProfileError(true);
          }
        }).finally(() => {
          if (active) {
            setLoading(false);
            setCheckedAuthEntry(onAuthEntry);
          }
        });
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  // Server actions can set new cookies without notifying the browser client's existing listener.
  // Subscribe again at the auth boundary so INITIAL_SESSION reads the updated cookie.
  }, [initialGuestMode, onAuthEntry]);

  const logout = useCallback(async () => {
    if (session?.isGuest) {
      document.cookie = `${GUEST_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
      setSession(null);
      return;
    }
    if (!isSupabaseConfigured()) {
      setSession(null);
      return;
    }
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
  }, [session?.isGuest]);

  const loadingSession = loading || (!initialGuestMode && !session && isSupabaseConfigured() && checkedAuthEntry !== onAuthEntry);
  const value = useMemo<AppContextValue>(() => ({
    session,
    language,
    loading: loadingSession,
    profileError,
    onboardingComplete: Boolean(session?.onboardingComplete),
    changeLanguage,
    refreshSession,
    logout,
  }), [session, language, loadingSession, profileError, changeLanguage, refreshSession, logout]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppSession() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppSession must be used within AppProvider");
  return context;
}
