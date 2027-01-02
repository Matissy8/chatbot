"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";
import Link from "next/link";

type ConsentCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function ConsentCheckbox({ checked, onChange }: ConsentCheckboxProps) {
  const {language} = useAppSession();
  const tr = (text: string) => translate(language,text);
  return (
    <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm leading-5 text-foreground">
      <input
        type="checkbox"
        name="consent"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        required
        className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
        aria-required="true"
      />
      <span>{tr("Es apliecinu, ka man ir vismaz 13 gadi vai mani vecāki/aizbildņi ir snieguši piekrišanu. Piekrītu")}{" "}
        <Link
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline underline-offset-4"
          onClick={(event) => event.stopPropagation()}
        >{tr("Privātuma politikai un AI lietošanas noteikumiem")}</Link>
        .
      </span>
    </label>
  );
}

export async function saveUserConsent(
  supabase: SupabaseClient,
  userId: string,
  privacyPolicyVersion = "1.0",
) {
  const now = new Date().toISOString();
  return supabase
    .from("user_consents")
    .upsert({
      user_id: userId,
      is_over_13: true,
      parental_consent_confirmed: false,
      privacy_policy_version: privacyPolicyVersion,
      accepted_at: now,
      updated_at: now,
    }, { onConflict: "user_id" });
}
