# Feedback-Suppressor.WBSps.ca

**M401F Feedback Suppressor** (2026|59), a module of the Ward-Beck XTM: PROCESSING → ECHO, the second bucket (ten of
them; the first bucket holds the AEC-1 echo cancellers and CTC-1 crosstalk cancellers). One of the M401 Noise Suppressor
family.

A venue PA, a press room, a studio audience, a talkback loudspeaker or a presenter's wedge rings: the M401F finds each
howl and drops a narrow notch on it. Put it on the flow that feeds the loudspeaker (its RECEIVER); its output flow is
`<source>.FeedbackFree`.

| Part | What it does |
|---|---|
| screen (red dot matrix) | where the last howl was caught, in Hz |
| NOTCHES | twelve lamps: two rows of dynamic notches (1 … 8, each lets go after 30 s), the last row the four STATIC ones |
| HOWL | a howl caught in the last second |
| DEPTH | how far a new notch goes down, 6 … 18 dB (12); a howl that comes back inside a notch deepens it 3 dB, to 18 |
| WIDTH | how narrow a notch is, 1/10 … 1/80 octave (1/20) |
| SENS | how far a peak must stand over its neighbours to be followed, 6 … 24 dB (12) |
| SETUP | held at sound check: the howls caught go to the four static notches (kept with the settings) while one is free |
| CLEAR | forgets the dynamic notches; with SETUP lit, the static ones too |
| IN | in or out (out: straight through) |

**How it hears a howl.** What leaves the module (its channels mixed) is looked at in 4096-point frames every 2048
samples. A spectral peak that stands SENS over its neighbours and is above −70 dBFS is followed from frame to frame; one
that grows, half a decibel or more a frame, three frames in a row, is a howl. A steady tone of music does not grow, and a
note starting grows for at most two frames, so neither is notched. The notches are peaking filters on every channel
alike; they add no delay.

**Where the code is.** This repo holds both halves: the DSP, Rust in [`rust/`](rust/) (crate `wbs-feedback-suppressor`,
`cargo test` there: the feedback loop and the music tests), and the face, [`web/M401F.ts`](web/M401F.ts).
[Ward-Beck-Plugin-Core](https://github.com/WardBeckSystems/Ward-Beck-Plugin-Core) takes the crate by git URL and wraps it
as an insert (`inserts/src/repo_modules.rs`, golden file `inserts/tests/golden/M401F.json`); the
[Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) runs it as a bucket module (`apps/racks`,
`/api/racks`, id `M401F` … `M401F.10`), where this repo is a submodule too (`modules/`). The bucket is assembled in
[Echo.WBSps.ca](https://github.com/WardBeckSystems/Echo.WBSps.ca) and drawn by the XTM's `src/modules/insert-rack.ts`.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
