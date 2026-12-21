# SATB student harmonization preview

Generate a soprano-only or bass-only task. The chat score shows «Pārbaudīt manu risinājumu». Manual entry preserves the given voice and verifies the submitted score against the assignment, not against one generated solution. This is feedback on the checks implemented, not an exhaustive teacher grade.

## Experimental photo transcription

Off by default. To enable in an approved test environment only, set `NEXT_PUBLIC_MAESTRO_SATB_PHOTO_PREVIEW=1` for that Preview branch (or local development). The server rejects the photo endpoint in production even if the public build variable is set. Do not copy the Preview variable to Production. A live photo reading uses the signed-in student's daily AI allowance and calls Gemini only after an explicit button press. The photo is not stored by this route; Gemini's API processing terms still apply. No XP is awarded.

1. Choose one JPG, PNG or WebP under 2.5 MB. Choosing it previews locally; it does not upload.
2. «Nolasīt foto» requests transcription only; it does not ask Gemini to apply music theory or assign a grade.
3. Review the four editable voices and all lines marked `?`. Compare with the local image and the exercise's original given voice; correct any misread notes.
4. Explicitly confirm the revised transcription; only then click «Pārbaudīt balsis». Editing invalidates confirmation.

The first live quality check should use consented or synthetic handwriting, covering clear SATB, flipped/blurry images, accidentals, ties, vertical alignment and multiple staves. Unsupported durations are not guessed. Keep the feature off unless live recognition and protected-browser journeys pass.

## Offline verification

```bash
node --import tsx scripts/verify-student-harmonization.ts
node --import tsx scripts/verify-student-photo-draft.ts
npx next typegen && npx tsc --noEmit
```
