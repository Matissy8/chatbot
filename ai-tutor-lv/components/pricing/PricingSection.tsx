"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { FREE_DAILY_QUESTION_LIMIT, type Plan } from "@/lib/plans";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";

const freeFeatures = [
  "{n} AI jautājumi dienā",
  "Uzdevumu ģenerators, progress un sasniegumi",
  "Limits atjaunojas katru dienu pēc Latvijas laika",
];

type LanguageCopy = readonly [string, string, string];

const paidPreviews = [
  {
    name: "Maestro Plus", monthlyCents: 499, daily: 30, monthly: 200,
    audience: ["Īsām mācību sesijām pēc stundām", "For short study sessions after class", "Для коротких занятий после уроков"],
    includes: ["Viss bezmaksas plānā", "Everything in Free", "Всё из бесплатного плана"],
    extra: ["Treniņi no kļūdām vairākās tēmās", "Practice past mistakes across topics", "Работа над ошибками по разным темам"],
  },
  {
    name: "Maestro Pro", monthlyCents: 999, daily: 60, monthly: 500, recommended: true,
    audience: ["Patstāvīgai gatavošanai pārbaudes darbiem", "For independent exam preparation", "Для самостоятельной подготовки к экзаменам"],
    includes: ["Viss Plus plānā", "Everything in Plus", "Всё из Plus"],
    extra: ["Pielāgojami izmēģinājuma pārbaudes darbi ar punktiem pa tēmām", "Custom mock exams with scores by topic", "Настраиваемые пробные экзамены с баллами по темам"],
  },
  {
    name: "Maestro Studija", monthlyCents: 2499, daily: 120, monthly: 1200,
    audience: ["Privātskolotājiem, kas veido savus materiālus", "For private teachers creating their own materials", "Для преподавателей, которые создают свои материалы"],
    includes: ["Viss Pro plānā", "Everything in Pro", "Всё из Pro"],
    extra: ["Saglabājami stundu komplekti un drukājamas darba lapas ar atbilžu lapu", "Reusable lesson packs and printable worksheets with answer keys", "Сохраняемые комплекты уроков и рабочие листы с ответами"],
  },
] as const satisfies readonly {
  name: string; monthlyCents: number; daily: number; monthly: number; recommended?: boolean;
  audience: LanguageCopy; includes: LanguageCopy; extra: LanguageCopy;
}[];

export function PricingSection({ plan, used, usageError }: { plan: Plan; used?: number | null; usageError?: string }) {
  const [period, setPeriod] = useState<"month" | "year">("month");
  const annual = period === "year";
  const isPro = plan === "pro";
  const { language } = useAppSession();
  const tr = (text: string) => translate(language, text);

  const copy = ([lv, en, ru]: LanguageCopy) => language === "en" ? en : language === "ru" ? ru : lv;
  const locale = language === "en" ? "en-GB" : language === "ru" ? "ru-LV" : "lv-LV";
  const number = new Intl.NumberFormat(locale);
  const price = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });

  return (
    <div className="mx-auto w-full max-w-6xl py-4 sm:py-8">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{tr("Izvēlies savu Maestro plānu")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{tr("Mācies mūziku un skolas priekšmetus ar AI atbalstu.")}</p>
      </div>

      <p className="mt-4 rounded-lg bg-muted p-3 text-center text-sm text-muted-foreground">
        {copy(["Maksas plāni ir priekšskatījums. Cenas, limiti un papildiespējas ir plānoti; maksājumi nav pieejami.", "Paid plans are a preview. Prices, limits and extra features are proposals; payment is unavailable.", "Платные планы показаны для ознакомления. Цены, лимиты и функции предварительные; оплата недоступна."])}
      </p>
      {isPro && <p className="mt-3 text-center text-sm">{copy(["Tavs pašreizējais PRO konts nemainās.", "Your existing PRO account is unchanged.", "Ваш текущий аккаунт PRO не меняется."])}</p>}

      <fieldset className="mt-5 text-center">
        <legend className="mx-auto mb-2 text-sm font-medium">{copy(["Maksājuma periods", "Billing period", "Период оплаты"])}</legend>
        <div className="inline-flex gap-1 rounded-lg bg-muted p-1">
          {([
            ["month", ["Uz mēnesi", "Monthly", "На месяц"]],
            ["year", ["Uz gadu", "Yearly", "На год"]],
          ] as const).map(([value, label]) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="billing-period"
                value={value}
                checked={period === value}
                onChange={() => setPeriod(value)}
                className="peer sr-only"
              />
              <span className="block rounded-md px-4 py-2 text-sm font-medium text-muted-foreground peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                {copy(label)}
              </span>
            </label>
          ))}
        </div>
        {annual && (
          <p className="mt-2 text-sm text-muted-foreground" role="status">
            {copy(["Viens maksājums par 12 mēnešiem. AI limiti joprojām atjaunojas katru dienu un mēnesi.", "One payment covers 12 months. AI allowances still reset daily and monthly.", "Один платёж за 12 месяцев. Лимиты ИИ по-прежнему обновляются ежедневно и ежемесячно."])}
          </p>
        )}
      </fieldset>

      <div className="mt-8 grid items-stretch gap-6 md:grid-cols-2 2xl:grid-cols-4">
        <Card className="justify-between">
          <div className="space-y-4">
            <CardHeader>
              <CardTitle className="text-lg">{tr("Bezmaksas")}</CardTitle>
              <CardDescription>{tr("Ikdienas jautājumiem")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <p>
                <span className="text-4xl font-semibold tracking-tight">0 €</span>
                <span className="text-muted-foreground"> / {tr("mēnesī")}</span>
              </p>
              {!isPro && used !== undefined && (
                <div className="space-y-1.5" role="status">
                  {used === null ? (
                    <p className="text-xs text-amber-700 dark:text-amber-300" role="alert" title={usageError}>
                      {tr("Šodienas limits")}: — / {FREE_DAILY_QUESTION_LIMIT} ({tr("neizdevās nolasīt")})
                    </p>
                  ) : (
                    <>
                      <Progress value={Math.min(100, (used / FREE_DAILY_QUESTION_LIMIT) * 100)} />
                      <p className="text-xs text-muted-foreground">
                        {tr("Šodien uzdotie jautājumi: {used}/{limit}").replace("{used}",number.format(used)).replace("{limit}",number.format(FREE_DAILY_QUESTION_LIMIT))}
                      </p>
                    </>
                  )}
                </div>
              )}
              <ul className="space-y-3 text-sm">
                {freeFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {tr(feature).replace("{n}", number.format(FREE_DAILY_QUESTION_LIMIT))}
                  </li>
                ))}
              </ul>
            </CardContent>
          </div>
          <CardFooter className="border-t-0 bg-transparent">
            <Button variant="outline" size="lg" disabled className="h-10 w-full">
              {tr(isPro ? "Bezmaksas plāns" : "Pašreizējais plāns")}
            </Button>
          </CardFooter>
        </Card>

        {paidPreviews.map((tier) => (
          <Card key={tier.name} className={("recommended" in tier && tier.recommended) ? "min-w-0 justify-between ring-2 ring-primary" : "min-w-0 justify-between"}>
            <div className="space-y-4">
              <CardHeader>
                {"recommended" in tier && tier.recommended && <Badge className="mb-1 w-fit">
                  {copy(["Pārbaudes darbiem", "For exam prep", "Для подготовки"])}
                </Badge>}
                <CardTitle className="text-lg">{tier.name}</CardTitle>
                <CardDescription>{copy(tier.audience)}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-4xl font-semibold tracking-tight">{price.format((tier.monthlyCents * (annual ? 12 : 1)) / 100)}</span>
                  <span className="text-muted-foreground">/ {annual ? copy(["gadā", "year", "год"]) : tr("mēnesī")}</span>
                </p>
                <p className="rounded-lg bg-muted px-3 py-2 text-sm font-medium">
                  {copy([`Līdz ${tier.daily} AI jautājumiem dienā · ${number.format(tier.monthly)} papildu jautājumi mēnesī`, `Up to ${tier.daily} AI questions a day · ${number.format(tier.monthly)} extra questions a month`, `До ${tier.daily} вопросов к ИИ в день · ${number.format(tier.monthly)} дополнительных вопросов в месяц`])}
                </p>
                <ul className="space-y-3 text-sm">
                  {[tier.includes, tier.extra].map((feature) => (
                    <li key={feature[0]} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {copy(feature)}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </div>
            <CardFooter className="border-t-0 bg-transparent">
              <span className="text-xs text-muted-foreground">{copy(["Plānots", "Planned", "В планах"])}</span>
            </CardFooter>
          </Card>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        {copy(["Papildu jautājumi tērējas tikai pēc 20 dienas pamatjautājumiem. Kartītes, duelis un gatavie dzirdes uzdevumi netērē AI jautājumus. Atsevišķie failu un audio ierobežojumi šajā priekšskatījumā netiek mainīti.", "The extra allowance is used only after the 20 daily base questions. Flashcards, duels and ready-made ear training do not use AI questions. Separate file and audio limits are unchanged in this preview.", "Дополнительный лимит расходуется только после 20 базовых вопросов за день. Карточки, дуэли и готовые упражнения для слуха не расходуют вопросы к ИИ. Отдельные лимиты файлов и аудио не меняются."])}
      </p>
    </div>
  );
}
