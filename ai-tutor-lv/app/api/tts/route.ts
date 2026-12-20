import { createHash } from "node:crypto";
import { getAzureSpeechConfig, readSpeechRequest, synthesizeSpeech } from "@/lib/azure-speech";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const bucketName = "tts-audio-cache";
const failed = (status: number) => Response.json({ error: "speech_unavailable" }, { status });
const audioResponse = (body: ArrayBuffer | Blob) =>
  new Response(body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, no-store" } });

export async function POST(request: Request) {
  const config = getAzureSpeechConfig();
  if (!config) return failed(404);
  if (request.headers.get("sec-fetch-site") === "cross-site") return failed(403);
  const input = await readSpeechRequest(request);
  if (!input) return failed(400);

  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return failed(401);

    const bucket = process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.AZURE_TTS_CACHE_ENABLED === "1"
      ? createAdminClient().storage.from(bucketName)
      : null;
    const hash = createHash("sha256").update(JSON.stringify(["v2-24k-48-mp3", input.language, input.voice, input.text])).digest("hex");
    const path = user.id + "/" + hash + ".mp3";
    if (bucket) {
      const cached = await bucket.download(path).then(({ data, error }) => error ? null : data, () => null);
      if (cached?.size && cached.size <= 5_242_880) return audioResponse(cached);
    }

    const { data, error } = await supabase.rpc("consume_tts_chars", { p_chars: input.text.length });
    if (error || !Array.isArray(data) || !data[0] || typeof data[0].allowed !== "boolean") return failed(503);
    if (!data[0].allowed) return failed(429);

    const audio = await synthesizeSpeech(config, input.text, input.voice, fetch, input.language);
    if (bucket) await bucket.upload(path, audio, { contentType: "audio/mpeg", upsert: false }).catch(() => undefined);
    return audioResponse(audio);
  } catch {
    return failed(502);
  }
}
