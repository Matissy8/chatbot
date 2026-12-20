# Azure read-aloud in Maestro

Device speech remains the default and uses only matching voices the browser reports as local; without one, select an available Azure voice explicitly. Signed-in users can choose a supported Azure voice, select text within one assistant response and press Play. With no selection, Play reads that response. Cross-message selections are refused. Maestro detects reply language (Latvian, English, or Russian), then offers Everita/Nils, Jenny/Guy, or Svetlana/Dmitry respectively. Guests use the existing device playback only.

1. For a test or a separately approved release, verify the target Supabase project independently in the environment dashboard. As a trusted administrator, review and run only `supabase/manual/schema_azure_tts_quota.sql` on that target. It preserves existing usage rows, sets read-own access and hardens the quota RPC. It does not configure audio storage or run the rest of the app schema. It is not run by the main-branch schema workflow. Do not copy production data into a test project.
2. Set the server-only `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` (for example `swedencentral`, matching the Speech resource). Store the key as a secret in the intended environment only; never put it in chat, git, or a `NEXT_PUBLIC` variable. Use a confirmed pricing tier and budget before enabling in a live environment.
3. Set `NEXT_PUBLIC_AZURE_TTS_ENABLED=1` for the intended environment and redeploy; otherwise Azure stays off. Leave `AZURE_TTS_CACHE_ENABLED` unset for this release. Test using a test account and synthetic text. To turn Azure voices off again, unset the public flag and redeploy; device speech remains available.
4. Any future private audio cache requires separate approval for retention and cleanup, the private bucket from `supabase/schema_tts.sql`, `AZURE_TTS_CACHE_ENABLED=1` and the existing server-only `SUPABASE_SERVICE_ROLE_KEY`.

Azure receives the text only when the user explicitly chooses one of its voices and presses play. It receives no user identifier from Maestro. Maestro's quota is 15,000 characters per signed-in account per Riga day (not a global Azure budget). A failed call can count toward the limit. Maestro does not store generated audio when its optional cache is disabled.

Offline tests: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test tests/azure-speech.test.mjs`.

Microsoft: [voice list](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support) and [REST API](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-text-to-speech).
