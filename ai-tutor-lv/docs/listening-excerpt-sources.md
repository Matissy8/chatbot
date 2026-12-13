# Listening-quiz audio sources

The clips are piano renderings of the openings below, not recordings from YouTube, Spotify or a third-party performance. All four Mutopia MIDI editions are marked public domain by their contributors. Timings are shortened, with a fade at the end. The string parts of the Mozart excerpt are intentionally rendered as piano, not presented as the original instrumentation.

| Clip | Work | Notation / MIDI source |
| --- | --- | --- |
| 01 | Claude Debussy, Clair de lune, Suite bergamasque, L. 75 | [Mutopia 1778](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1778), Keith OHara, E. Fromont (1905) |
| 02 | Johann Sebastian Bach, Prelude in C major, BWV 846 | [Mutopia 5](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=5), Tobias Erbsland |
| 03 | Ludwig van Beethoven, Symphony No. 5, first movement (piano reduction) | [Mutopia 497](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=497), Magnus Lewis-Smith, Augener's Edition |
| 04 | Wolfgang Amadeus Mozart, Eine kleine Nachtmusik, K. 525, first movement | [Mutopia 900](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=900), Anonymous / gnomino |

The piano timbre uses [FreePats Upright Piano KW](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html), sampled by Gonzalo and Roberto, under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The bank is not included in the repository. To regenerate, save each source MIDI as 01.mid through 04.mid, download the small SF2 bank, and run `python scripts/render-piece-excerpts.py SOUND_FONT.sf2 INPUT_DIRECTORY public/maestro-listening` with mido, libfluidsynth and ffmpeg installed.
