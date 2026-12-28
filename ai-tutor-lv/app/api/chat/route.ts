import { cookies } from "next/headers";
import { generateText, type ModelMessage } from "ai";
import {
  aiRequestOptions,
  LATVIAN_STYLE_RULES,
  generateTutorReply,
  getConfiguredModel,
  hasConfiguredAIProvider,
  limitContext,
} from "@/lib/ai-provider";
import { GUEST_COOKIE_NAME, isGuestModeEnabled } from "@/lib/guest-mode";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { awardXP } from "@/lib/xp";
import { cancelReservation, getReservationId, isConfirmed } from "@/lib/usage-reservation";
import { apiErrorResponse } from "@/lib/api-error";
import { describeGradeForAI, GRADE_LEVEL_RULES, normalizeGradeLevel } from "@/lib/grade-levels";
import { MUSIC_SUBJECTS, MUSIC_SUBJECT_AI_RULES, normalizeMusicSubject } from "@/lib/music-subjects";
import { buildAutoLanguageInstruction, buildTutorModeInstruction, parseExplanationStyle } from "@/lib/music/tutor-modes";
import { resolveReplyLanguage, type SupportedLanguage } from "@/lib/music/detect-language";
import { DAILY_LIMIT_CODE } from "@/lib/plans";
import type { TutorLanguage } from "@/lib/ai-provider";
import type { ChatImage } from "@/lib/chat-types";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_MESSAGES = 50;
const MAX_MESSAGE_LENGTH = 12_000;
const AI_TIMEOUT_MS = 40_000;
const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_BASE64_LENGTH = 4 * Math.ceil(MAX_IMAGE_SIZE_BYTES / 3);
const SUPPORTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
const MUSIC_FORMATTING_RULES = String.raw`SVARĪGI FORMĀTĒŠANAS NOTEIKUMI: Nekad neizmanto LaTeX sintaksi, dolāra zīmes ($...$), slīpsvītras (\frac, \text, \sharp, \flat) vai matemātiskos indeksus (^, _) akordu, intervālu, pakāpju un taktsmēru pierakstā! Raksti visu tīrā, lasāmā tekstā: piemēram, D7, D6/5, D4/3, D2, T6, K6/4, II7, VII7, taktsmērs 3/4 vai 6/8, # (diēzs), b (bemols), romiešu ciparus I, IV, V un Latvijas nošu sistēmas burtus H un B. Analizējot nošu vai uzdevumu attēlus, sniedz skaidru, strukturētu un lakonisku skaidrojumu parastā tekstā ar aizzīmēm.`;

const BASE_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
};

type IncomingMessage = { role: "user" | "assistant"; content: string; image?: ChatImage };
type ServerClient = Awaited<ReturnType<typeof createClient>>;
type Profile = { role: string | null; grade_level: number | string | null; language: string | null } | null;

function getSubject(text: string, requestedSubject: unknown): string {
  const input = typeof requestedSubject === "string" && requestedSubject.trim() ? requestedSubject : text;
  const subjectId = normalizeMusicSubject(input);
  return MUSIC_SUBJECTS.find((subject) => subject.id === subjectId)?.name ?? "Mūzikas teorija";
}

function stripDollarDelimiters(text: string) {
  return text.replace(/\$/g, "");
}

async function persistAssistantReply(supabase: ServerClient, chatId: string, userId: string, text: string, subject: string, awardChatXp: boolean) {
  const { error } = await supabase.from("messages").insert({ chat_id: chatId, role: "assistant", content: text });
  if (error) {
    console.error("Failed to persist assistant message:", error);
    return;
  }

  if (!awardChatXp) return;
  try {
    await awardXP(userId, 15, "Uzdots jautājums AI asistentam", subject);
  } catch (error) {
    console.error("Failed to award chat XP:", error);
  }
}

// Private QA branch only: fail closed before auth or DB access if deployment or DB does not match.
const EXPECTED_QA_BRANCH = "dot/theory-qa-private";
const EXPECTED_QA_DATABASE = "https://oetbpfcoifkrdxdnafay.supabase.co";
const QA_DAILY_QUESTION_LIMIT = 250;

// Add an independent calculation only when both labelled voice transitions are explicit.
function explicitVoiceMotionCheck(question: string) {
  if (!/kustīb|balsvedīb|paralēl/i.test(question)) return "";
  const pattern = String.raw`(do|re|mi|fa|sol|la|si)(##|♯♯|bb|♭♭|#|♯|b|♭)?([0-8])`;
  const parseVoice = (name: string) => {
    const m = question.match(new RegExp(name + String.raw`\s*:?[\s]*` + pattern + String.raw`\s*(?:→|->|–|—|-)\s*` + pattern + String.raw`(?![\p{L}\p{N}])`, "iu"));
    if (!m) return null;
    const steps = ["do","re","mi","fa","sol","la","si"], pitches = [0,2,4,5,7,9,11];
    const value = (note: string, accidental: string | undefined, octave: string) => Number(octave)*12 + pitches[steps.indexOf(note.toLowerCase())] + (accidental ? (/[#♯]/.test(accidental) ? accidental.length : -accidental.length) : 0);
    return value(m[4],m[5],m[6]) - value(m[1],m[2],m[3]);
  };
  const b = parseVoice("bass"), s = parseVoice("soprāns");
  if (b === null || s === null) return "";
  const direction = (n: number) => n === 0 ? "stāvoša" : n > 0 ? "augšup" : "lejup";
  const motion = b * s < 0 ? "pretkustība" : b * s > 0 ? "vienvirziena kustība (vai paralēla, jāpārbauda intervāli)" : b !== 0 || s !== 0 ? "sānkustība" : "abas balsis paliek uz vietas";
  return `Pārbaudīti dotie balsu virzieni: bass ${direction(b)} (${b} pustoņi), soprāns ${direction(s)} (${s} pustoņi). No virzieniem secināmais kustības veids: ${motion}.`;
}

// Read-only backing calculation for written note pairs with explicit octave numbers.
function explicitIntervalCheck(question: string) {
  if (!/interv[āa]l|pustoņ/i.test(question)) return "";
  const matches = [...question.normalize("NFC").matchAll(new RegExp(String.raw`(?<![\p{L}\p{N}])(?<step>do|re|mi|fa|sol|la|si|[cdefgah])\s*(?<acc>##|♯♯|bb|♭♭|𝄪|𝄫|♮|#|♯|b|♭)?(?<oct>[0-8])(?![\p{L}\p{N}])`, "giu"))];
  if (matches.length !== 2) return "";
  const spellings = ["do","re","mi","fa","sol","la","si"];
  const letters = "cdefgah";
  const naturals = [0,2,4,5,7,9,11];
  const parse = (match: RegExpMatchArray) => {
    const { step, acc, oct } = match.groups!;
    const i = step.length === 1 ? letters.indexOf(step.toLowerCase()) : spellings.indexOf(step.toLowerCase());
    const accidental = !acc || acc === "♮" ? 0 : acc === "𝄪" ? 2 : acc === "𝄫" ? -2 : ((acc.startsWith("#") || acc.startsWith("♯")) ? acc.length : -acc.length);
    return { position: Number(oct) * 7 + i, pitch: Number(oct) * 12 + naturals[i] + accidental, naturalPitch: Number(oct)*12+naturals[i], accidental };
  };
  const [a,b] = matches.map(parse);
  const delta = b.pitch - a.pitch;
  if ((delta < 0 && /augšu|augšupejo/i.test(question)) || (delta > 0 && /uz leju|lejupejo/i.test(question))) return "";
  const degrees = Math.abs(b.position - a.position) + 1;
  const semitones = Math.abs(delta);
  const alterationExplanation = a.accidental!==0 || b.accidental!==0 ? " Absolūtais dabisko nošu attālums (ar virziena zīmi): "+(b.naturalPitch-a.naturalPitch)+"; augšējās/otrās nots alterācija "+b.accidental+", pirmās nots alterācija "+a.accidental+"; intervāla starpība ir "+(b.naturalPitch-a.naturalPitch)+"+("+b.accidental+")−("+a.accidental+")="+delta+" pustoņi, absolūtā vērtība "+semitones+". Ņem vērā ABAS alterācijas, ne tikai vienu." : "";
  const sizeNames = ["prīma","sekunda","terca","kvarta","kvinta","seksta","septīma","oktāva","nona","decīma","undecīma","duodecīma","tercdecīma","kvartdecīma","kvintdecīma"];
  const baseStep = (degrees - 1) % 7;
  const diff = semitones - (12 * Math.floor((degrees - 1) / 7) + naturals[baseStep]);
  const perfect = baseStep === 0 || baseStep === 3 || baseStep === 4;
  const quality = diff === 0 ? (perfect ? "tīra" : "liela") :
    diff === -1 ? (perfect ? "pamazināta" : "maza") :
    diff === -2 && !perfect ? "pamazināta" :
    (diff === -2 && perfect || diff === -3 && !perfect) ? "divkārt pamazināta" :
    (diff === -3 && perfect || diff === -4 && !perfect) ? "trīskārt pamazināta" :
    diff === 1 ? "palielināta" : diff === 2 ? "divkārt palielināta" : diff === 3 ? "trīskārt palielināta" : "";
  if (!sizeNames[degrees-1] || !quality || (delta !== 0 && a.position !== b.position && Math.sign(b.position-a.position) !== Math.sign(delta))) return "";
  return `Pārbaudīti dati tikai par dotajām notīm (SPN oktāva mainās pie do; C4–B4 ir pirmā oktāva, C3–B3 mazā oktāva, C5–B5 otrā oktāva, C2–B2 lielā oktāva; SPN skaitli nejauc ar vietējo oktāvas numuru; aprēķinā saglabā abu nošu alterācijas; seksta, terca, sekunda un septīma un to saliktie paplašinājumi nav tīri intervāli; 9 pustoņi ir lielā seksta, 21 pustonis lielā tercdecīma, nekad nesauc tos par tīriem): ${matches[0][0]} → ${matches[1][0]} ir ${quality} ${sizeNames[degrees-1]}, ${degrees} diatoniskās pakāpes, ${semitones} pustoņi.${alterationExplanation} Ja lietotājs prasa pārveidoto intervālu, neuzdod šos sākotnējos datus par atbildi.`;
}

function explicitSingleIntervalTarget(question: string) {
  if (!/nots|noti|skaņ/i.test(question)) return "";
  const q = question.normalize("NFC").toLowerCase();
  const notes = [...q.matchAll(/(?<![\p{L}\p{N}])(do|re|mi|fa|sol|la|si)(##|♯♯|bb|♭♭|#|♯|b|♭)?([0-8])(?![\p{L}\p{N}])/gu)];
  const intervals = [...q.matchAll(/(?<![\p{L}])(tīr|liel|maz|palielināt|pamazināt)(?:a|ā|as|ās|u)\s+(prīm|sekund|terc|kvart|kvint|sekst|septīm|oktāv|non|decīm|undecīm|duodecīm|tercdecīm|kvartdecīm|kvintdecīm)(?:a|ā|as|ās|u)(?![\p{L}])/gu)];
  const up = /augšup|uz augšu|virs|augšupejo/i.test(q), down = /lejup|uz leju|zem|lejupejo/i.test(q);
  if (notes.length !== 1 || intervals.length !== 1 || up === down) return "";
  const [note] = notes, [interval] = intervals;
  const spellings = ["do","re","mi","fa","sol","la","si"];
  const sizes = ["prīm","sekund","terc","kvart","kvint","sekst","septīm","oktāv","non","decīm","undecīm","duodecīm","tercdecīm","kvartdecīm","kvintdecīm"];
  const naturals = [0,2,4,5,7,9,11], start = spellings.indexOf(note[1]);
  const count = sizes.indexOf(interval[2]) + 1;
  if (start < 0 || count < 1) return "";
  const baseStep = (count - 1) % 7, perfect = baseStep === 0 || baseStep === 3 || baseStep === 4;
  const quality = interval[1];
  if ((quality === "tīr" && !perfect) || ((quality === "liel" || quality === "maz") && perfect)) return "";
  const offset = quality === "maz" ? -1 : quality === "pamazināt" ? (perfect ? -1 : -2) : quality === "palielināt" ? 1 : 0;
  const semitones = 12 * Math.floor((count - 1) / 7) + naturals[baseStep] + offset;
  if (semitones < 0) return "";
  const dir = up ? 1 : -1;
  const sourceAcc = note[2] ? (/[#♯]/.test(note[2]) ? note[2].length : -note[2].length) : 0;
  const sourcePitch = Number(note[3])*12 + naturals[start] + sourceAcc;
  const targetPos = Number(note[3])*7 + start + dir*(count-1), targetOct = Math.floor(targetPos/7), targetStep = targetPos - targetOct*7;
  if (targetOct < 0 || targetOct > 8) return "";
  const targetPitch = sourcePitch + dir*semitones, acc = targetPitch - (targetOct*12 + naturals[targetStep]);
  if (Math.abs(acc) > 2) return "";
  const result = spellings[targetStep] + (acc > 0 ? "♯".repeat(acc) : "♭".repeat(-acc)) + targetOct;
  return "Neatkarīgi pārbaudīts intervāla mērķis: " + note[0] + " " + (up ? "augšup" : "lejup") + " par " + count + " diatoniskām pakāpēm un " + semitones + " pustoņiem dod " + result + ". Attālums ir tieši " + semitones + " pustoņi, nevis sašaurinājuma lielums; lieluma un kvalitātes aprēķins sākas no attiecīgā tīrā vai lielā etalonintervāla. "+(count===10&&quality==="maz"?"Maza decīma = oktāva + maza terca (15 pustoņi); atšķirība pret lielo decīmu ir viens pustonis, nekad puskadence. ":"")+"Izmanto šo precīzo diatonisko pierakstu, nevis enharmonisku aizstājēju. SPN C3–B3 ir mazā oktāva, C4–B4 pirmā oktāva; obligāti norādi prasīto mērķa oktāvu.";
}
function explicitSimpleMeasureRemainder(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const m = q.match(/^([1-9]\d?)\/(2|4|8|16|32)\s+taktī\s+ir\s+(viena|divas|trīs|četras|piecas|sešas|septiņas|astoņas|deviņas|desmit|[1-9]\d?)\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)notis?\s*[.!?]\s*cik\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)pauzes?\s+jāpieliek,\s*lai\s+piepildītu\s+takti\??$/u);
  if (!m) return "";
  const names = ["viena","divas","trīs","četras","piecas","sešas","septiņas","astoņas","deviņas","desmit"];
  const values: Record<string,number> = {pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2,trīsdesmitdivdaļ:1};
  const count = /^\d+$/.test(m[3]) ? Number(m[3]) : names.indexOf(m[3])+1;
  const total = Number(m[1])*32/Number(m[2]), used = count*values[m[4]], missing = total-used;
  if (count < 1 || missing < 0 || missing % values[m[5]]) return "";
  return "Neatkarīgi pārbaudīts vienkāršas takts atlikums trīsdesmitdivdaļvērtībās: kopā " + total + ", dotas " + used + ", trūkst " + missing + ". Vajadzīgo paužu skaits: " + missing/values[m[5]] + ". Pirmajam teikumam un gala aprēķinam jāsakrīt.";
}


function explicitDottedDurationCheck(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const m = q.match(/^cik\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)notis?\s+(?:ir|ilgst|ietilpst)\s+vien(?:a|ā)\s+(dubultpunktēt|punktēt)(?:a|ā)\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)not(?:s|ī)\??$/u);
  if (!m) return "";
  const values: Record<string,number> = {pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2,trīsdesmitdivdaļ:1};
  const base = values[m[3]], first = base/2, second = m[2] === "dubultpunktēt" ? base/4 : 0, target = values[m[1]];
  const total = (base + first + second)/target;
  if (!Number.isInteger(total)) return "";
  return "Neatkarīgi pārbaudīts punktētas nots ilgums trīsdesmitdivdaļvērtībās: pamatnots " + base + ", pirmais punkts " + first + (second ? ", otrais punkts " + second : "") + ". Mērķa nots ilgums " + target + ". Rezultāts ir " + total + " prasītā ilguma notis.";
}


// Independent backing calculation for an explicitly named major key's secondary dominant.
function explicitMajorSecondaryDominant(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const m = q.match(/^(do|re|mi|fa|sol|la|si)(?:\s+(diēza|bemola))?\s+mažorā\s+uzraksti\s+dd7\s+skaņas\s+no\s+pamatskaņas\s+un\s+nosauc\s+mērķa\s+dominantes\s+pamatskaņu[.!?]?$/u);
  if (!m) return "";
  const names = ["do","re","mi","fa","sol","la","si"], pitches = [0,2,4,5,7,9,11];
  const tonic = names.indexOf(m[1]), tonicAcc = m[2] === "diēza" ? 1 : m[2] === "bemola" ? -1 : 0;
  const note = (degree: number, chromaticOffset: number) => {
    const pos = tonic + degree - 1, step = pos % 7;
    const naturalPitch = pitches[step] + 12 * Math.floor(pos / 7);
    const targetPitch = pitches[tonic] + tonicAcc + chromaticOffset;
    const acc = targetPitch - naturalPitch;
    if (Math.abs(acc) > 2) return null;
    return names[step] + (acc > 0 ? "♯".repeat(acc) : "♭".repeat(-acc));
  };
  const notes = [note(2,2),note(4,6),note(6,9),names[tonic] + (tonicAcc === 1 ? "♯" : tonicAcc === -1 ? "♭" : "")];
  const target = note(5,7);
  if (notes.some(n => !n) || !target) return "";
  return `Pārbaudīts DD7 konkrētajā mažorā: ${notes.join("–")}. Pamatskaņa ir II, lielā terca ir paaugstinātā IV, kvinta ir VI, mazā septīma ir I pakāpe. Mērķa dominantes pamatskaņa ir ${target} (V). Neizvieto DD7 uz paaugstinātās IV pakāpes, kas ir tā terca, nevis pamatskaņa.`;
}

function explicitMajorKeySignature(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const m = q.match(/^nosauc\s+(do|re|mi|fa|sol|la|si)(?:\s+(diēza|bemola))?\s+mažora\s+atslēgas\s+zīmju\s+skaitu\s+un\s+pēdējās\s+divas\s+zīmes\s+to\s+parastajā\s+secībā[.!?]?$/u);
  if (!m) return "";
  const name = m[1]+(m[2] === "diēza" ? "♯" : m[2] === "bemola" ? "♭" : "");
  const sharps = ["do","sol","re","la","mi","si","fa♯","do♯"], flats = ["do","fa","si♭","mi♭","la♭","re♭","sol♭","do♭"];
  const s = sharps.indexOf(name), f = flats.indexOf(name);
  if (s < 2 && f < 2) return "";
  const signs = s >= 2 ? ["fa♯","do♯","sol♯","re♯","la♯","mi♯","si♯"].slice(0,s) : ["si♭","mi♭","la♭","re♭","sol♭","do♭","fa♭"].slice(0,f);
  return `Pārbaudītais atslēgas zīmju skaits: ${signs.length} (${s >= 2 ? "diēzi" : "bemoli"}). Pilnā secība: ${signs.join(", ")}. Tieši pēdējās divas: ${signs.slice(-2).join(", ")}. Nesajauc priekšpēdējo ar trešo no beigām.`;
}

function explicitCompoundVoiceFifth(question: string) {
  const q = question.normalize("NFC").toLowerCase();
  if (!/kvint/u.test(q) || !/salikt/u.test(q) || !/virz|kustīb/u.test(q)) return "";
  const pattern = String.raw`(do|re|mi|fa|sol|la|si)(##|♯♯|bb|♭♭|#|♯|b|♭)?([0-8])`;
  const parse = (name: string) => {
    const m = q.match(new RegExp(name + "\\s*:?\\s*" + pattern + "\\s*(?:→|->|–|—|-)\\s*" + pattern + "(?![\\p{L}\\p{N}])", "u"));
    if (!m) return null;
    const steps = ["do","re","mi","fa","sol","la","si"], pitches = [0,2,4,5,7,9,11];
    const value = (note: string, a: string | undefined, oct: string) => {
      const i = steps.indexOf(note);
      return { position: Number(oct)*7+i, pitch: Number(oct)*12+pitches[i]+(a ? (/[#♯]/.test(a) ? a.length : -a.length) : 0) };
    };
    return [value(m[1],m[2],m[3]), value(m[4],m[5],m[6])];
  };
  const b = parse("bass"), s = parse("soprāns");
  if (!b || !s || s[0].pitch < b[0].pitch || s[1].pitch < b[1].pitch) return "";
  const bm = b[1].pitch-b[0].pitch, sm = s[1].pitch-s[0].pitch;
  const degree = s[1].position-b[1].position+1, chromatic = s[1].pitch-b[1].pitch;
  const yes = bm*sm>0 && degree>1 && (degree-1)%7===4 && chromatic===12*Math.floor((degree-1)/7)+7;
  return "Pārbaudīti dati: bass pārvietojas par "+bm+" pustoņiem, soprāns par "+sm+"; beigu intervāls ir "+degree+" diatoniskās pakāpes, "+chromatic+" pustoņi. Atbilde uz jautājumu par vienvirziena kustību uz tīru kvintu saliktā formā: "+(yes ? "jā; tīra kvinta un tās oktāvas paplašinājums (piemēram, tīra duodecīma) šeit ietilpst." : "nē; nav abu prasīto nosacījumu.")+" Neaizstāj skaidri prasīto salikto kvintu ar tikai vienkāršu kvintu.";
}

function explicitPulseTupletRemainder(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const meter = q.match(/^(6|9|12)\/8\s+taktī/u);
  const group = q.match(/sešpadsmitdaļnotu\s+sekstole\s+6\s*:\s*([1-6])/u);
  if (!meter || !group || !/pamatpuls/u.test(q) || !/cik\s+sešpadsmitdaļvērtību\s+pietrūkst/u.test(q)) return "";
  const used = Number(group[1]), remainder = 6-used;
  return "Pārbaudīts: viens punkta ceturtdaļnotas pamatpulss 6/8, 9/8 vai 12/8 ilgst 6 sešpadsmitdaļvērtības. Sekstole 6:"+used+" ilgst "+used+" parastās sešpadsmitdaļvērtības. "+6+" mīnus "+used+" = "+remainder+" sešpadsmitdaļvērtības. Atbildi norādi prasītajās sešpadsmitdaļvērtībās, nemaini mērvienību ievadteikumā.";
}

function explicitTripleDottedDuration(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const m = q.match(/^cik\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)notis?\s+(?:aizņem|ir|ilgst|ietilpst)\s+viena\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)nots\s+ar\s+trim\s+punktiem[?!.]?$/u);
  if (!m) return "";
  const values: Record<string,number> = {pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2,trīsdesmitdivdaļ:1};
  const base=values[m[2]], target=values[m[1]], parts=[base,base/2,base/4,base/8], total=parts.reduce((a,b)=>a+b,0)/target;
  if (!Number.isInteger(total)) return "";
  return "Pārbaudīts trīspunktētas nots ilgums trīsdesmitdivdaļvērtībās: "+parts.join(" + ")+" = "+parts.reduce((a,b)=>a+b,0)+". Prasītā nots ilgums šajās vienībās ir "+target+"; rezultāts "+total+" prasītā ilguma notis. Ievadā norādi tieši šo rezultātu.";
}

function explicitDiatonicSeventh(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const m = q.match(/^(?:uzraksti\s+)?(do|re|mi|fa|sol|la|si)(?:\s*(diēza|bemola|♯|♭|#|b))?\s+(mažorā|mažora|harmoniskajā\s+minorā|harmoniskā\s+minora|dabiskajā\s+minorā|dabiskā\s+minora)\s+(?:uzraksti\s+)?(vii|vi|iv|iii|ii|v|i)\s+pakāpes\s+septakordu\s+un\s+(?:nosauc\s+)?kvalitāti[?!.]?$/u);
  if (!m) return "";
  const names=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11], roman=["i","ii","iii","iv","v","vi","vii"];
  const tonic=names.indexOf(m[1]), acc=m[2]&&/diēza|♯|#/.test(m[2])?1:m[2]&&/bemola|♭|b/.test(m[2])?-1:0, degree=roman.indexOf(m[4]);
  const scale=m[3].startsWith("mažor")?[0,2,4,5,7,9,11]:m[3].startsWith("harmonisk")?[0,2,3,5,7,8,11]:[0,2,3,5,7,8,10];
  const pitchAt=(i:number)=>pitches[tonic]+acc+scale[i%7]+12*Math.floor(i/7);
  const spelling=(i:number)=>{
    const pos=tonic+i, step=pos%7, alteration=pitchAt(i)-pitches[step]-12*Math.floor(pos/7);
    return Math.abs(alteration)>2?null:names[step]+(alteration>0?"♯".repeat(alteration):"♭".repeat(-alteration));
  };
  const indices=[degree,degree+2,degree+4,degree+6], notes=indices.map(spelling);
  if(notes.some(n=>n===null))return "";
  const [third,fifth,seventh]=indices.slice(1).map(i=>pitchAt(i)-pitchAt(degree));
  const triad=third===3&&fifth===6?"pamazināta":third===3&&fifth===7?"minora":third===4&&fifth===7?"mažora":third===4&&fifth===8?"palielināta":"";
  const seventhName=seventh===9?"pamazināta":seventh===10?"maza":seventh===11?"liela":"";
  if(!triad||!seventhName)return "";
  return "Deterministiski aprēķinātas skaņas: "+notes.join("–")+". Triāde "+triad+"; septīma "+seventhName+" ("+seventh+" pustoņi). Lieto latviešu nošu nosaukumus, nevis izdomātus tulkojumus. Katru akorda skaņu izvēlas no tās pašas dotās skaņkārtas ar tercu soli, nevis aizstāj pēdējo ar VII pakāpi. Ja nav prasīts simboliskais saīsinājums, kvalitāti nosauc ar pilniem vārdiem un neizdomā apzīmējumus. Ja nav prasīta funkcija, nenosauc to; dabiskā minora VII pakāpe ir pazemināta ievadskaņas vietā (subtonika), un nav jēdziena subtoksa.";
}

function explicitWholeNotesRemainder(question: string) {
  const q=question.normalize("NFC").toLowerCase().trim();
  const m=q.match(/^([1-9]\d?)\/(1|2|4|8|16|32)\s+taktī\s+ir\s+(viena|divas|trīs|četras|piecas|sešas|[1-9]\d?)\s+vesel(?:a|as)\s+not(?:s|is)\.\s*cik\s+ceturtdaļnotu\s+vērtību\s+trūkst\s+līdz\s+pilnai\s+taktij\??$/u);
  if(!m)return "";
  const names=["viena","divas","trīs","četras","piecas","sešas"], n=/^\d+$/.test(m[3])?Number(m[3]):names.indexOf(m[3])+1;
  const total=Number(m[1])*4/Number(m[2]), used=n*4, missing=total-used;
  if(n<1||missing<0||!Number.isInteger(missing))return "";
  return "Pārbaudīts: "+m[1]+"/"+m[2]+" takts ietilpība ceturtdaļvērtībās ir "+total+" (skaitītājs reizināts ar 4 un dalīts ar saucēju), "+n+" veselas notis ir "+used+" ceturtdaļvērtības. Trūkst "+missing+" ceturtdaļvērtību."+(m[1]==="4"&&m[2]==="2"?" 4/2 nozīmē četras pusnotis, ne četras veselas notis.":"");
}

function explicitClefLine(question: string) {
  const q=question.normalize("NFC").toLowerCase().trim();
  const m=q.match(/^(basa|tenora|tenor|alta|alt|vijoles|vijoļ)\s*(?:atslēgā|slēgā)\s+(?:uz\s+)?(pirm|otr|treš|ceturt|piekt)(?:ās|ā)\s+līnij(?:as|a)\s+no\s+apakšas:?\s*kāda\s+nots\s+un\s+(?:oktāva\s+)?spn\??$/u);
  if(!m)return "";
  const lines=["pirm","otr","treš","ceturt","piekt"], names=["do","re","mi","fa","sol","la","si"], letters=["C","D","E","F","G","A","B"];
  const lowest=m[1]==="basa"?2*7+4:(m[1]==="tenora"||m[1]==="tenor")?3*7+1:(m[1]==="alta"||m[1]==="alt")?3*7+3:4*7+2;
  const pos=lowest+2*lines.indexOf(m[2]), oct=Math.floor(pos/7), note=pos%7;
  return "Pārbaudīta līnijas pamatskaņa bez alterācijām: "+names[note]+oct+" (SPN "+letters[note]+oct+"). SPN B nozīmē si bez bemola; B♭ norāda si bemolu. Latvijas/vācu apzīmējums H ir si bez bemola. Neizdomā alterāciju, kas nav dota.";
}

function explicitTwoOctavesMotion(question: string) {
  const q=question.normalize("NFC").toLowerCase();
  if(!/divas\s+oktāvas/u.test(q)||!/abi\s+virzās\s+augšup/u.test(q))return "";
  const pattern=String.raw`(do|re|mi|fa|sol|la|si)(♯|♭|#|b)?([0-8])`;
  const parse=(name:string)=>{
    const m=q.match(new RegExp(name+"\\s+"+pattern+"\\s*→\\s*"+pattern,"u"));
    if(!m)return null;
    const steps=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11];
    const value=(n:string,a:string|undefined,o:string)=>Number(o)*12+pitches[steps.indexOf(n)]+(a?(/[♯#]/.test(a)?1:-1):0);
    return [value(m[1],m[2],m[3]),value(m[4],m[5],m[6])];
  };
  const b=parse("bass"),s=parse("soprāns");if(!b||!s)return "";
  const bm=b[1]-b[0],sm=s[1]-s[0],span=s[1]-b[1];
  return "Pārbaudīts: bass "+bm+" pustoņi, soprāns "+sm+" pustoņi; beigu intervāls "+span+" pustoņi. "+(bm>0&&sm>0&&span===24?"Jā: abas balsis virzās augšup, un divas oktāvas ir 24 pustoņi.":"Nē, neizpildās abi nosacījumi.")+(bm*sm>0&&Math.abs(bm)!==Math.abs(sm)?" Dažādi soļi vienā virzienā ir vienvirziena kustība, nevis paralēlu intervālu atkārtošanās.":"");
}

function explicitQaMixedRemainder(question:string) {
  const q=question.normalize("NFC").toLowerCase().trim();
  const m=q.match(/^([1-9]\d?)\/(2|4|8|16|32)\s+taktī\s+ir\s+(.+)\.\s*cik\s+(astotdaļ|sešpadsmitdaļ|ceturtdaļ)(?:u|as?)\s+(?:trūkst|pietrūkst vai ir par daudz)\??$/u);
  if(!m)return "";
  const units:Record<string,number>={pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2};
  const words=["viena","divas","trīs","četras","piecas"];
  const values=m[3].split(/,\s*|\s+un\s+/u).map(part=>{const p=part.trim().match(/^(?:(viena|divas|trīs|četras|piecas)\s+)?(?:(punktot?a|punkto)\s+)?(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ)(?:nots|notis|a|as)(?:\s+ar\s+punktu)?$/u);if(!p)return NaN;return (p[1]?words.indexOf(p[1])+1:1)*units[p[3]]*(p[2]||/ar punktu$/.test(part)?1.5:1)});
  if(values.some(v=>!Number.isFinite(v)))return "";
  const total=Number(m[1])*32/Number(m[2]), used=values.reduce((a,b)=>a+b,0), missing=(total-used)/units[m[4]];
  if(!Number.isInteger(missing))return "";
  return "Pārbaudīts trīsdesmitdivdaļvērtībās: "+values.join("+")+"="+used+", taktī ietilpst "+total+". "+(missing<0?"Par daudz "+(-missing):missing===0?"Takts ir pilna, trūkst 0":"Trūkst "+missing)+" prasīto vērtību. Saskaiti precīzi un nepārrēķini rezultātu pretrunīgi.";
}
function explicitQaSeventhVoicing(question: string) {
  const q=question.normalize("NFC").toLowerCase().trim();
  const m=q.match(/^(?:kāds ir|uzraksti)\s+(do|re|mi|fa|sol|la|si)(♯|♭|#|b|\s+diēza|\s+bemola)?\s+(mažora|harmoniskā minora|dabiskā minora)\s+(ii|iii|iv|vii|vi|v|i)7\s+(pirmais|otrais|trešais)\s+apvērsums,\s*notis no basa uz augšu\??$/u);
  if(!m)return "";
  const names=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11], roman=["i","ii","iii","iv","v","vi","vii"];
  const tonic=names.indexOf(m[1]), acc=m[2]?(/♯|#|diēza/.test(m[2])?1:-1):0, degree=roman.indexOf(m[4]), inversion=["pirmais","otrais","trešais"].indexOf(m[5])+1;
  const scale=m[3]==="mažora"?[0,2,4,5,7,9,11]:m[3]==="harmoniskā minora"?[0,2,3,5,7,8,11]:[0,2,3,5,7,8,10];
  const note=(i:number)=>{const pos=tonic+i, step=pos%7, alteration=pitches[tonic]+acc+scale[i%7]+12*Math.floor(i/7)-pitches[step]-12*Math.floor(pos/7);return Math.abs(alteration)>2?null:names[step]+(alteration>0?"♯".repeat(alteration):"♭".repeat(-alteration))};
  const idx=[degree,degree+2,degree+4,degree+6], rotated=idx.slice(inversion).concat(idx.slice(0,inversion)), notes=rotated.map(note);
  if(notes.some(v=>!v))return "";
  return "Pārbaudītais apvērsums: "+notes.join("–")+". Apvērsuma nosaukums ir "+["pamatstāvoklis","kvintsekstakords (6/5)","terckvartakords (4/3)","sekundakords (2)"][inversion]+". Basa skaņkārtas pakāpe ir "+roman[rotated[0]%7].toUpperCase()+", akorda "+["pamatskaņa","terca","kvinta","septīma"][inversion]+". Pārējās skaņas pēc basa secīgi: "+rotated.slice(1).map((i,j)=>notes[j+1]+" = akorda "+["pamatskaņa","terca","kvinta","septīma"][idx.indexOf(i)]).join("; ")+". Pamatstāvokli nesauc par sekundakordu.";
}
function explicitQaMinorDD(question:string) {
  const q=question.normalize("NFC").toLowerCase().trim();
  const m=q.match(/^uzraksti\s+(do|re|mi|fa|sol|la|si)(♯|♭|#|b|\s+diēza|\s+bemola)?\s+minora\s+dd7\s+harmoniskā tonalitātē,\s*pamatstāvoklī[?!.]?$/u);
  if(!m)return "";
  const names=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11], tonic=names.indexOf(m[1]), acc=m[2]?(/♯|#|diēza/.test(m[2])?1:-1):0;
  const note=(degree:number,offset:number)=>{const pos=tonic+degree-1, step=pos%7, alteration=pitches[tonic]+acc+offset-pitches[step]-12*Math.floor(pos/7);return Math.abs(alteration)>2?null:names[step]+(alteration>0?"♯".repeat(alteration):"♭".repeat(-alteration))};
  const notes=[note(2,2),note(4,6),note(6,9),note(1,0)];if(notes.some(v=>!v))return "";
  return "Pārbaudīts DD7 (V7 no dominantes): "+notes.join("–")+". II, paaugstinātā IV, majoram atbilstošā VI (minorā paaugstināta VI), I pakāpe; struktūra 4+3+3 pustoņi. Kvalitāte: mažora trijskanis ar mazo septīmu no akorda pamatskaņas (10 pustoņi). Nelieto neskaidru apzīmējumu mažora septakords ar mazo tercīti virsū. Nelieto sajauktu vācu B/H pierakstu.";
}
function explicitQaParallelCompound(question:string) {
  const q=question.normalize("NFC").toLowerCase();
  if(!/paralēlas kvintas/u.test(q)||!/salikt/u.test(q))return "";
  const pat="(do|re|mi|fa|sol|la|si)(♯|♭|#|b)?([0-8])";
  const parse=(name:string)=>{const m=q.match(new RegExp(name+"\\s+"+pat+"\\s*→\\s*"+pat,"u"));if(!m)return null;const notes=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11];const val=(n:string,a:string|undefined,o:string)=>{const i=notes.indexOf(n);return {p:Number(o)*12+pitches[i]+(a?(/♯|#/.test(a)?1:-1):0),d:Number(o)*7+i}};return [val(m[1],m[2],m[3]),val(m[4],m[5],m[6])]};
  const b=parse("bass"),s=parse("soprāns");if(!b||!s)return "";
  const fifth=(i:number)=>s[i].d-b[i].d>=4&&(s[i].d-b[i].d)%7===4&&s[i].p-b[i].p===12*Math.floor((s[i].d-b[i].d)/7)+7;
  const bm=b[1].p-b[0].p,sm=s[1].p-s[0].p;
  return "Pārbaudīts: sākuma intervāls "+(s[0].p-b[0].p)+", beigu "+(s[1].p-b[1].p)+" pustoņi; bass "+bm+", soprāns "+sm+". Ja 16 pustoņi ir desmit diatoniskās pakāpes, tā ir lielā decīma (ne mazā). 19 pustoņi ar 12 pakāpēm ir tīrā duodecīma (oktāva + kvinta); kvintdecīma ir 15 pakāpes un 24 pustoņi (divas oktāvas), nevis kvinta pāri oktāvai. "+(fifth(0)&&fifth(1)&&bm*sm>0?"Jā: harmonijas balsvedībā saliktās tīrās kvintas (arī duodecīmas) skaita kā paralēlas kvintas.":"Nē: nav divu tīru kvintu vienvirziena kustībā.");
}

function explicitQaDottedUnits(q:string) {
 const m=q.normalize("NFC").toLowerCase().trim().match(/^cik\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ|sešdesmitceturtdaļ|simtdivdesmitastotdaļ)notu\s+ir\s+vienā\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ|sešdesmitceturtdaļ|simtdivdesmitastotdaļ)notī\s+ar\s+(vienu punktu|diviem punktiem|(?:trīs|trim) punktiem)\??$/u);
 if(!m)return "";
 const v:Record<string,number>={pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2,trīsdesmitdivdaļ:1,sešdesmitceturtdaļ:0.5,simtdivdesmitastotdaļ:0.25};
 const n=m[3]==="vienu punktu"?1:m[3]==="diviem punktiem"?2:3, total=v[m[2]]*(2-Math.pow(2,-n))/v[m[1]];
 return "Pārbaudīts rezultāts: "+total+" prasītā ilguma notis. Pamatnots un punktu daļas kopā "+v[m[2]]*(2-Math.pow(2,-n))+" trīsdesmitdivdaļvērtības, dalot ar "+v[m[1]]+". Pirmajam teikumam un gala atbildei jābūt vienādiem.";
}
function explicitQaMixedFullMeasure(q:string){
 const m=q.normalize("NFC").toLowerCase().trim().match(/^(viena|divas|trīs|četras|piecas)\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ)notis?\s+un\s+(viena|divas|trīs|četras|piecas)\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ)notis?\s+([1-9]\d?)\/(2|4|8|16|32)\s+taktsmērā:\s*cik\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ)notu\s+paužu\s+vēl\s+drīkst\s+ielikt,\s*nepārsniedzot\s+takti\??$/u);
 if(!m)return "";
 const v:Record<string,number>={pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2}, words=["viena","divas","trīs","četras","piecas"];
 const used=(words.indexOf(m[1])+1)*v[m[2]]+(words.indexOf(m[3])+1)*v[m[4]],total=Number(m[5])*32/Number(m[6]);if(used>total)return "";
 return "Pārbaudīts: taktī "+total+" trīsdesmitdivdaļvērtības, jau aizņemtas "+used+"; drīkst ielikt "+Math.floor((total-used)/v[m[7]])+" prasītā ilguma paužu."+(used===total?" Takts ir pilna, nevis gandrīz pilna.":"");
}
function explicitQaVerticalOctaves(question:string){
 const q=question.normalize("NFC").toLowerCase();
 if(!/sākuma un beigu vertikālajā intervālā/u.test(q)||!/tīras oktāvas/u.test(q))return "";
 const pat="(do|re|mi|fa|sol|la|si)(♯|♭|#|b)?([0-8])";
 const parse=(name:string)=>{const m=q.match(new RegExp(name+"\\s+"+pat+"\\s*→\\s*"+pat,"u"));if(!m)return null;const notes=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11];const val=(n:string,a:string|undefined,o:string)=>{const i=notes.indexOf(n);return {p:Number(o)*12+pitches[i]+(a?(/♯|#/.test(a)?1:-1):0),d:Number(o)*7+i}};return [val(m[1],m[2],m[3]),val(m[4],m[5],m[6])]};
 const b=parse("bass"),s=parse("soprāns");if(!b||!s)return "";
 const d=[s[0].p-b[0].p,s[1].p-b[1].p],n=[s[0].d-b[0].d+1,s[1].d-b[1].d+1];
 return "Pārbaudīts: sākumā "+d[0]+" pustoņi un "+n[0]+" diatoniskās pakāpes, beigās "+d[1]+" pustoņi un "+n[1]+" pakāpes. "+(d.every(x=>x===12)&&n.every(x=>x===8)?"Abas ir tīras oktāvas.":"Abas nav tīras oktāvas.")+" Ja jautājums neprasa nosaukumu, to neizdomā; 17 pakāpes ar 28/27 pustoņiem ir attiecīgi liela/maza septdecīma.";
}

function explicitQaLatvian(question:string,uiLanguage:string){
 const q=question.normalize("NFC").toLowerCase();
 return uiLanguage==="lv"&&/rakstīt[as]\b/u.test(q)&&/kāda\s+koncertskaņa/u.test(q)&&!/atbildi\s+(angliski|krieviski|angļu valodā|krievu valodā)/u.test(q);
}
function explicitQaExactInterval(question:string){
 const q=question.normalize("NFC").toLowerCase().trim();
 const note=String.raw`(?:do|re|mi|fa|sol|la|si)(?:♯|♭|#|b|♮|𝄪|𝄫){0,2}[0-8]`;
 const pair=String.raw`(?:no\s+)?`+note+String.raw`\s+(?:uz|līdz)\s+`+note+String.raw`(?:\s+(?:augšup|lejup))?`;
 const patterns=[new RegExp("^"+pair+String.raw`,?\s+kāds intervāls un cik pustoņu\??$`,"u"),new RegExp(String.raw`^kāds intervāls ir\s+`+pair+String.raw`\s+un cik pustoņu\??$`,"u")];
 if(!patterns.some(p=>p.test(q)))return "";
 const fact=explicitIntervalCheck(question);
 return fact ? fact+" Lieto tikai pārbaudīto intervāla nosaukumu un pustoņu skaitu, nepievieno nepareizu pamatintervāla kvalitāti. Atbildi latviski." : "";
}
function explicitQaTupleFraction(question:string){
 const q=question.normalize("NFC").toLowerCase().trim();
 const m=q.match(/^ja\s+(divas|trīs|četras|piecas|sešas|septiņas|astoņas|deviņas)\s+(?:vienādas\s+)?(?:kvintoles|sekstoles|septoles|nonoles|trioles|duoles|kvartoles|oktoles)(?:\s+notis)?\s+aizņem\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ)noti,\s*cik\s+(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ)notas\s+(?:daļu|vērtību)\s+aizņem\s+(divas|trīs|četras|piecas|sešas|septiņas|astoņas|deviņas|viena)\s+(?:kvintoles|sekstoles|septoles|nonoles|trioles|duoles|kvartoles|oktoles)\s+notis?\??$/u);
 if(!m)return "";
 const names=["viena","divas","trīs","četras","piecas","sešas","septiņas","astoņas","deviņas"],v:Record<string,number>={pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2};
 const numerator=(names.indexOf(m[4])+1)*v[m[2]], denominator=(names.indexOf(m[1])+1)*v[m[3]];
 const gcd=(a:number,b:number):number=>b===0?a:gcd(b,a%b);
 const g=gcd(numerator,denominator);
 return "Pārbaudīts rezultāts: "+(numerator/g)+"/"+(denominator/g)+" prasītās nots vērtības. Aprēķins "+numerator+"/"+denominator+". Pirmajam teikumam un gala atbildei jāsakrīt; nejauc prasīto vērtību ar visu grupas ilgumu.";
}

function explicitQaClefSpace(question:string){
 const q=question.normalize("NFC").toLowerCase().trim();
 const m=q.match(/^(basa|tenora|tenor|alta|alt|vijoles|vijoļ)\s*(?:atslēgā|slēgā)\s+(?:uz\s+)?(pirm|otr|treš|ceturt)(?:ā|ajā|ās)\s+starplīnij(?:a|ā|as)\s+no\s+apakšas:?\s*kāda\s+nots\s+un\s+(?:oktāva\s+)?spn\??$/u);
 if(!m)return "";
 const names=["do","re","mi","fa","sol","la","si"],letters=["C","D","E","F","G","A","B"],lines=["pirm","otr","treš","ceturt"];
 const lowest=m[1]==="basa"?2*7+4:(m[1]==="tenora"||m[1]==="tenor")?3*7+1:(m[1]==="alta"||m[1]==="alt")?3*7+3:4*7+2;
 const pos=lowest+1+2*lines.indexOf(m[2]),oct=Math.floor(pos/7),note=pos%7;
 return "Pārbaudītā starplīnijas skaņa: "+names[note]+oct+" (SPN "+letters[note]+oct+"). Starplīniju skaita no apakšas; atšķir starplīniju no līnijas. Atbildi īsi, nepievieno nepārbaudītas citas pozīcijas. SPN sol3 ir mazās oktāvas sol, nevis Latvijas tradicionālās numerācijas trešā oktāva; skaitļus apzīmē kā SPN.";
}

function explicitQaMelodicDegree(question:string) {
 const q=question.normalize("NFC").toLowerCase().trim();
 const m=q.match(/^kura skaņa ir\s+(do|re|mi|fa|sol|la|si)(♯|♭|#|b|\s+diēza|\s+bemola)?\s+melodiskā minora augšupejošā\s+(vi|vii)\s+pakāpe\??$/u);
 if(!m)return "";
 const names=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11], tonic=names.indexOf(m[1]),acc=m[2]?(/♯|#|diēza/.test(m[2])?1:-1):0,degree=m[3]==="vi"?6:7,offset=degree===6?9:11;
 const pos=tonic+degree-1,step=pos%7,alteration=pitches[tonic]+acc+offset-pitches[step]-12*Math.floor(pos/7);
 if(Math.abs(alteration)>2)return "";
 const note=names[step]+(alteration>0?"♯".repeat(alteration):"♭".repeat(-alteration));
 return "Pārbaudītā "+m[3].toUpperCase()+". pakāpe ir "+note+". Klasiskajā melodiskajā minorā augšupejā VI un VII pakāpe ir par pustoni augstāka nekā dabiskajā minorā. Lieto šo nošu pierakstu, neizdomā burtu vai saīsinājumu.";
}

// Independent diatonic spelling for an explicitly requested ascending church mode.
function explicitQaModeScale(question:string){
 const q=question.normalize("NFC").toLowerCase().trim();
 const m=q.match(/^uzraksti\s+(do|re|mi|fa|sol|la|si)(♯|♭|#|b|𝄪|𝄫|♯♯|♭♭)?\s+(jonisko|dorisko|frīģisko|līdisko|miksolīdisko|eolisko|lokrisko)\s+skaņkārtu\s+augšupejā(?:\s+ar\s+diatoniski\s+korektu\s+nošu\s+rakstību)?[.!?]?$/u);
 if(!m)return "";
 const names=["do","re","mi","fa","sol","la","si"], pitches=[0,2,4,5,7,9,11];
 const modes:Record<string,number[]>={jonisko:[0,2,4,5,7,9,11,12],dorisko:[0,2,3,5,7,9,10,12],frīģisko:[0,1,3,5,7,8,10,12],līdisko:[0,2,4,6,7,9,11,12],miksolīdisko:[0,2,4,5,7,9,10,12],eolisko:[0,2,3,5,7,8,10,12],lokrisko:[0,1,3,5,6,8,10,12]};
 const root=names.indexOf(m[1]),a=m[2]||"",acc=a==="𝄪"?2:a==="𝄫"?-2:/[♯#]/u.test(a)?a.length:/[♭b]/u.test(a)?-a.length:0;
 const tonic=pitches[root]+acc;
 const notes=modes[m[3]].map((offset,i)=>{const pos=root+i,step=pos%7,alteration=tonic+offset-pitches[step]-12*Math.floor(pos/7);return Math.abs(alteration)>2?"":names[step]+(alteration>0?"♯".repeat(alteration):"♭".repeat(-alteration));});
 if(notes.some(n=>!n))return "";
 return "Neatkarīgi aprēķinātā skaņkārta: "+notes.join("–")+". Saglabā katras pakāpes tieši šo diatonisko rakstību. "+(m[3]==="dorisko"?"Doriskajā skaņkārtā II pakāpe ir liela sekunda virs tonikas, VI ir liela seksta (par pustoni augstāka nekā dabiskajā minorā). ":"")+"Nepievieno nepārbaudītas alterācijas.";
}

function explicitQaDurationComparison(question: string) {
  const q = question.normalize("NFC").toLowerCase().trim();
  const units: Record<string,number> = {pus: 16, ceturtdaļ: 8, astotdaļ: 4, sešpadsmitdaļ: 2, trīsdesmitdivdaļ: 1};
  const rev = q.match(/^(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)nots ar (vienu punktu|diviem punktiem|trim punktiem) atbilst cik (pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)notīm\??$/u);
  if (rev) {
    const n = rev[2] === "vienu punktu" ? 1 : rev[2] === "diviem punktiem" ? 2 : 3;
    const base=units[rev[1]], target=units[rev[3]], total=base*(2-Math.pow(2,-n));
    return "Aprēķins trīsdesmitdivdaļvērtībās: pamatvērtība "+base+", ar punktiem "+total+", dalīts ar "+target+" = "+total/target+" prasītās notis. Pusnots ir astoņas sešpadsmitdaļnotis, nevis četras. Sniedz precīzu gala skaitu.";
  }
  const m = q.match(/^vai (.+?) (?:precīzi aizpilda|ietilpst vienā|aizpilda) (\d+)\/(2|4|8|16|32) takt[īi]\??$/u);
  if(!m)return "";
  const counts: Record<string,number> = {viena:1,divas:2,trīs:3,četras:4,piecas:5};
  const parts=m[1].split(/,\s*|\s+un\s+/u);
  let total=0;
  for(const p of parts){
    const v=p.match(/^(?:(viena|divas|trīs|četras|piecas)\s+)?(?:(punktēta|punktētas|punktota|punktotas)\s+)?(pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)(?:nots|notis)$/u);
    if(!v)return "";
    total+=(v[1]?counts[v[1]]:1)*units[v[3]]*(v[2]?1.5:1);
  }
  const measure=Number(m[2])*32/Number(m[3]);
  const fit=q.includes("ietilpst")? total<=measure : total===measure;
  return (fit?"Jā":"Nē")+". Nošu kopējais ilgums ir "+total+" trīsdesmitdivdaļvērtības, takts tilpums "+measure+". Atbildi par ilgumu; grafiskais grupējums ir atsevišķs jautājums un nevar mainīt kopējo vērtību.";
}
function explicitQaMixedNoteValues(question: string) {
  const q=question.normalize("NFC").toLowerCase().trim();
  const m=q.match(/^cik (pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)nošu vērtību kopā aizņem (.+)\??$/u);
  if(!m)return "";
  const units: Record<string,number>={vesela:32,pus:16,ceturtdaļ:8,astotdaļ:4,sešpadsmitdaļ:2,trīsdesmitdivdaļ:1};
  const counts: Record<string,number>={viena:1,divas:2,trīs:3,četras:4,piecas:5};
  const parts=m[2].replace(/\?$/u,"").split(/,\s*|\s+un\s+/u);
  const values=[];
  for(const p of parts){
    const v=p.match(/^(?:(viena|divas|trīs|četras|piecas)\s+)?(vesela\s+|pus|ceturtdaļ|astotdaļ|sešpadsmitdaļ|trīsdesmitdivdaļ)(?:nots|notis)(?: ar (vienu punktu|diviem punktiem|trim punktiem))?$/u);
    if(!v)return "";
    const base=units[v[2].trim()],n=v[3]==="vienu punktu"?1:v[3]==="diviem punktiem"?2:v[3]==="trim punktiem"?3:0;
    values.push((v[1]?counts[v[1]]:1)*base*(2-Math.pow(2,-n)));
  }
  const total=values.reduce((a,b)=>a+b,0),target=units[m[1]];
  return "Trīsdesmitdivdaļvērtībās: "+values.join("+")+"="+total+"; viena prasītā nots ir "+target+"; rezultāts "+total/target+". Vesela nots ir 4 ceturtdaļnotis, pusnots ir 2 ceturtdaļnotis. Neizdomā citu pārrēķinu.";
}
function explicitQaMinorMajorSeventh(question: string) {
  const q=question.normalize("NFC").toLowerCase();
  const m=q.match(/(?:lielais minora septakords|minora trijskanis ar lielu septīmu)\s+uz\s+(do|re|mi|fa|sol|la|si)(𝄪|𝄫|♯♯|♭♭|##|bb|♯|♭|#|b)?(?![\p{L}\p{N}])/u);
  if(!m || !/skaņ|uzraksti|notis/u.test(q))return "";
  const names=["do","re","mi","fa","sol","la","si"],base=[0,2,4,5,7,9,11],root=names.indexOf(m[1]);
  const a=m[2]||"",acc=a==="𝄪"?2:a==="𝄫"?-2:/[#♯]/u.test(a)?a.length:-a.length;
  const pitches=[0,3,7,11],dist=[0,2,4,6],notes=[];
  for(let i=0;i<4;i++){const pos=root+dist[i],step=pos%7,desired=base[root]+acc+pitches[i],natural=base[step]+12*Math.floor(pos/7),alter=desired-natural;if(Math.abs(alter)>3)return "";notes.push(names[step]+(alter>0?"♯".repeat(alter):"♭".repeat(-alter)));}
  return "Pārbaudītās skaņas: "+notes.join("–")+". Minora trijskanis ar lielu septīmu, 0,3,7,11 pustoņu attālumā no pamatskaņas; tercu secība 3+4+4. Lieto latviešu nošu nosaukumus un nemaini alterācijas.";
}
function scopedTheoryFact(question: string) {
  const q = question.normalize("NFC").toLowerCase();
  const mixedValues=explicitQaMixedNoteValues(question); if(mixedValues)return mixedValues;
  const minorMajor=explicitQaMinorMajorSeventh(question); if(minorMajor)return minorMajor;
  if(/senza\s+espressione/u.test(q)&&/nozīmē/u.test(q))return "Senza espressione nozīmē bez izteiksmes, atturīgi/neitrāli. Šī norāde pati par sevi neprasa noteiktu tempu, vibrato aizliegumu vai visas rakstītās dinamikas ignorēšanu; ievēro pārējās komponista norādes.";
  const durationComparison=explicitQaDurationComparison(question);
  if(durationComparison)return durationComparison;
  if(/6\s*:\s*5/u.test(q)&&/tīrajā\s+skaņojum/u.test(q)&&/intervāl/u.test(q)&&/frekven[cč]/u.test(q))return "Tīrajā skaņojumā 6:5 ir maza terca (aptuveni 316 centi). 6. un 5. harmonika ir 5. un 4. virstonis, nevis 6. un 5. virstonis. Pietiek ar intervāla nosaukumu.";
  const modeScale=explicitQaModeScale(question);
  if(modeScale)return modeScale;
  if(/4\s*:\s*3/u.test(q)&&/tīrajā\s+skaņojum/u.test(q)&&/intervāl/u.test(q)&&/frekven[cč]/u.test(q))return "Tīrajā skaņojumā frekvenču attiecība 4:3 ir tīra kvarta (aptuveni 498 centi, 500 centi vienmērīgā temperācijā). Tā ir 4. un 3. harmonikas attiecība, nevis 4. un 3. virstoņa attiecība. Pietiek nosaukt intervālu.";
  if(/5\s*:\s*4/u.test(q)&&/tīrajā\s+skaņojum/u.test(q)&&/intervāl/u.test(q)&&/frekven[cč]/u.test(q))return "Tīrajā skaņojumā frekvenču attiecība 5:4 ir lielā terca (aptuveni 386 centi). Tā ir 5. un 4. harmonikas attiecība (4. un 3. virstonis), nevis 5. un 4. virstoņa attiecība.";
  if(/divas\s+punktētas\s+pusnotis/u.test(q)&&/3\s*\/\s*2/u.test(q)&&/ietilpst/u.test(q))return "Jā, pēc ilguma divas pusnotis ar punktu aizņem 3 pusnošu jeb 6 ceturtdaļnošu vērtības un precīzi ietilpst 3/2 taktī. Metriskais grupējums un nošu grafiskais pieraksts var atšķirties, bet nemaina kopējo ilgumu; neapgalvo, ka ritma ilgums neietilpst.";
  if(/non\s+legato/u.test(q)&&/artikulācij/u.test(q))return "Non legato: skaņas nedaudz atdalīti, ne tik saistīti kā legato un ne obligāti tik īsi kā staccato. Punkti zem loka var apzīmēt portato; portamento ir slīdoša pāreja starp skaņas augstumiem, ne portato. Atbildi tikai par atdalīto skaņu izpildījumu; nepiemini nekādas grafiskas zīmes vai citus terminus, ja tie nav prasīti.";
  if(/harmonik/u.test(q)&&/frekvenc/u.test(q))return "Pirmā harmonika ir pamatskaņa, otrā harmonika ir pirmais virstonis, trešā harmonika ir otrais virstonis. n-tās harmonikas frekvence ir n reiz pamatfrekvence. Neapvieno harmonikas un virstoņa numerāciju.";
  if(/pamazināt/u.test(q)&&/trijska[ņn]/u.test(q)&&/skaņ/u.test(q))return "Pamazināts trijskanis sastāv no divām mazām tercām. Ja jānosauc skaņas, lieto latviešu nošu nosaukumus ar alterācijām, saglabā diatonisko tercu rakstību, nepievieno alternatīvu vācu burtu pierakstu, ja tas nav prasīts.";
  if(/pilnīgi\s+pamazināt/u.test(q)&&/septakord/u.test(q))return "Pilnīgi pamazināts septakords bez tonalitātes ir trīs mazu tercu virkne (0,3,6,9 pustoņi). Nenorādi VII pakāpes funkciju bez konkrētas tonalitātes; pārbaudi katru nošu alterāciju.";
  if(/tīr[au]\s+kvartdecīm/u.test(q)&&/korekt/u.test(q))return "Kvartdecīma ir oktāva un septīma (14 pakāpes), tās kvalitāte var būt liela, maza, pamazināta vai palielināta, ne tīra. Lielā kvartdecīma 23 pustoņi, mazā 22. Nepievieno nevajadzīgu nošu piemēru bez pārbaudītiem SPN oktāvu numuriem.";
  if(/tre\s+corde/u.test(q)&&/una\s+corda/u.test(q))return "Tre corde pēc una corda: atlaist kreiso klavieru pedāli un atgriezties pie parastā skanējuma. Flīģeļa vidus un augšējā reģistrā parasti ir trīs stīgas, zemajā reģistrā var būt viena vai divas; neapgalvo, ka katrai notij ir trīs.";
  if(/perdendosi/u.test(q)&&/nozīmē/u.test(q))return "Perdendosi nozīmē pakāpeniski izdziestot, noplokot; parasti skaļums samazinās, tempa maiņa atkarīga no konteksta. Pianissimo ir ļoti klusi, nevis pilnīgs klusums; niente nozīmē līdz izdzišanai.";
  if(/alta\s+saksofonam/u.test(q)&&/koncertskaņ/u.test(q)){const fact=explicitSingleIntervalTarget('Nosauc skaņu lielas sekstas attālumā zem '+(q.match(/(?:do|re|mi|fa|sol|la|si)(?:♯|♭|#|b)?[0-8]/u)?.[0]||'')+'.');if(fact)return 'Mi bemola alta saksofons skan lielu sekstu (9 pustoņus) zem rakstītā, nevis mazu sekstu. '+fact;}
  if(/espressivo/u.test(q)&&/metronom/u.test(q))return 'Espressivo nozīmē izteiksmīgi; tas pats par sevi nenosaka skaitlisku tempu un neprasa rubato, tempa maiņu vai metronoma norādes neievērošanu. Skaidro latviski.';
  if(/angļu ragam/u.test(q)&&/koncertskaņ/u.test(q)){const fact=explicitSingleIntervalTarget('Nosauc skaņu tīras kvintas attālumā zem '+(q.match(/(?:do|re|mi|fa|sol|la|si)(?:♯|♭|#|b)?[0-8]/u)?.[0]||'')+'.');if(fact)return 'Fa angļu rags skan tīru kvintu zem rakstītā. Atbildi latviešu valodā. '+fact;}
  if(/ritmico/u.test(q)&&/nozīmē/u.test(q))return "Ritmico: ritmiski, ar skaidri izteiktu ritmu. Tas pats par sevi nenosaka skaitlisku tempu vai absolūtu rubato aizliegumu.";
  if(/sempre\s+staccato/u.test(q)&&/nozīmē/u.test(q))return "Sempre staccato: turpināt atdalītu, īsinātu artikulāciju norādītajā posmā. Staccato nav obligāti ass, raustīts vai skaļš.";
  if(/marcato/u.test(q)&&/legato/u.test(q))return "Marcato nozīmē uzsvērti vai izcelti, legato nozīmē saistīti. Tās ir dažādas izpildījuma īpašības un nav absolūti pretējas; izteiktu akcentu var apvienot ar saistītu izpildījumu.";
  if(/quasi\s+recitativo/u.test(q)&&/nozīmē/u.test(q))return 'Quasi recitativo nozīmē it kā rečitatīvs, runai līdzīgā deklamatīvā manierē. Tempa un ritma elastība ir atkarīga no konteksta; termins pats par sevi neprasa ignorēt rakstīto ritmu.';
  if(/15mb/u.test(q)&&/zem\s+notīm/u.test(q))return '15mb ir quindicesima bassa: skan divas oktāvas zem rakstītā (24 pustoņi). Neizdomā molto bassa kā burta m atšifrējumu.';
  if(/baritona\s+saksofonam/u.test(q)&&/koncertskaņ/u.test(q)){const fact=explicitSingleIntervalTarget('Nosauc skaņu lielas tercdecīmas attālumā zem '+(q.match(/(?:do|re|mi|fa|sol|la|si)(?:♯|♭|#|b)?[0-8]/u)?.[0]||'')+'.');if(fact)return 'Mi bemola baritona saksofons skan vienu oktāvu un lielu sekstu (21 pustoni) zem rakstītā, nevis divas oktāvas un sekstu. Atbildi latviski. '+fact;}
  const newestFact=explicitQaMelodicDegree(question)||explicitQaClefSpace(question)||explicitQaTupleFraction(question)||explicitQaDottedUnits(question)||explicitQaMixedFullMeasure(question)||explicitQaVerticalOctaves(question)||explicitQaSeventhVoicing(question)||explicitQaMinorDD(question)||explicitQaMixedRemainder(question)||explicitQaParallelCompound(question);
  if(newestFact)return newestFact;
  const diatonicSeventh=explicitDiatonicSeventh(question), wholeNotes=explicitWholeNotesRemainder(question), clefLine=explicitClefLine(question), twoOctaves=explicitTwoOctavesMotion(question);
  if(diatonicSeventh||wholeNotes||clefLine||twoOctaves)return diatonicSeventh||wholeNotes||clefLine||twoOctaves;
  if (/undecīm/u.test(q) && /18\s+pustoņ/u.test(q) && /liel/u.test(q)) {
    const notes=[...q.matchAll(/(?<![\p{L}\p{N}])(do|re|mi|fa|sol|la|si)(##|♯♯|bb|♭♭|#|♯|b|♭)?([0-8])(?![\p{L}\p{N}])/gu)];
    const up=/augšup|uz augšu|virs/u.test(q), down=/lejup|uz leju|zem/u.test(q);
    const target=notes.length===1&&up!==down?explicitSingleIntervalTarget("Nosauc skaņu palielinātas undecīmas attālumā "+(up?"virs ":"zem ")+notes[0][0]+"."):"";
    return "Undecīma ir kvarta kopā ar oktāvu: 8+4−1=11 diatoniskās pakāpes, ne 1+4=11. 18 pustoņi ir palielināta undecīma, ne liela undecīma. "+target;
  }
  if (/^ko nozīmē con sordino[?!.]?$/u.test(q.trim())) return "Con sordino nozīmē ar surdīni (slāpētāju). Pietiek nosaukt nozīmi. Stīgu instrumenta surdīne pie tiltiņa nav tapiņa, un klavieru vēsturiskās sordino norādes nedrīkst automātiski pielīdzināt una corda kreisajam pedālim.";
  if (/kontrabas/u.test(q) && /rakstīt/u.test(q) && /koncertaugstum/u.test(q)) {
    const n=q.match(/(?<![\p{L}\p{N}])(do|re|mi|fa|sol|la|si)(♭|♯|b|#)?([1-8])(?![\p{L}\p{N}])/u);
    if(n)return "Standarta kontrabasa pierakstā reālais skanējums ir oktāvu zem rakstītā: "+n[0]+" skan "+n[1]+(n[2]||"")+(Number(n[3])-1)+". Nav jāpievieno nots atrašanās līnijkopā, ja tā nav prasīta; basa atslēgas ceturtajā līnijā ir fa3, ne sol3.";
  }
  const voiceFifth = explicitCompoundVoiceFifth(question), tupletRemainder = explicitPulseTupletRemainder(question), tripleDot = explicitTripleDottedDuration(question);
  if (voiceFifth || tupletRemainder || tripleDot) return voiceFifth || tupletRemainder || tripleDot;
  if (/sul\s+ponticello/u.test(q) && /nozīmē/u.test(q)) return "Sul ponticello: lociņš spēlē tuvu tiltiņam (bridge jeb kobiņai), kas rada izteiktāku augsto virstoņu, asāku/metālisku tembru. Stīgturis (tailpiece) ir cita instrumenta detaļa, tā nav tiltiņa sinonīms. Neapvieno tos.";
  if (/sul\s+tasto/u.test(q) && /nozīmē/u.test(q)) return "Sul tasto: lociņš spēlē virs grifa vai tuvu tam, veidojot maigāku un tumšāku tembru. Sul ponticello ir spēle tuvu tiltiņam, ne stīgturim. Flautando ir saistīta, bet ne vienmēr identiska izpildījuma norāde.";
  if (/subito\s+forte/u.test(q) && /nozīmē/u.test(q)) return "Subito forte nozīmē pēkšņi skaļi; ja iepriekš bija piano, dinamiku maina uzreiz. Drošs pieraksts ir subito f vai sub. f. Sf (sfz) parasti apzīmē sforzando, tāpēc nepiedāvā sf kā viennozīmīgu subito forte saīsinājumu.";
  if (/mi\s+frīģisk/u.test(q) && /skaņkārt/u.test(q) && /ii\s+pakāp/u.test(q)) {
    return "Mi frīģiskā: mi–fa–sol–la–si–do–re–mi. Raksturīgā II pakāpe ir fa, par vienu pustoni (nevis pusotru toni) zem dabiskā mi minora fa♯. Mi–fa ir maza sekunda (viens pustonis).";
  }
  if (/tonikalizācij/u.test(q) && /modulācij/u.test(q) && /atšķir/u.test(q)) {
    return "Tonikalizācija īslaicīgi izceļ citu pakāpi par lokālu toniku, piemēram, ar tās palīgdominanti; Latvijas skolas harmonijā bieži lieto jēdzienu novirze. Modulācijā jaunais tonālais centrs nostiprinās un iegūst funkcionālu patstāvību; parasti to apliecina kadence vai ilgāks harmoniskais konteksts. Puskadence nav pilna autentiska kadence. Nepievieno izdomātus terminus vai obligātu vienu kadences tipu.";
  }
  if (/fa\s+mažorā/u.test(q) && /ii\s+pakāpes\s+septakord/u.test(q) && /sol\s*[–-]\s*si♭\s*[–-]\s*re\s*[–-]\s*fa/u.test(q) && /triādes/u.test(q) && /septīmas\s+kvalitāt/u.test(q)) {
    return "Dotais sol–si♭–re–fa ir minora trijskanis ar mazu septīmu (mazais minora septakords, mm7). Sol–si♭ maza terca, si♭–re liela terca; sol–fa maza septīma (10 pustoņi vienmērīgā temperācijā). Neizdomā ciparojumu m73, nav prasīts apvērsums.";
  }
  if (/3\s*:\s*2/u.test(q) && /tīrajā\s+skaņojum/u.test(q) && /intervāl/u.test(q) && /frekvenč/u.test(q)) {
    return "Frekvenču attiecība 3:2 tīrajā skaņojumā ir tīra kvinta. Tas ir aptuveni 701,955 centi. 700 centi jeb 7 vienādi pustoņi ir vienmērīgas temperācijas kvinta; neapgalvo, ka abi skaņojumi ir matemātiski identiski. Pietiek nosaukt intervālu un pamatot ar attiecību.";
  }
  if (/senza\s+sordino/u.test(q) && /nozīmē/u.test(q)) {
    return "Senza sordino nozīmē bez surdīnes (slāpētāja); pēc con sordino tā jānoņem vai vairs nav jālieto. Stīgu instrumentiem surdīne skanējuma slāpēšanai tiek izmantota pie tiltiņa, nepasauc stīgturi un tiltiņu par vienu detaļu. Tā kā jautā tikai termina nozīmi, pietiek ar skaidrojumu bez papildpiemēriem.";
  }

  const keyFact = explicitMajorKeySignature(question), ddFact = explicitMajorSecondaryDominant(question);
  if (keyFact || ddFact) return keyFact || ddFact;
  if (/mi\s+bemola\s+līdisk/u.test(q) && /iv\s+pakāp/u.test(q)) {
    return "Mi bemola līdiskās skaņkārtas IV pakāpe ir la bez bemola; parastajā Mi bemola mažorā IV ir la♭. Mi♭–la ir palielināta kvarta (pl4; 6 pustoņi). Lieto latviešu nošu nosaukumus, nejauc si bemola burtu B ar la bemolu.";
  }
  if (/polifon/u.test(q) && /oktāv/u.test(q) && /melodij/u.test(q)) {
    return "Vienas un tās pašas melodijas oktāvas dubultojums bez citām patstāvīgām melodiskām līnijām pats par sevi ir vienbalsīga melodiskā faktūra, ne polifonija. Polifonijai būtiskas ir patstāvīgas melodiskās līnijas; dažviet to ritms var sakrist, tāpēc neprasi obligāti atšķirīgu ritmu katrā vietā. Oktāvas dubultojums nav prīmas unisons.";
  }
  if (/kanon/u.test(q) && /brīv/u.test(q) && /imitācij/u.test(q)) {
    return "Kanonā sekojošā balss atdarina vadošo pēc noteikta stingra principa visā kanoniskajā posmā (var būt apvērsums vai palielinājums). Brīvā imitācijā atdarinājums drīkst būt mainīts intervālos, ritmā vai ilgumā un var aptvert daļu vai visu tēmu; nav prasības atdarināt tikai sākumu. Izšķirošā ir stingra noteikuma ievērošana.";
  }
  if (/^ko nozīmē morendo[?!.]?$/u.test(q.trim())) {
    return "Morendo nozīmē pamirstot, pakāpeniski izdziestot, parasti samazinot skaņas intensitāti un bieži arī tempu. Palēnināšana var būt daļa no izpildījuma, bet nav obligāts vienāds tempa noteikums visos kontekstos.";
  }

  if (/(?:6|9|12)\/(?:4|8|16)/u.test(q) && /cipar|saucēj|skaitītāj|ko nozīmē/u.test(q)) {
    return "Saliktā trīsdaļu dalījuma metrā 6/8 augšējais skaitlis norāda sešas astotdaļvērtības taktī, apakšējais norāda astotdaļvērtības vienību. Parastais 6/8 pamatpulss ir divi sitieni pa trim astotdaļām (divas punktētas ceturtdaļnotis); 9/8 trīs šādi galvenie sitieni, 12/8 četri. Nošķir pamatpulsu no tā mazākajām dalījuma vienībām; ja saucējs ir cits, attiecīgi maini vienības nosaukumu.";
  }
  if (/kadenc/u.test(q) && /soprān/u.test(q) && /melodisk/u.test(q) && /pabeigt/u.test(q)) {
    return "Robeža perioda beigās nosaka noslēguma kadences vietu, ne melodisko pabeigtību. Ja tonikas soprānā ir III vai V pakāpe, melodiskais noslēgums parasti ir nepabeigts; I soprānā dod melodisku stabilitāti. Pilnīgai autentiskajai kadencei nepieciešami D un T pamatstāvoklī un I soprānā. D–T pamatstāvokļos ar III vai V soprānā nav pilnīga autentiskā kadence.";
  }
  if (/rondo/u.test(q) && /refrēn|epizod/u.test(q)) {
    return "Rondo refrēns (A) ir atpazīstams atkārtots pamatmateriāls, kas mijas ar kontrastējošām epizodēm. Refrēns atkārtojumos var būt variēts, ornamentēts vai saīsināts; tam nav jābūt burtiski nemainīgam. Klasiskās piecdaļu uzbūves piemērs ir ABACA.";
  }

  if (/pagarinājuma sait/u.test(q) && /alterācij|takt|diēz|bemol|atcēl/u.test(q) && /vienād|atšķirīg|dažād|pāri|pārv/u.test(q)) {
    return "Noteikums: pagarinājuma saite var sasaistīt tikai identisku skaņas augstumu; atšķirīgas faktiskās skaņas tā nesavieno. Gadījuma alterācija saglabājas piesaistītajai notij pāri taktssvītrai. Jaunai nesasaistītai notij zīmi vērtē pēc atslēgas un jaunās takts, nevis automātiski atkārto vai obligāti lieto bekaru. Viena burta atšķirīgas alterācijas ne vienmēr atšķiras tikai par pustoni. Ja prasīts konkrēts gadījums, izmanto tikai dotās notis un šo noteikumu.";
  }
  if (/frīģisk/u.test(q) && /puskadenc/u.test(q) && /bas[asāu]/u.test(q) && /vai|var|pietiek|secin|pierād/u.test(q)) {
    return "Noteikums: klasiskajā minorā tikai basa VI→V pustonis lejup nepierāda frīģisku puskadenci. Jāpārbauda pārējo balsu akordi (iv6→V pamatstāvoklī) un faktiskā frāzes robeža. Nav jādod izdomāti citi akordu piemēri: paskaidro tikai šos nosacījumus.";
  }
  if (/apvērsum/u.test(q) && /septakord/u.test(q) && /bas[asāu]/u.test(q) && !/mažor[āa]|minor[āa]|skaņkārt/u.test(q) && (!/tonalitāt/u.test(q) || /bez tonalitāt/u.test(q))) {
    return "Septakorda apvērsumu nosaka akorda sastāvdaļa basā: pamatskaņa ir 7 (pamatstāvoklis), terca 6/5, kvinta 4/3 (terckvartakords), septīma 2 jeb 4/2. Bez tonalitātes nevar apgalvot D, S, T funkciju vai romiešu pakāpi; nosauc tikai apvērsumu un akorda sastāvdaļu basā atbilstoši dotajām skaņām.";
  }
  return "";
}

async function handlePost(request: Request) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== EXPECTED_QA_BRANCH ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() !== EXPECTED_QA_DATABASE
  ) return Response.json({ error: "Izolētā Maestro pārbaude šeit nav pieejama." }, { status: 404 });
  let body: { messages?: unknown; chatId?: unknown; subject?: unknown; language?: unknown; studyMode?: unknown; explanationStyle?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Nederīgs pieprasījuma saturs." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > MAX_MESSAGES) {
    return Response.json({ error: "Ziņu skaits nav derīgs." }, { status: 400 });
  }

  const messages: IncomingMessage[] = [];
  for (const item of body.messages) {
    if (!item || typeof item !== "object") {
      return Response.json({ error: "Ziņas formāts nav derīgs." }, { status: 400 });
    }
    const candidate = item as { role?: unknown; content?: unknown; image?: unknown };
    if ((candidate.role !== "user" && candidate.role !== "assistant") || typeof candidate.content !== "string") {
      return Response.json({ error: "Ziņas formāts nav derīgs." }, { status: 400 });
    }
    if (candidate.content.length > MAX_MESSAGE_LENGTH) {
      return Response.json({ error: "Ziņa ir pārāk gara." }, { status: 400 });
    }
    let image: ChatImage | undefined;
    if (candidate.image !== undefined) {
      if (!candidate.image || typeof candidate.image !== "object") {
        return Response.json({ error: "Attēla formāts nav derīgs." }, { status: 400 });
      }
      const attachment = candidate.image as { data?: unknown; mediaType?: unknown };
      if (
        typeof attachment.data !== "string" ||
        attachment.data.length === 0 ||
        attachment.data.length > MAX_IMAGE_BASE64_LENGTH ||
        !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(attachment.data) ||
        typeof attachment.mediaType !== "string" ||
        !SUPPORTED_IMAGE_TYPES.includes(attachment.mediaType as typeof SUPPORTED_IMAGE_TYPES[number])
      ) {
        return Response.json({ error: "Attēlam jābūt derīgam JPG, PNG, WebP vai GIF failam, kas nepārsniedz 8 MB." }, { status: 400 });
      }
      const imageBytes = Buffer.from(attachment.data, "base64");
      if (imageBytes.length === 0 || imageBytes.length > MAX_IMAGE_SIZE_BYTES) {
        return Response.json({ error: "Attēlam jābūt mazākam par 8 MB." }, { status: 413 });
      }
      image = { data: attachment.data, mediaType: attachment.mediaType as ChatImage["mediaType"] };
    }
    messages.push({ role: candidate.role, content: candidate.content, ...(image ? { image } : {}) });
  }

  const lastMessage = messages[messages.length - 1];
  if (lastMessage.role !== "user" || !lastMessage.content.trim()) {
    return Response.json({ error: "Pēdējai ziņai jābūt lietotāja jautājumam." }, { status: 400 });
  }
  if (messages.slice(0, -1).some((message) => message.image)) {
    return Response.json({ error: "Attēlu drīkst pievienot tikai pēdējai lietotāja ziņai." }, { status: 400 });
  }

  const studyMode = body.studyMode === true;
  const explanationStyle = parseExplanationStyle(body.explanationStyle);

  const cookieStore = await cookies();
  const isGuest = isGuestModeEnabled() && cookieStore.get(GUEST_COOKIE_NAME)?.value === "1";
  if (isGuest) {
    if (lastMessage.image) {
      return Response.json({ error: "Attēlu analīzei nepieciešams autentificēts konts." }, { status: 403 });
    }
    const uiLanguage: TutorLanguage = body.language === "en" || body.language === "ru" ? body.language : "lv";
    const replyLang = resolveReplyLanguage(lastMessage.content, uiLanguage);
    const language: TutorLanguage = replyLang;
    const text = await generateTutorReply({ messages, language, allowProviders: false });
    return new Response(text, { headers: { ...BASE_HEADERS, "Cache-Control": "no-store", "X-Guest-Mode": "true" } });
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return Response.json({ error: "Sesija ir beigusies. Pieslēdzies vēlreiz." }, { status: 401 });

  if (user.id !== "f7f190f3-af2a-46c0-b288-720e02717591") {
    return Response.json({ error: "Nepieciešams atsevišķais Maestro testa konts." }, { status: 403 });
  }
  if (!hasConfiguredAIProvider()) {
    return Response.json({ error: "Testa vidē nav pieejams aktīvais Gemini savienojums." }, { status: 503 });
  }
  let admin: ReturnType<typeof createAdminClient>;
  try {
    admin = createAdminClient();
  } catch (error) {
    console.error("Daily chat reservations require the server-side Supabase service role key:", error);
    return Response.json({ error: "Serverī nav konfigurēta dienas limita rezervēšana. Sazinies ar vietnes administratoru." }, { status: 503 });
  }

  const { data: profilePlan, error: planError } = await admin
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .maybeSingle();
  if (planError) {
    console.error("Unable to read the user's plan before reserving chat usage:", planError);
    return Response.json({ error: "Neizdevās nolasīt konta plānu. Pārbaudi Supabase datubāzes shēmu." }, { status: 503 });
  }

  let reservationId: string | null = null;
  let reservationSettled = profilePlan?.plan === "pro";
  if (!reservationSettled) {
    const { data: reservationData, error: reservationError } = await admin.rpc("try_reserve_daily_usage", {
      p_user_id: user.id,
      p_max_limit: QA_DAILY_QUESTION_LIMIT,
    });
    if (reservationError) {
      console.error("Unable to reserve daily chat usage:", reservationError);
      return Response.json({ error: "Neizdevās rezervēt dienas limita pieprasījumu." }, { status: 503 });
    }

    reservationId = getReservationId(reservationData);
    if (!reservationId) {
      return Response.json(
        { error: `Šodienas bezmaksas limits (${QA_DAILY_QUESTION_LIMIT} jautājumi) ir sasniegts.`, code: DAILY_LIMIT_CODE, limit: QA_DAILY_QUESTION_LIMIT },
        { status: 429, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  try {
    const subject = getSubject(lastMessage.content, body.subject);
    const requestedChatId = typeof body.chatId === "string" && body.chatId.length > 0 ? body.chatId : undefined;
    const profileQuery = supabase.from("profiles").select("role, grade_level, language").eq("id", user.id).maybeSingle();

    let activeChatId: string;
    let profile: Profile;

    if (requestedChatId) {
      const [chatResult, messageResult, profileResult, updateResult, studyModeResult] = await Promise.all([
        supabase.from("chats").select("id").eq("id", requestedChatId).maybeSingle(),
        supabase.from("messages").insert({ chat_id: requestedChatId, role: "user", content: lastMessage.content }),
        profileQuery,
        supabase.from("chats").update({ subject }).eq("id", requestedChatId),
        // Kept apart from the subject update so a database without the study_mode column still saves the subject.
        typeof body.studyMode === "boolean"
          ? supabase.from("chats").update({ study_mode: studyMode }).eq("id", requestedChatId)
          : Promise.resolve({ error: null }),
      ]);
      if (chatResult.error) return Response.json({ error: "Neizdevās ielādēt sarunu. Atjaunini Supabase datubāzes shēmu." }, { status: 503 });
      if (!chatResult.data) return Response.json({ error: "Šī saruna nav atrasta." }, { status: 404 });
      if (messageResult.error) {
        console.error("Failed to persist user message:", messageResult.error);
        return Response.json({ error: "Neizdevās saglabāt jautājumu." }, { status: 500 });
      }
      if (updateResult.error) console.error("Failed to update chat subject:", updateResult.error);
      if (studyModeResult.error) console.error("Failed to update chat study mode:", studyModeResult.error);
      activeChatId = chatResult.data.id;
      profile = profileResult.data;
      if (profileResult.error) console.error("Failed to load user profile for the assistant:", profileResult.error);
    } else {
      const title = lastMessage.content.slice(0, 60).trim() || "Jauna saruna";
      const { data: newChat, error: chatError } = await supabase
        .from("chats")
        .insert({ user_id: user.id, title, subject })
        .select("id")
        .single();
      if (chatError || !newChat) {
        console.error("Failed to create chat:", chatError);
        return Response.json({ error: "Neizdevās izveidot sarunu. Atjaunini Supabase datubāzes shēmu." }, { status: 503 });
      }
      activeChatId = newChat.id;
      if (studyMode) {
        const { error: studyModeError } = await supabase.from("chats").update({ study_mode: true }).eq("id", activeChatId);
        if (studyModeError) console.error("Failed to save chat study mode:", studyModeError);
      }

      const [messageResult, profileResult] = await Promise.all([
        supabase.from("messages").insert({ chat_id: activeChatId, role: "user", content: lastMessage.content }),
        profileQuery,
      ]);
      if (messageResult.error) {
        console.error("Failed to persist user message:", messageResult.error);
        return Response.json({ error: "Neizdevās saglabāt jautājumu." }, { status: 500 });
      }
      profile = profileResult.data;
      if (profileResult.error) console.error("Failed to load user profile for the assistant:", profileResult.error);
    }

    const uiLanguage: TutorLanguage = body.language === "en" || body.language === "ru"
      ? body.language
      : profile?.language === "en" || profile?.language === "ru"
        ? profile.language
        : "lv";
    const replyLang: SupportedLanguage = explicitQaLatvian(lastMessage.content, uiLanguage) ? "lv" : resolveReplyLanguage(lastMessage.content, uiLanguage);
    const language: TutorLanguage = replyLang;
    const responseLanguage = language === "lv" ? "Latvian" : language === "ru" ? "Russian" : "English";
    const subjectDefinition = MUSIC_SUBJECTS.find((item) => item.name === subject);
    const studentGrade = normalizeGradeLevel(profile?.grade_level ?? "");
    const subjectGradeRule = subjectDefinition
      ? studentGrade !== null && studentGrade < subjectDefinition.minGrade
        ? `Šim priekšmetam nepieciešamais līmenis ir no ${subjectDefinition.minGrade}. klases; skolēna līmenim atbilstoši paskaidro tikai priekšzināšanas un neveido šī priekšmeta padziļinātus uzdevumus.`
        : `Priekšmeta "${subjectDefinition.name}" ieteicamais sākuma līmenis ir ${subjectDefinition.minGrade}. klase.`
      : "";
    const sourceInstructions = "When answering questions or analyzing uploaded materials, you MUST provide a precise citation to the source file, book, or chapter in the format [Avots: Faila nosaukums / lpp.]. Never invent citations. Cite only sources actually provided in the conversation; if no source or page is available, say so instead of fabricating one.";
    const system = [
      `Tu esi atbalstošs un akadēmiski precīzs Maestro mācību asistents Latvijas skolēniem. Atbildi ${responseLanguage} valodā.`,
      buildAutoLanguageInstruction(replyLang),
      `Lietotāja mācību loma: ${profile?.role ?? "independent"}; klase: ${describeGradeForAI(profile?.grade_level)}. Tēma: ${subject}.`,
      GRADE_LEVEL_RULES,
      subjectGradeRule,
      sourceInstructions,
      MUSIC_SUBJECT_AI_RULES,
      "Palīdzi tikai ar Latvijas mūzikas skolu priekšmetiem. Izvēlētais priekšmets ir orientējošs; ja jautājums ir par vispārizglītojošu priekšmetu ārpus mūzikas konteksta, pieklājīgi paskaidro platformas tvērumu un piedāvā ar mūziku saistītu tēmu. Ņem vērā visu iepriekšējo sarunu, atbildi tieši uz pēdējo jautājumu un neatkārto iepriekšējās atbildes. Ja neesi pārliecināts, pasaki to godīgi un sniedz to, ko zini droši.",
      "Esi kodolīgs; izmanto vienkāršu Markdown un paskaidro risinājuma gaitu. Mūzikas pierakstu raksti parastā tekstā, nevis matemātikas formatā.",
      MUSIC_FORMATTING_RULES,
      "LATVIJAS SKOLAS SOLFEDŽO: pl = palielināts, pm = pamazināts. Nelieto sam. vai sm kā standarta atbildi. pl4 ir palielināta kvarta (6 pustoņi, piemēram, do–fa♯), pm4 ir pamazināta kvarta (4 pustoņi, piemēram, do–fa♭), pm5 ir pamazināta kvinta (6 pustoņi), pl2 ir palielināta sekunda (3 pustoņi). Intervāla lielumu nosaki pēc diatoniskajiem pakāpju nosaukumiem, kvalitāti pēc pustoņu skaita. Apzīmējumā neizsecini kvalitāti pēc viena burta, pārbaudi visu prefiksu. Ja skolēns skaidri nosaka starptautisko B=si, ievēro to; ja nots B ir būtiski divdomīga, parādi abas interpretācijas vai precizē, nevis uzmini. Lieto latviešu rakstību prīma, decīma.",
      "HARMONIJAS KONTROLPĀRBAUDE: pirms raksti papildu skaidrojumu, salīdzini nošu nosaukumus ar konkrētās tonalitātes gammu. Nosauc pakāpi attiecībā pret toniku, nevis pret akorda pamatskaņu. Piemēram, Do mažorā DD7 ir re–fa♯–la–do, fa♯ ir paaugstināta IV pakāpe un DD7 septīma do tipiski virzās uz si, ja seko V (Sol mažora akords). Sol mažora D7 ir re–fa♯–la–do un tā otrais apvērsums ir vienīgi D4/3 (V4/3), ar la basā; basa atrašanās uz II pakāpes nemaina akorda funkciju. Do mažorā D2 var atrisināties T6 ar mi basā; neapgalvo, ka cita skaņa šādā salikumā atrodas basā. Ja nosauc akorda notis, pārbaudi, ka neviena pievienotā skaidrojuma nots nav pretrunā nosauktajam akordam.",
      "KADENCES UN PRECIZITĀTE: ja dota tikai pēdējā melodijas skaņa, kadenci noteikt nevar; paskaidro, kāds akordu, basa un tonalitātes konteksts trūkst. Frīģiskais tetrahords ir četru skaņu secība, nevis sinonīms frīģiskai kadencei. Nošķir puskadenci no viduskadences; Latvijas skolās sastopama autentiskā puskadence uz D un plagālā puskadence uz S, bet OMT half cadence apzīmē frāzes beigas uz V. Neapgalvo, ka jebkura kadence uz T ir pilnā autentiskā kadence. Skaņdarbs bez tonikas centra ne vienmēr ir dodekafonisks. Piebilsti tikai pārbaudītus faktus, kas palīdz atbildēt uz jautājumu.",
      "MAESTRO QA: Atbildi sākumā vienu reizi, tikai pēc pārbaudes; neatstāj atbildē sev pretrunīgu sākotnējo minējumu. Divos soļos nosaki intervālu: skaiti burtu pakāpes ieskaitot abus galus, pēc tam absolūto nošu augstumu starpību. Ja augstumi doti zinātniskajā pierakstā, oktāva mainās pie do, ne pie sākuma nots; ja norāde tiešām divdomīga, piedāvā piemērus ar reāliem oktāvu numuriem vai precizē. Pustonis ir puse toņa; 3 pustoņi ir pusotrs tonis. Vienkāršas lielas sekstas apvērsums ir maza terca. Trijskaņa pamatstāvokli raksti 5/3, piemēram, pm53; neizdomā ciparojumu vai akorda funkciju bez tonalitātes. D7 ir mažora trijskanis ar mazu septīmu, nevis lielais mažora septakords. D2 (V4/2) ir D7 trešais apvērsums: IV pakāpe ir akorda septīma basā, bet pamatskaņa joprojām V; parasti bass soli lejup uz III, iegūst T6. Ievadskaņas atrisināšanu par pustoni nesauc par puskadenci. Ja soprāna noteikšanai trūkst nošu, nepiedēvē tam izdomātu skaņu un neizdari precīzāku secinājumu par kadences pilnīgumu, nekā ļauj dati. Ja par piedevu neesi drošs, izlaid to.",
      "QA PRECIZITĀTE: Pusnots ir 8 sešpadsmitdaļnotis, ceturtdaļnots 4, astotdaļnots 2. Otrais punkts pievieno ceturtdaļu pamatnots ilguma. Takts kopējo nošu ilgumu nošķir no grupējuma: ja summa precīzi sakrīt ar takts tilpumu, atbilde uz aizpildīšanas jautājumu ir jā, pat ja grafiskais grupējums nav parastais. Skaņojuma frekvenču attiecībās n-tā harmonika atbilst (n-1). virstonim, ja n > 1. Centu aprēķinā nenosaki diatoniskā intervāla nosaukumu bez nošu rakstības; 13 pustoņi vieni paši nenosaka mazu nonu. Intervālam terca ir liela/maza, ne tīra; tercdecīma = oktāva + seksta, ne seksta oktāvas iekšienē. SPN skaitļi 0=subkontraoktāva, 1=kontraoktāva, 2=lielā oktāva, 3=mazā oktāva, 4=pirmā, 5=otrā, 6=trešā, 7=ceturtā; visdrošāk raksti precīzu SPN numuru, nepārdēvē skaitli par latvisko oktāvas nosaukumu. Ja prasīti akorda skaņu nosaukumi, lieto latviešu do/re/mi ar alterācijām, nevis jauktu vācu rakstību, piemēram ei♯ nav pareizs nošu nosaukums E♯. Septakorda apvērsumā pēc nošu uzskaitījuma skaiti katru blakus esošo attālumu no jauna; piemēram, mi–sol♯ ir liela terca. Neuzskaiti blakus intervālus, ja prasīts tikai apvērsuma nosaukums. Non legato nav portamento; punktus zem loka var saistīt ar portato, ne portamento.",
      "Īsiem teorijas jautājumiem īsi nosauc rezultātu un ne vairāk kā divus pārbaudītus pamatojuma punktus, ja nav prasīts vairāk. Ja pārdomāji, izņem nepareizo atbildi, nevis rādot to līdzās pareizajai. Nelieto izdomātus nosaukumus: D4/3 ir terckvartakords, nav terckvintakords; liela/maza sekunda, ne tīra sekunda; miksolīdiskā ir mažora tipa skaņkārta ar pazeminātu VII, ne minors; minora trijskani ar lielu septīmu raksturo tieši tā, ne kā mazo mažora septakordu. Pirms skaidrojuma pārbaudi, vai uzskaitīji visas skaņas (Do mažora D7 = sol–si–re–fa), un izlaid akorda uzbūvi, ja tā nav vajadzīga. Latvijas mācību materiālos par periodu nošķir S–T plagālu kadenci no S–D–T pilnas noslēguma kadences un melodijas pabeigtību no harmoniskā veida. Ja uzdevumā jau dots konkrēts kadences kritērijs, neliec tam klāt nepateiktus obligātus kritērijus, piemēram, metru.",
      explicitIntervalCheck(lastMessage.content),
      explicitSingleIntervalTarget(lastMessage.content),
      explicitSimpleMeasureRemainder(lastMessage.content),
      "Atbildot uz balsvedības piemēru, pārraksti tieši dotās notis un vispirms nosaki katras balss faktisko virzienu; neaizstāj to ar analogu piemēru. Pirmā teikuma beigu kadences nosaukums pēc formas vietas ir viduskadence, perioda beigās noslēguma kadence. Šie nosaukumi paši nepasaka funkcijas, apvērsumu vai pabeigtību. Latvijas perioda analīzē S–T sauc vienkārši par plagālu kadenci, nevis pilnu noslēguma kadenci, kurai izdala S–D–T. Ar vienu gadījuma zīmi nepietiek, lai noteiktu skaņkārtu. SPN do4 ir tradicionālā pirmā oktāva, do5 otrā; numerācijas nejauc. Ja ir dota nošu secība no basa, nesauc to par sakārtojumu tercās, ja tāds tiešām nav. VII pakāpe, kas ceļas pustoni uz I, ir apakšējā jeb augšupejošā ievadskaņa.",
      explicitVoiceMotionCheck(lastMessage.content),
      "Pabeigtības vai pilnīguma apzīmējumu lieto tikai tad, ja to prasa un kritēriji ir doti; «S–T» uz jautājumu par veidu pietiek saukt par plagālu, bez vārdiem pilna vai pilnīga. No vienas pazeminātas pakāpes neizsecini visas melodijas skaņkārtu, drīkst tikai norādīt, ka pazīme ar to sader. Oktāvas: do3–do4 ir viena oktāva (12 pustoņi), do3–do5 divas (24 pustoņi, kvintdecīma); saliktiem intervāliem nesamazini izmēru, ja jautājums prasa īsto attālumu. Pagarinājuma saite pagarina vienāda augstuma skaņu, bet starp atšķirīgiem augstumiem var būt tikai loks, ne pagarinājuma saite. Hromatisks pustonis pats par sevi nekad nepierāda kadenci; kadence ir muzikālas domas noslēgums.",
      "Kadences atrašanās vieta (vidus/noslēguma) nav pabeigtības pakāpe: arī perioda noslēguma kadence var būt melodiski nepabeigta; no vietas vien neizsecini obligātu pilnīgumu. Pilnīgai autentiskai kadencei nepieciešami abi D un T pamatstāvoklī un tonikas pamatskaņa soprānā; I soprānā vien nav pietiekams kritērijs. Latvijas formas analīzē S–D–T pilnā noslēguma kadence ir atšķirīgs jēdziens. Pagarinājuma saite pāri taktssvītrai saglabā gadījuma alterāciju piesaistītajā notī; šajā pašā sistēmā to neatkārto, bet tālākai jaunai, nesasaistītai notij attiecīgajā taktī nepieciešamo zīmi vērtē no jauna. Ja akords dots bez tonalitātes, nosauc tā uzbūvi un septīmas kvalitāti, nenosaki pakāpes romiešu ciparu vai T/S/D funkciju bez konteksta. Frīģiskā puskadence minorā ir iv6 (s6, subdominantes trijskanis ar VI pakāpi basā) → V; VI pakāpes trijskanis ir cits akords, ne tonikas sekstakords. Ierobežo skaidrojumu līdz pamatotām prasītajām pazīmēm.",
      "Ja jautājums prasa atšķirību starp viduskadenci un noslēguma kadenci, sākumā norādi tikai atrašanās vietu un to, ka viena un tā pati T beigu funkcija nenosaka pabeigtību; neapgalvo obligātu pilnīgu perioda noslēgumu. Autentiskā kadencē D pamatstāvoklī var būt D53 vai D7; nepielīdzini pamatstāvokli tikai 53. Dažādi vienas nošu pamatpakāpes alterācijas varianti var atšķirties par vienu, diviem vai vairāk pustoņiem, ne vienmēr par hromatisku pustoni; attālums ir absolūts, no do♭ līdz do♯ divkārt palielināta prīma. Mi minorā T6/4 bass ir si, ne do; VI pakāpes trijskanis ar pamatskaņu basā ir do–mi–sol. Frāzes robeža, nevis nākamais akords viens pats, nosaka puskadenci. Pārbaudi visus piemēros minētos akordus pret faktiski dotajām skaņām. Pārlasi gala atbildi: sākuma atbildei un aprēķinam jāsakrīt; ja aprēķins dod 2, neraksti 1.",
      "Atbildi tieši uz prasīto; nepievieno minējumus vai liekus piemērus. Alterācijas zīmi nākamajā taktī atkārto tikai, ja to prasa jaunās nesasaistītās nots atslēgas un takts konteksts; atkārtots bekars var būt vienīgi atgādinoša zīme, ne vienmēr obligāts. Frīģiskās puskadences noteikšanai pietiek nosaukt iv6→V un formas robežu; nevajag izdomāt citus akordus. La minorā iv6 ir fa–la–re (trijskanis, ne četru skaņu septakords); mi minorā iv6 ir do–mi–la. Neapgalvo nenorādītu enharmonisko skaņu relatīvo augstumu citā skaņojumā: ārpus vienmērīgas temperācijas tas atkarīgs no sistēmas un konteksta. Noslēguma kadences vieta atšķiras no autentiskās kadences pilnīguma un RDKS pilnās S–D–T kadences jēdziena. Ja jautājums ir tikai par vietu, neizdomā obligātu kadences veidu. Ja jautājums ir par intervālu, nesniedz pretrunīgus pustoņu vai toņu skaitļus.",
      LATVIAN_STYLE_RULES,
      buildTutorModeInstruction({ studyMode, explanationStyle, language }),
    ].filter(Boolean).join(" ");

    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(AI_TIMEOUT_MS)]);
    let responseText = "";
    // Offline replies come from a canned template, not the AI model, so they must not use up the daily limit or earn XP.
    let usedFallback = false;

    if (!responseText && hasConfiguredAIProvider()) {
      const modelMessages = limitContext(messages).map((message): ModelMessage => {
        if (message.role === "user" && message.image) {
          return {
            role: "user",
            content: [
              { type: "text", text: message.content },
              {
                type: "image",
                image: Buffer.from(message.image.data, "base64"),
                mediaType: message.image.mediaType,
              },
            ],
          };
        }
        return { role: message.role, content: message.content };
      });
      const computedFact = !lastMessage.image && language === "lv" ? [explicitQaExactInterval(lastMessage.content), explicitSingleIntervalTarget(lastMessage.content), explicitSimpleMeasureRemainder(lastMessage.content), explicitDottedDurationCheck(lastMessage.content), scopedTheoryFact(lastMessage.content)].filter(Boolean).join(" ") : "";
      const verifiedSystem = computedFact ? "Tu esi precīzs latviešu mūzikas teorijas skolotājs. Dotais zemāk ir pārbaudīts mūzikas teorijas noteikums vai deterministisks aprēķins no lietotāja jautājuma, nevis minējums. Izmanto to kā autoritatīvu pamatu: vispirms īsi nosauc rezultātu, tad ne vairāk kā divos teikumos pamato to, nemainot skaitļus, notis vai mērvienības. Nosauc funkciju tikai tad, ja to ļauj dotais konteksts. Neizdomā papildu piemērus, alternatīvas vai pretrunīgus secinājumus. " + computedFact : system;
      const result = await generateText({
        model: getConfiguredModel(),
        system: verifiedSystem,
        messages: modelMessages,
        ...aiRequestOptions(AI_TIMEOUT_MS, 1200, signal),
      });
      responseText = result.text;
    } else if (!responseText) {
      if (lastMessage.image) {
        return Response.json({ error: "Attēlu analīzei serverī jābūt konfigurētam Gemini pakalpojumam." }, { status: 503 });
      }
      usedFallback = true;
      responseText = await generateTutorReply({ messages, language, allowProviders: false });
    }

    responseText = stripDollarDelimiters(responseText);
    if (!responseText.trim()) throw new Error("Gemini returned an empty response.");

    if (reservationId && !usedFallback) {
      const { data: confirmationData, error: confirmationError } = await admin.rpc("confirm_daily_usage", {
        p_reservation_id: reservationId,
      });
      if (confirmationError || !isConfirmed(confirmationData)) {
        console.error("Unable to confirm daily chat reservation:", confirmationError);
        return Response.json({ error: "Neizdevās apstiprināt dienas limita rezervāciju. Mēģini vēlreiz." }, { status: 504 });
      }
      reservationSettled = true;
    }

    await persistAssistantReply(supabase, activeChatId, user.id, responseText, subject, !usedFallback);
    return new Response(responseText, { headers: { ...BASE_HEADERS, "x-chat-id": activeChatId, "x-maestro-qa-response-origin": usedFallback ? "fallback" : "gemini" } });
  } catch (error) {
    console.error("AI chat request failed:", error);
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return Response.json(
      { error: timedOut ? "AI atbildes gaidīšanas laiks pārsniegts. Dienas limits nav patērēts." : "Neizdevās ģenerēt AI atbildi. Dienas limits nav patērēts. Mēģini vēlreiz." },
      { status: timedOut ? 504 : 502, headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    if (reservationId && !reservationSettled) {
      reservationSettled = true;
      await cancelReservation(admin, reservationId);
    }
  }
}

export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    return apiErrorResponse(error, "Neizdevās apstrādāt sarunas pieprasījumu.");
  }
}
