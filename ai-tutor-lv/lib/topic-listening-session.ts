import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { createListeningRound } from "./topic-listening-engine";
import { LISTENING_PACKS, listeningRandom, listeningRoundSettings, type RoundConfig } from "./topic-listening-packs";

const SESSION_TTL_MS = 90 * 60_000;
// New rubric/source changes intentionally require starting a new round across deploys.
const VERSION = createHash("sha256").update("topic-listening-xp-v1:" + JSON.stringify(LISTENING_PACKS)).digest("hex").slice(0, 20);

type Session = { id: string; user: string; startedAt: number; seed: number; config: RoundConfig; version: string };

export function newListeningSession(user: string, config: RoundConfig, now = Date.now()): Session {
  return { id: randomUUID(), user, startedAt: now, seed: randomBytes(4).readUInt32BE(), config, version: VERSION };
}
export function reconstructListeningRound(session: Session) {
  return createListeningRound(LISTENING_PACKS[session.config.pack], listeningRoundSettings(session.config), listeningRandom(session.seed));
}

function signature(value: string, secret: string) {
  return createHmac("sha256", secret).update("maestro:topic-listening-round:").update(value).digest();
}

export function issueListeningToken(session: Session, secret: string) {
  const value = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${value}.${signature(value, secret).toString("base64url")}`;
}
export function readListeningToken(token: string, user: string, secret: string, now = Date.now()): Session | null {
  if (token.length > 1000 || !/^[\w-]+\.[\w-]+$/.test(token)) return null;
  const [value, mac] = token.split(".");
  const expected = signature(value, secret);
  const actual = Buffer.from(mac, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as Session;
    if (data.version !== VERSION || data.user !== user || !Number.isSafeInteger(data.startedAt) ||
      data.startedAt > now || now - data.startedAt > SESSION_TTL_MS) return null;
    return data;
  } catch {
    return null;
  }
}
