"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppSession } from "@/components/providers/app-provider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { gradeLabel } from "@/lib/grade-levels";
import { translate, type Language } from "@/lib/i18n";
import { saveUserConsent } from "@/components/auth/ConsentCheckbox";

const userTypes = ["school_student", "music_student", "music_high_school", "teacher", "independent"] as const;
type UserType = (typeof userTypes)[number];

export const roleOptions: { value: UserType; label: string }[] = [
  { value: "school_student", label: "Skolēns vispārizglītojošā skolā" },
  { value: "music_student", label: "Mūzikas skolas audzēknis" },
  { value: "music_high_school", label: "Mūzikas vidusskolas students" },
  { value: "teacher", label: "Skolotājs" },
  { value: "independent", label: "Mācos pašmācības ceļā" },
];

export function OnboardingForm() {
  const router = useRouter();
  const { session, language: interfaceLanguage, refreshSession } = useAppSession();
  const [role, setRole] = useState<UserType>("independent");
  const [grade, setGrade] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const language = selectedLanguage ?? session?.language ?? "lv";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const needsGrade = role === "school_student" || role === "music_student" || role === "music_high_school";
  const gradeValues = role === "music_high_school"
    ? ["9", "10", "11", "12"]
    : Array.from({ length: 12 }, (_, index) => String(index + 1));
  const tr = (text: string) => translate(interfaceLanguage, text);
  const roleItems = Object.fromEntries(roleOptions.map(({ value, label }) => [value, tr(label)]));
  const gradeItems = Object.fromEntries(gradeValues.map((value) => [value, gradeLabel(value, tr("klase"), interfaceLanguage === "lv" || role === "music_high_school", tr("kurss"))]));
  const languageItems = { lv: tr("Latviešu"), en: tr("English"), ru: tr("Русский") };

  async function handleComplete() {
    setError("");
    if (!isSupabaseConfigured()) {
      setError("Supabase nav konfigurēts. Pievieno savienojuma iestatījumus un mēģini vēlreiz.");
      return;
    }
    if (needsGrade && !grade) {
      setError("Izvēlies savu klasi.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        router.replace("/login");
        return;
      }
      if (!user.email) {
        setError("Neizdevās noteikt konta e-pasta adresi. Izraksties un pieslēdzies vēlreiz.");
        return;
      }

      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        email: user.email,
        role,
        grade_level: needsGrade ? Number(grade) : null,
        display_name: displayName.trim() || session?.displayName || user.email?.split("@")[0] || "Skolēns",
        language,
        onboarding_completed_at: new Date().toISOString(),
      }, { onConflict: "id" });

      if (profileError) {
        console.error("Profile save failed:", profileError);
        if (profileError.code === "42703") {
          setError("Supabase datubāzes shēma ir novecojusi. Supabase SQL Editor palaid supabase/schema_full.sql, pēc tam mēģini vēlreiz.");
        } else if (profileError.code === "23502") {
          setError("Profila saglabāšanai trūkst obligātu datubāzes lauku. Supabase SQL Editor palaid supabase/schema_full.sql, pēc tam mēģini vēlreiz.");
        } else if (profileError.code === "42501") {
          setError("Supabase datubāzei trūkst profila saglabāšanas atļauju. Supabase SQL Editor palaid supabase/schema_full.sql, pēc tam mēģini vēlreiz.");
        } else {
          setError("Profila saglabāšana neizdevās. Pārliecinies, ka Supabase datubāzē ir izpildīts supabase/schema_full.sql.");
        }
        return;
      }

      const { error: consentError } = await saveUserConsent(supabase, user.id);
      if (consentError) {
        console.error("Consent save failed:", consentError);
        setError("Profils tika saglabāts, bet piekrišanas ierakstu neizdevās saglabāt. Mēģini vēlreiz.");
        return;
      }

      await refreshSession();
      router.replace("/chat");
      router.refresh();
    } catch (cause) {
      console.error("Onboarding save failed:", cause);
      setError("Neizdevās saglabāt iestatījumus. Mēģini vēlreiz.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-xl border-border bg-card shadow-xl shadow-foreground/5">
      <CardHeader>
        <p className="text-sm font-medium text-muted-foreground">{tr("Pirmais solis")}</p>
        <CardTitle className="text-2xl font-bold text-foreground">{tr("Iepazīsimies!")}</CardTitle>
        <CardDescription>{tr("Palīdzi AI pielāgot paskaidrojumus tavam mācību līmenim.")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="display-name">{tr("Vārds vai segvārds")}</Label>
          <Input
            id="display-name"
            autoComplete="name"
            maxLength={80}
            placeholder={tr("Piemēram, Anna")}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">{tr("Kā tu izmantosi platformu?")}</Label>
          <Select items={roleItems} value={role} onValueChange={(value) => {
            if (typeof value === "string" && userTypes.includes(value as UserType)) {
              setRole(value as UserType);
              // Grade lists differ between roles, so a previous choice may no longer be valid.
              setGrade("");
            }
          }}>
            <SelectTrigger id="role" className="w-full bg-background">
              <SelectValue placeholder={tr("Izvēlies savu lomu")} />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>{tr(option.label)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {needsGrade && (
          <div className="space-y-2">
            <Label htmlFor="grade">{tr("Kurā klasē tu mācies?")}</Label>
            <Select items={gradeItems} value={grade} onValueChange={(value) => setGrade(typeof value === "string" ? value : "")}>
              <SelectTrigger id="grade" className="w-full bg-background">
                <SelectValue placeholder={tr("Izvēlies klasi")} />
              </SelectTrigger>
              <SelectContent>
                {gradeValues.map((value) => (
                  <SelectItem key={value} value={value}>{gradeItems[value]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="language">{tr("Atbilžu valoda")}</Label>
          <Select items={languageItems} value={language} onValueChange={(value) => {
            if (value === "lv" || value === "en" || value === "ru") setSelectedLanguage(value);
          }}>
            <SelectTrigger id="language" className="w-full bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lv">{tr("Latviešu")}</SelectItem>
              <SelectItem value="en">{tr("English")}</SelectItem>
              <SelectItem value="ru">{tr("Русский")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error && <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">{tr(error)}</p>}

        <Button onClick={handleComplete} disabled={loading} className="w-full">
          {loading ? tr("Saglabā iestatījumus…") : tr("Sākt mācīties")}
        </Button>
      </CardContent>
    </Card>
  );
}
