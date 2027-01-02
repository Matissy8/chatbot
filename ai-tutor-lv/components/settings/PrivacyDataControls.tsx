"use client";

import { useState } from "react";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";
import { Download, LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function PrivacyDataControls() {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language,text);
  const deleteToken = ({ lv: "DZĒST", en: "DELETE", ru: "УДАЛИТЬ" } as const)[language];

  const router = useRouter();
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function exportData() {
    setError("");
    setSuccess("");
    setExporting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: rpcError } = await supabase.rpc("export_user_data");
      if (rpcError) throw rpcError;
      if (!data) throw new Error("Datu eksports atgrieza tukšu rezultātu.");

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `maestro-dati-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setSuccess("Datu fails ir lejupielādēts.");
    } catch (cause) {
      console.error("User data export failed:", cause);
      setError("Datus neizdevās eksportēt. Pārliecinies, vai esi pieslēdzies.");
    } finally {
      setExporting(false);
    }
  }

  async function deleteAccount() {
    if (confirmation !== deleteToken) {
      setError("Apstiprinājumam ieraksti precīzu vārdu {token}.");
      return;
    }

    setError("");
    setDeleting(true);
    try {
      const response = await fetch("/api/account/delete", { method: "DELETE" });
      const result = await response.json().catch(() => ({ error: "Kontu dzēšanas atbilde nebija derīga." }));
      if (!response.ok) throw new Error(result.error || "Kontu neizdevās dzēst.");

      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      setModalOpen(false);
      router.replace("/");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kontu neizdevās dzēst.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{tr("Datu un privātuma kontrole")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm leading-6 text-muted-foreground">{tr("Lejupielādē Maestro saglabātos personas datus JSON failā.")}</p>
            <Button type="button" onClick={() => void exportData()} disabled={exporting} className="min-h-[44px]">
              {exporting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {tr(exporting ? "Saglabā datus…" : "Lejupielādēt manus datus (JSON)")}
            </Button>
          </div>

          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
            <h3 className="font-semibold text-destructive">{tr("Dzēšanas brīdinājums")}</h3>
            <p className="mt-1 mb-3 text-sm leading-6 text-muted-foreground">{tr("Konta dzēšana ir neatgriezeniska. Tiks dzēsts konts, profils, piekrišanas ieraksti, mācību progress, XP, sarunas un citas saistītās personas datu atzīmes.")}</p>
            <Button
              type="button"
              variant="destructive"
              onClick={() => { setConfirmation(""); setError(""); setModalOpen(true); }}
              className="min-h-[44px]"
            >
              <Trash2 className="h-4 w-4" />{tr("Dzēst manu kontu un visus datus")}</Button>
          </div>

          {success && <p className="text-sm text-emerald-600 dark:text-emerald-400" role="status">{tr(success)}</p>}
          {error && <p className="text-sm text-destructive" role="alert">{tr(error).replace("{token}",deleteToken)}</p>}
        </CardContent>
      </Card>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl">
            <h2 id="delete-account-title" className="text-xl font-semibold text-foreground">{tr("Neatgriezeniski dzēst kontu?")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{tr("Ieraksti {token}, lai apstiprinātu visu Maestro konta datu dzēšanu.").replace("{token}",deleteToken)}</p>
            <label htmlFor="delete-confirmation" className="mt-4 block text-sm font-medium text-foreground">{tr("Apstiprinājums")}</label>
            <Input
              id="delete-confirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              className="mt-2 min-h-[44px] text-base"
              placeholder={deleteToken}
            />
            {error && <p className="mt-3 text-sm text-destructive" role="alert">{tr(error).replace("{token}",deleteToken)}</p>}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)} disabled={deleting} className="min-h-[44px]">{tr("Atcelt")}</Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => void deleteAccount()}
                disabled={deleting || confirmation !== deleteToken}
                className="min-h-[44px]"
              >
                {deleting && <LoaderCircle className="h-4 w-4 animate-spin" />}{tr("Dzēst neatgriezeniski")}</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
