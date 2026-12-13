// Latvian music-school notation:
// https://metodiskiemateriali.lnkc.gov.lv/Uploads/2019/08/27/1566916043_8347.pdf#page=2
// https://www.lnkc.gov.lv/lv/media/145/download#page=4
const INTERVALS = {
  t1: ["tīra prīma", 0],
  m2: ["maza sekunda", 1],
  l2: ["liela sekunda", 2],
  m3: ["maza terca", 3],
  l3: ["liela terca", 4],
  pm4: ["pamazināta kvarta", 4],
  t4: ["tīra kvarta", 5],
  pl4: ["palielināta kvarta", 6],
  pm5: ["pamazināta kvinta", 6],
  t5: ["tīra kvinta", 7],
  pl5: ["palielināta kvinta", 8],
  m6: ["maza seksta", 8],
  l6: ["liela seksta", 9],
  pm7: ["pamazināta septīma", 9],
  m7: ["maza septīma", 10],
  l7: ["liela septīma", 11],
  t8: ["tīra oktāva", 12],
  pl2: ["palielināta sekunda", 3],
} as const;

export const LATVIAN_MUSIC_TERMINOLOGY_RULES = [
  "Latvijas mūzikas skolu terminoloģija: prīma, sekunda, terca, kvarta, kvinta, seksta, septīma, oktāva.",
  `Latvijas intervālu pierakstā lieto t (tīrs), m (mazs), l (liels), pm (pamazināts), pl (palielināts). Piemēri (apzīmējums = nosaukums, pustoņu skaits): ${Object.entries(INTERVALS).map(([code, [name, semitones]]) => `${code} = ${name}, ${semitones}`).join("; ")}.`,
  "Nošu burtu pierakstā Latvijas sistēmā H apzīmē si, B apzīmē si bemolu. Starptautiskajā angļu sistēmā tie ir attiecīgi B un B♭. Ja salīdzini abas sistēmas, skaidri nosauc katru un nejauc to burtus.",
  "Intervāla nosaukumu nosaki gan pēc nošu burtu attāluma (abus galapunktus ieskaitot), gan pustoņu skaita, nevis tikai pēc skanējuma. C–E ir l3, C–F♭ ir pm4; abiem vienmērīgi temperētā skaņojumā ir četri pustoņi. F–H uz augšu ir pl4, H–F uz augšu ir pm5; abi ir tritoni.",
  "Skolēna pierakstu sm4 Latvijas apzīmējumu kontekstā paskaidro kā pm4; palielinātu kvartu sauc pl4, nevis paplašinātu kvartu. Piemēros vari skaidri atzīmēt kļūdaino pierakstu kā kļūdainu. Citātus un svešu sistēmu apzīmējumus nepārraksti.",
].join(" ");

type IntervalCode = keyof typeof INTERVALS;

function foldLatvian(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

const intervalNames = new Map(
  Object.entries(INTERVALS).map(([code, [name]]) => [foldLatvian(name), code as IntervalCode]),
);

function intervalCode(input: string): IntervalCode | undefined {
  if (input === "sm4") return "pm4";
  if (Object.hasOwn(INTERVALS, input)) return input as IntervalCode;
  // Common accusative forms after “paskaidro” and “kā apzīmē”.
  const name = input
    .replace(/^(tiru|mazu|lielu|palielinatu|pamazinatu|paplasinatu|paplasinato) /, (_, adjective: string) =>
      `${adjective.replace(/[uo]$/, "a")} `)
    .replace(/(prim|sekund|terc|kvart|kvint|sekst|septim|oktav)u$/, "$1a");
  if (name === "paplasinata kvarta") return "pl4";
  return intervalNames.get(name);
}

function intervalDescription(code: IntervalCode): string {
  const [name, distance] = INTERVALS[code];
  const unit = distance === 1 ? "pustonis" : distance === 0 || distance === 10 ? "pustoņu" : "pustoņi";
  const detail = code === "pm4" ? " Piemēram, C–F♭: pēc nošu burtiem tā ir kvarta, bet pēc skanējuma vienmērīgi temperētā skaņojumā tai ir tikpat pustoņu kā lielai tercai."
    : code === "pl4" ? " Piemēram, F–H uz augšu. Tas ir viens no abiem tritona pierakstiem."
      : code === "pm5" ? " Piemēram, H–F uz augšu. Tas ir viens no abiem tritona pierakstiem."
        : "";
  return `**${code}** ir ${name} (${distance} ${unit}).${detail}`;
}

/** Answer only narrowly recognized lookup questions; leave longer prompts, quotations
 *  and code unchanged for the regular tutor. The UI can keep the user's original wording. */
export function getLatvianTerminologyReply(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 110 || /[\n\r`‹›“”„«»"<>]/u.test(trimmed)) return;
  const question = foldLatvian(trimmed).replace(/[?!.,]+$/, "").trim().replace(/\s+/g, " ");
  if (/^(?:(?:kas ir|ko nozime|paskaidro) )?tritons$/u.test(question)) {
    return "Tritons aptver trīs veselus toņus jeb sešus pustoņus. Latvijas pierakstā tas var būt **pl4** (palielināta kvarta, piemēram, F–H uz augšu) vai **pm5** (pamazināta kvinta, piemēram, H–F uz augšu). Nosaukumu nosaka pēc nošu burtiem, ne tikai pēc pustoņu skaita.";
  }
  if (/^(?:(?:ka (?:pareizi )?raksta|kurs variants ir pareizs)[: ]+)?(?:vai )?(?:pm4 (?:vai|un) sm4|sm4 (?:vai|un) pm4)(?: ir pareizi(?: uzrakstits)?)?$/u.test(question)) {
    return "Latvijas solfedžo pierakstā lieto **pm4**, nevis sm4. " + intervalDescription("pm4");
  }
  const lookup = /^(?:(kas ir|ko nozime|paskaidro|ka apzime) )?(.+)$/u.exec(question);
  if (!lookup) return;
  const [, prefix, value] = lookup;
  const target = value.replace(/ intervals$/, "");
  const code = intervalCode(target);
  if (!code) return;
  // One-letter codes like t5 and m3 can be unrelated identifiers in ordinary chat.
  if (!prefix && !target.includes(" ") && !/^(?:pm|pl|sm)[2457]$/u.test(target)) return;
  if (target === "sm4") {
    return "Latvijas solfedžo pierakstā lieto **pm4**, nevis sm4. " + intervalDescription(code);
  }
  return intervalDescription(code);
}
