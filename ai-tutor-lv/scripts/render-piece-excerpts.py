"""Render short score-based piano clips from the public-domain MIDI editions.

Usage: python render-piece-excerpts.py SOUND_FONT.sf2 INPUT_DIRECTORY OUTPUT_DIRECTORY
Inputs 01.mid–04.mid are listed in docs/listening-excerpt-sources.md.
Requires mido, libfluidsynth and ffmpeg. No source download or recording reuse.
"""

import argparse
import ctypes as C
import ctypes.util
from pathlib import Path
import subprocess
import tempfile
import wave

import mido

RATE = 44100
# End just before the next phrase/bar, then let the piano release briefly.
ENDS = {"01": 17.98, "02": 11.99, "03": 6.95, "04": 8.29}
TAIL = 0.6

lib = C.CDLL(ctypes.util.find_library("fluidsynth"))
P = C.c_void_p
I = C.c_int
D = C.c_double


def bind(name, result, *args):
    function = getattr(lib, name)
    function.restype = result
    function.argtypes = args
    return function


settings_new = bind("new_fluid_settings", P)
settings_num = bind("fluid_settings_setnum", I, P, C.c_char_p, D)
settings_del = bind("delete_fluid_settings", None, P)
synth_new = bind("new_fluid_synth", P, P)
synth_del = bind("delete_fluid_synth", None, P)
load_font = bind("fluid_synth_sfload", I, P, C.c_char_p, I)
program = bind("fluid_synth_program_select", I, P, I, I, I, I)
note_on = bind("fluid_synth_noteon", I, P, I, I, I)
note_off = bind("fluid_synth_noteoff", I, P, I, I)
control = bind("fluid_synth_cc", I, P, I, I, I)
write = bind("fluid_synth_write_s16", I, P, I, P, I, I, P, I, I)


def render(midi, font, output, cut):
    settings = settings_new()
    settings_num(settings, b"synth.sample-rate", RATE)
    settings_num(settings, b"synth.gain", 0.5)
    synth = synth_new(settings)
    try:
        sf = load_font(synth, str(font).encode(), 0)
        if sf < 0:
            raise RuntimeError("Unable to load checked piano sound bank")
        for channel in range(16):
            if channel != 9:
                if program(synth, channel, sf, 0, 0) != 0:
                    raise RuntimeError("Unable to select acoustic piano preset")
        with wave.open(str(output), "wb") as w:
            w.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
            cursor = 0

            def render_until(target):
                nonlocal cursor
                frames = target - cursor
                if frames > 0:
                    data = (C.c_int16 * (frames * 2))()
                    if write(synth, frames, data, 0, 2, data, 1, 2) != 0:
                        raise RuntimeError("Piano render failed")
                    w.writeframesraw(bytes(data))
                    cursor = target

            seconds = 0.0
            active = set()
            for event in mido.MidiFile(midi):
                seconds += event.time
                if seconds > cut:
                    break
                if event.is_meta or getattr(event, "channel", 9) == 9:
                    continue
                render_until(round(seconds * RATE))
                if event.type == "note_on" and event.velocity:
                    note_on(synth, event.channel, event.note, event.velocity)
                    active.add((event.channel, event.note))
                elif event.type in {"note_off", "note_on"}:
                    note_off(synth, event.channel, event.note)
                    active.discard((event.channel, event.note))
                elif event.type == "control_change" and event.control in {64, 67}:
                    control(synth, event.channel, event.control, event.value)
            render_until(round(cut * RATE))
            for channel, pitch in active:
                note_off(synth, channel, pitch)
            for channel in range(16):
                control(synth, channel, 64, 0)
            render_until(round((cut + TAIL) * RATE))
    finally:
        synth_del(synth)
        settings_del(settings)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("font", type=Path)
    parser.add_argument("inputs", type=Path)
    parser.add_argument("outputs", type=Path)
    args = parser.parse_args()
    args.outputs.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        for clip, cut in ENDS.items():
            wav = Path(temp, f"{clip}.wav")
            render(args.inputs / f"{clip}.mid", args.font, wav, cut)
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-map_metadata", "-1",
                 "-af", f"afade=t=out:st={cut}:d={TAIL},loudnorm=I=-20:TP=-2:LRA=9",
                 "-ar", "44100", "-ac", "1", "-b:a", "56k", str(args.outputs / f"clip-{clip}.mp3")],
                check=True,
            )
