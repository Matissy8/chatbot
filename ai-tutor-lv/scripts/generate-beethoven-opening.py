"""Generate Maestro's own short listening sample (requires Python 3 and FFmpeg).

Beethoven, Symphony 5, op. 67, I, opening. The composition is public domain.
Score reference: https://www.ibiblio.org/mutopia/ftp/BeethovenLv/O67/Symphony5_1/Symphony5_1-a4.pdf
No third-party recording or instrument samples are used. The fermata lengths
are an interpretation, not a transcription of any performance's timing.
"""

import io
import math
from pathlib import Path
import struct
import subprocess
import wave

RATE = 24_000
EIGHTH = 0.19
G4, EB4, F4, D4 = 67, 63, 65, 62


def build_wav():
    audio = []

    def rest(seconds):
        audio.extend([0] * round(RATE * seconds))

    def note(midi, seconds):
        freq = 440 * 2 ** ((midi - 69) / 12)
        for n in range(round(RATE * seconds)):
            t = n / RATE
            phi = 2 * math.pi * freq * t
            gain = min(1.0, t / 0.012, (seconds - t) / 0.03) * math.exp(-0.65 * t)
            # A generated octave beneath the melody gives a clearer low end on phones.
            tone = math.sin(phi) + 0.24 * math.sin(phi * 2) + 0.10 * math.sin(phi * 3)
            tone += 0.28 * math.sin(phi / 2)
            audio.append(round(11_500 * gain * tone))

    for repeated, held, hold in [(G4, EB4, 1.16), (F4, D4, 1.46)]:
        rest(EIGHTH)
        for _ in range(3):
            note(repeated, EIGHTH - 0.023)
            rest(0.023)
        note(held, hold)
        rest(0.16)

    data = io.BytesIO()
    with wave.open(data, "wb") as stream:
        stream.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        stream.writeframes(struct.pack(f"<{len(audio)}h", *audio))
    return data.getvalue()


if __name__ == "__main__":
    output = Path(__file__).resolve().parents[1] / "public/maestro-audio/beethoven5-opening.mp3"
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "wav", "-i", "pipe:0",
         "-codec:a", "libmp3lame", "-b:a", "48k", "-metadata",
         "title=Beethoven Symphony No. 5: Maestro generated motif", str(output)],
        input=build_wav(), check=True,
    )
