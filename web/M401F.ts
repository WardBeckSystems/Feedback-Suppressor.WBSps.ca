/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M401F, the feedback suppressor (the M401 Noise Suppressor family; DSP Modules Audit 2026-12-13, 2026|59, XTM#120;
 * user, 2026-12-13: "use WBS catalogue model numbers", "each deserves its own repo"). A venue PA, a press room, a
 * studio audience, a talkback loudspeaker or a presenter's wedge rings: it finds each howl and drops a narrow notch on
 * it (Ward-Beck-Plugin-Core inserts/src/m401f.rs, run by the Audio Tap's racks).
 *
 *   screen   red dot matrix: where the last howl was caught, in Hz
 *   NOTCHES  twelve lamps: 1 … 8 dynamic (each lets go after 30 s), the last row the four STATIC (set in SETUP, kept)
 *   HOWL     red: a howl caught in the last second
 *   DEPTH    how far a new notch goes down, 6 … 18 dB (a howl that comes back deepens it 3 dB, to 18)
 *   WIDTH    how narrow, 1/10 … 1/80 octave           SENS   how far a peak must stand over its neighbours, 6 … 24 dB
 *   SETUP    held at sound check: the howls caught go to the static notches while one is free
 *   CLEAR    forget the dynamic notches (with SETUP lit: the static ones too)
 *   IN       the red key: in / out (out: straight through)
 */

import type { InsertFace, Panel } from '../../src/modules/insert-rack';
import { keyName } from '../../src/modules/insert-kit';
import { dotName } from '../../src/views/xtm/lib/dot-name';

const W = 55.49, L = 14, R = 41.5;
/** the lamps' columns, and their rows: two of dynamic notches, one of static */
const COLS = [9, 21.5, 34, 46.5];
const ROWS = [168.5, 160, 151.5];

const PANEL: Panel = {
  w: W, top: 196, bottom: 20,
  items: [
    { kind: 'html', key: 'hz', at: [W / 2, 186], w: 50 },
    { kind: 'text', at: [W / 2, 175.6], s: 'NOTCHES', size: 2.1 },
    ...ROWS.flatMap((y, r) => COLS.map((x, c) => {
      const n = r * 4 + c + 1;
      return { kind: 'led' as const, label: r < 2 ? `notch ${n} (dynamic)` : `static notch ${n - 8}`, at: [x, y] as [number, number], colour: r < 2 ? 'green' as const : 'amber' as const, meter: `n${n}`, size: 4.2 };
    })),
    { kind: 'text', at: [W / 2, 145.4], s: 'STATIC', size: 2.0 },
    { kind: 'knob', flute: true, key: 'depth_db', label: 'DEPTH', at: [L, 128], d: 11, min: 6, max: 18, step: 0.5, unit: 'dB', scale: [[6, '6'], [12, '12'], [18, '18']] },
    { kind: 'text', at: [L, 115], s: 'DEPTH dB' },
    { kind: 'knob', flute: true, key: 'width', label: 'WIDTH', at: [R, 128], d: 11, min: 10, max: 80, step: 1, log: true, fmt: (v) => `1/${Math.round(v)} oct`, scale: [[10, '10'], [20, '20'], [40, '40'], [80, '80']] },
    { kind: 'text', at: [R, 115], s: 'WIDTH 1/oct' },
    { kind: 'knob', flute: true, key: 'sens_db', label: 'SENS', at: [L, 100], d: 11, min: 6, max: 24, step: 0.5, unit: 'dB', scale: [[6, '6'], [12, '12'], [24, '24']] },
    { kind: 'text', at: [L, 87], s: 'SENS dB' },
    { kind: 'led', label: 'HOWL (a howl caught in the last second)', at: [R, 102], colour: 'red', meter: 'howl', size: 4 },
    { kind: 'text', at: [R, 95.6], s: 'HOWL', size: 2.1 },
    { kind: 'push', key: 'setup', label: 'SETUP (sound check: howls go to the static notches)', at: [L, 66], d: 9.2, colour: 'yellow' },
    { kind: 'text', at: [L, 58.6], s: 'SETUP', size: 2.2 },
    { kind: 'push', key: 'clear', label: 'CLEAR (forget the dynamic notches; with SETUP: all)', at: [R, 66], d: 9.2, colour: 'black' },
    { kind: 'text', at: [R, 58.6], s: 'CLEAR', size: 2.2 },
    { kind: 'led', label: 'IN', at: [W / 2, 46], colour: 'red', meter: 'lamp' },
    { kind: 'wire', from: [W / 2, 46], to: [W / 2, 34] },
    { kind: 'push', key: 'insert', label: 'IN (lit: suppressing)', at: [W / 2, 34], d: 9, colour: 'red' },
    // its short name letter over letter beside the key (user, 2026-12-13: every on key named as the M466's EQ / INS)
    keyName('FBS', [W / 2, 34]),
  ],
};

/** Gives the screen's text: the last howl caught, in Hz (or kHz over 9999), dashes before the first. */
function hz(v: unknown): string {
  const f = typeof v === 'number' ? v : 0;
  if (f <= 0) return '---- Hz';
  return f >= 10000 ? `${(f / 1000).toFixed(1)} kHz` : `${Math.round(f)} Hz`;
}

export const M401F: InsertFace = {
  id: 'M401F', label: 'Feedback Suppressor', groups: [], panel: PANEL,
  html: () => ({ hz: dotName(hz(0), 8, 'fbs-hz').replace('<span class="dm-name', '<span data-ir-screen="hz" data-ir-cols="8" class="dm-name') }),
  screens: (m) => ({ hz: hz(m?.last_hz) }),
};

/** The M401Fs of a rack (ids M401F, M401F.2 …). Why: the ECHO tab's second rack takes them as a list (src/app.ts). */
export const m401fFaces = (count: number): InsertFace[] =>
  Array.from({ length: count }, (_, i) => ({ ...M401F, id: i ? `M401F.${i + 1}` : 'M401F' }));
