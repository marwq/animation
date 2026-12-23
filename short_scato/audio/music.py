"""Original score engine: mood styles -> MIDI -> FluidSynth (FluidR3 GM) audio.

Every segment of the music map (audio/cues/partNN.json) is rendered on its own with a tempo fitted so the
segment holds a whole number of bars, so phrase starts and endings land on the picture cuts.
All melodies here are original: the Brainrot main theme (THEME) is reused across moods (brainrot, tarantella, rich, journey, secret, homey, tender, anthem...).
"""
import os, sys, math, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *  # noqa

SCALES = {'major': [0, 2, 4, 5, 7, 9, 11], 'minor': [0, 2, 3, 5, 7, 8, 10], 'dorian': [0, 2, 3, 5, 7, 9, 10],
          'mixolydian': [0, 2, 4, 5, 7, 9, 10], 'harmonic': [0, 2, 3, 5, 7, 8, 11]}


def deg(root, mode, d):
    sc = SCALES[mode]
    o, i = divmod(d, 7)
    return root + 12 * o + sc[i]


def chord_notes(root, mode, d, seven=False, inv=0):
    ns = [deg(root, mode, d + k) for k in ((0, 2, 4, 6) if seven else (0, 2, 4))]
    for _ in range(inv):
        ns = ns[1:] + [ns[0] + 12]
    return ns


# main theme: (degree, beats); degree 0 = tonic in the lead octave; None = rest. 8 bars over I V vi IV I V IV V
THEME = [   # "brainrot" theme (8 bars over I IV V I vi IV V I): bouncy, sing-song, cheeky little Italian-ish tune
    [(4, .5), (4, .5), (5, .5), (4, .5), (2, .5), (0, .5), (2, 1)],
    [(3, .5), (5, .5), (7, .5), (5, .5), (3, 1), (None, 1)],
    [(4, .5), (6, .5), (8, .5), (6, .5), (4, .5), (3, .5), (1, 1)],
    [(2, .75), (1, .25), (0, 1), (None, .5), (-3, .5), (0, 1)],
    [(7, .5), (7, .5), (9, .5), (7, .5), (5, .5), (4, .5), (5, 1)],
    [(3, .5), (5, .5), (7, .5), (8, .5), (7, 1), (None, 1)],
    [(8, .5), (7, .5), (6, .5), (5, .5), (4, .5), (6, .5), (8, 1)],
    [(7, 1.5), (4, .5), (7, 1), (None, 1)],
]
THEME_PROG = [0, 3, 4, 0, 5, 3, 4, 0]
# Nova's motif (dorian), 4 bars over i7 IV9 i7 IV9
NOVA = [
    [(0, .75), (2, .75), (3, .5), (4, .5), (6, .25), (4, .25), (3, 1)],
    [(None, .5), (4, .5), (3, .5), (2, .5), (0, 1.5), (None, .5)],
    [(0, .75), (2, .75), (3, .5), (4, .5), (6, .25), (7, .25), (6, .5), (4, .5)],
    [(3, .5), (2, .5), (0, 1), (None, 2)],
]


class Seq:
    def __init__(self):
        self.ev = []
        self.bends = []

    def n(self, s, d, note, vel, ch):
        if 0 <= note <= 127 and d > 0:
            self.ev.append((s, d, int(note), int(max(1, min(127, vel))), ch))

    def drums(self, bar, pat, note, vel=100, swing=0.0, steps=16):
        """pat string of `steps` chars: X strong, x normal, o soft, . rest"""
        for i, c in enumerate(pat):
            if c == '.':
                continue
            v = {'X': 1.15, 'x': 0.9, 'o': 0.55}.get(c, 0.9) * vel
            b = bar * 4 + i * 4 / steps
            if swing and i % 2 == 1:
                b += swing
            self.n(b, 0.1, note, v, 9)


def melody(seq, phrases, bar0, nbars, root, mode, ch, vel, octave_shift=0, stacc=0.9, humanize=0.0, seed=0):
    r = np.random.default_rng(seed)
    for b in range(nbars):
        ph = phrases[b % len(phrases)]
        up = 12 if (b // len(phrases)) % 2 == 1 and octave_shift == 'alt' else 0
        t = (bar0 + b) * 4
        for d, L in ph:
            if d is not None:
                v = vel * (1.0 if t % 1 == 0 else 0.88) + r.normal(0, humanize)
                seq.n(t, L * stacc, deg(root, mode, d) + (octave_shift if isinstance(octave_shift, int) else 0) + up, v, ch)
            t += L


def theme_bar(b):
    return THEME[b % 8]


# ---------------------------------------------------------------- styles
# each style: fn(seq, nbars, e, rng) -> programs dict; plus nominal bpm. Bars are 4/4.
STYLES = {}


def style(name, bpm):
    def deco(fn):
        STYLES[name] = (fn, bpm)
        return fn
    return deco


def prog_loop(prog, nbars):
    return [prog[b % len(prog)] for b in range(nbars)]


def pad_chords(s, nbars, prog, root, mode, ch, vel, octave=0, seven=False):
    for b, d in enumerate(prog_loop(prog, nbars)):
        for nn in chord_notes(root + octave, mode, d, seven, inv=1 if d >= 4 else 0):
            s.n(b * 4, 4, nn, vel, ch)


def crash_phrases(s, nbars, every=8, vel=90):
    for b in range(0, nbars, every):
        s.n(b * 4, 2, 49, vel, 9)


@style('hook', 122)
def _(s, nb, e, r):
    root, mode = 60, 'major'  # C
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        bass = deg(36, mode, d)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.4, bass + (12 if i % 4 == 3 else 0), 92 if i % 2 == 0 else 78, 2)
        # piano offbeat stabs
        for i in (0.5, 1.5, 2.5, 3.5) if e > 0.5 else (0, 2):
            for nn in chord_notes(60, mode, d, inv=1):
                s.n(b * 4 + i, 0.35, nn, 70 + 15 * e, 1)
        if e < 0.6:
            for nn in chord_notes(48, mode, d):
                s.n(b * 4, 4, nn, 55, 3)
        s.drums(b, 'X...x...X...x...' if e > 0.45 else 'x.......x.......', 36, 100)
        if e > 0.35:
            s.drums(b, '....x.......x...', 39 if e > 0.7 else 38, 95)
            s.drums(b, 'x.x.x.x.x.x.x.x.' if e > 0.6 else 'x...x...x...x...', 42, 70)
        if e > 0.8:
            s.drums(b, '..o...o...o...o.', 46, 60)
        if e > 0.65:
            for d2, L in []:
                pass
    if e > 0.62:
        melody(s, THEME, 0, nb, 72, mode, 0, 92, 0, 0.92, 4, 1)
        melody(s, THEME, 0, nb, 84, mode, 5, 50, 0, 0.6, 3, 2)
    else:
        # sparse glockenspiel answer at phrase ends
        for b in range(3, nb, 4):
            for i, d in enumerate((4, 5, 7)):
                s.n(b * 4 + 2 + i * 0.5, 0.5, deg(84, mode, d), 60, 5)
    if e > 0.5:
        crash_phrases(s, nb, 8, 85)
    return {0: 81, 1: 4, 2: 38, 3: 89, 5: 9}


@style('outro', 122)
def _(s, nb, e, r):
    p = STYLES['hook'][0](s, nb, max(e, 0.66), r)
    return p


@style('action', 146)
def _(s, nb, e, r):
    root, mode = 57, 'minor'  # A minor
    prog = [0, 5, 2, 6]
    for b, d in enumerate(prog_loop(prog, nb)):
        bass = deg(33, mode, d)
        for i in range(16):
            if i % 4 != 3 or e > 0.6:
                s.n(b * 4 + i * 0.25, 0.2, bass + (12 if i in (6, 14) else 0), 95 if i % 4 == 0 else 72, 2)
        for i in range(8):
            for nn in chord_notes(57, mode, d):
                s.n(b * 4 + i * 0.5, 0.25, nn, 62 + 10 * (i % 2 == 0), 1)
        s.drums(b, 'X..x..X...X..x..' if e > 0.5 else 'X.......X.......', 36, 105)
        s.drums(b, '....X.......X...', 38, 100)
        s.drums(b, 'xxxxxxxxxxxxxxxx' if e > 0.6 else 'x.x.x.x.x.x.x.x.', 42, 62)
        if b % 2 == 1 and e > 0.55:
            for i, nn in enumerate(chord_notes(69, mode, d)):
                s.n(b * 4 + 3 + i * 0.25, 0.3, nn, 100, 0)
    crash_phrases(s, nb, 4, 95)
    return {0: 61, 1: 48, 2: 39, 9: 0}


@style('mystery', 80)
def _(s, nb, e, r):
    root, mode = 62, 'minor'  # D minor
    prog = [0, 5, 3, 4]
    arp = [0, 2, 4, 7, 4, 2]
    for b, d in enumerate(prog_loop(prog, nb)):
        for nn in chord_notes(50, mode, d, seven=True):
            s.n(b * 4, 4, nn, 48 + 15 * e, 3)
        s.n(b * 4, 1.5, deg(38, mode, d), 70, 2)
        s.n(b * 4 + 2, 1.5, deg(38, mode, d) + 7, 60, 2)
        for i in range(6 if e > 0.3 else 3):
            dd = d + arp[i % len(arp)]
            s.n(b * 4 + i * (4 / 6 if e > 0.3 else 4 / 3), 1.0, deg(74, mode, dd), 62 + 10 * (i == 0), 0)
        if e > 0.55:
            s.drums(b, 'o...o...o...o.o.', 70, 55)
        if b % 2 == 1:
            s.n(b * 4 + 3, 1.0, deg(86, mode, d + 4), 50, 5)
    return {0: 10, 2: 45, 3: 95, 5: 8}


@style('glitch_build', 120)
def _(s, nb, e, r):
    root, mode = 53, 'minor'  # F minor pedal
    for b in range(nb):
        k = (b + 1) / nb
        for i in range(16):
            s.n(b * 4 + i * 0.25, 0.2, 29 + (12 if i % 8 == 7 else 0), 70 + 40 * k, 2)
        for i in range(8):
            dd = [0, 2, 4, 7][i % 4] + (2 if b % 4 >= 2 else 0)
            s.n(b * 4 + i * 0.5, 0.4, deg(65, mode, dd), 45 + 50 * k, 4)
        s.drums(b, 'X...X...X...X...', 36, 80 + 40 * k)
        if k > 0.5:
            s.drums(b, '....x.......x...', 38, 80)
        if b == nb - 1:
            s.drums(b, 'xxxxxxxxxxxxxxxx', 38, 70)
            for i in range(16):
                s.n(b * 4 + i * 0.25, 0.2, 38, 50 + 4 * i, 9)
        for nn in (53, 56, 60):
            s.n(b * 4, 4, nn, 40 + 40 * k, 3)
    return {2: 38, 3: 95, 4: 81}


@style('playful', 112)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F
    prog = [0, 5, 1, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        s.n(b * 4, 0.45, deg(41, mode, d), 90, 2)
        s.n(b * 4 + 1, 0.4, deg(41, mode, d) + 7, 70, 2)
        s.n(b * 4 + 2, 0.45, deg(41, mode, d) + (12 if b % 2 else 0), 85, 2)
        s.n(b * 4 + 3, 0.4, deg(41, mode, d) + 7, 70, 2)
        for i in (1, 3):
            for nn in chord_notes(65, mode, d):
                s.n(b * 4 + i, 0.3, nn, 62, 1)
        s.drums(b, '..o...o...o...o.', 76, 70)
        if e > 0.5:
            s.drums(b, 'x...o...x...o...', 70, 55)
            s.drums(b, '....x.......x...', 39, 60)
    # staccato pizzicato melody from the theme, transposed
    if e > 0.4:
        melody(s, THEME, 0, nb, 77, mode, 0, 88, 0, 0.45, 4, 3)
    return {0: 45, 1: 12, 2: 70}


@style('adventure', 126)
def _(s, nb, e, r):
    root, mode = 62, 'major'  # D
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        for nn in chord_notes(62, mode, d, inv=1):
            s.n(b * 4, 4, nn, 60 + 15 * e, 3)
        for i in range(8):
            for nn in chord_notes(62, mode, d):
                s.n(b * 4 + i * 0.5, 0.3, nn, 55 + 15 * (i % 2 == 0), 1)
        s.n(b * 4, 1.8, deg(38, mode, d), 90, 2)
        s.n(b * 4 + 2, 1.8, deg(38, mode, d), 80, 2)
        s.n(b * 4, 0.9, deg(38, mode, d), 90, 6)
        if e > 0.4:
            s.drums(b, 'X.....x.X.......', 36, 95)
            s.drums(b, '....x.......x...', 38, 90)
            s.drums(b, 'x.x.x.x.x.x.x.x.', 42 if e < 0.75 else 51, 65)
    if e > 0.58:
        melody(s, THEME, 0, nb, 74, mode, 0, 95, 0, 0.95, 4, 5)
        melody(s, THEME, 0, nb, 86, mode, 5, 55, 0, 0.5, 3, 6)
    crash_phrases(s, nb, 8, 90)
    return {0: 61, 1: 48, 2: 58, 3: 49, 5: 9, 6: 47}


@style('commentator', 156)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # G
    prog = [0, 3, 4, 0, 5, 3, 1, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.4, deg(43, mode, d) + (7 if i % 2 else 0), 92 if i % 2 == 0 else 75, 2)
        for i in (0.5, 1.5, 2.5, 3.5):
            for nn in chord_notes(67, mode, d):
                s.n(b * 4 + i, 0.25, nn, 82, 1)
        s.drums(b, 'X...x...X...x...', 36, 100)
        s.drums(b, '....X.......X..x', 38, 95)
        s.drums(b, 'xxxxxxxxxxxxxxxx', 42, 60)
    if e > 0.5:
        melody(s, THEME, 0, nb, 79, mode, 0, 95, 0, 0.6, 4, 7)
    crash_phrases(s, nb, 4, 90)
    return {0: 56, 1: 61, 2: 33}


@style('epic', 96)
def _(s, nb, e, r):
    root, mode = 60, 'minor'  # C minor
    prog = [0, 5, 2, 6]
    for b, d in enumerate(prog_loop(prog, nb)):
        k = 0.6 + 0.4 * (b + 1) / nb
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.45, deg(48, mode, d) + (12 if i % 2 else 0), (60 + 30 * e) * k, 1)
        for nn in chord_notes(60, mode, d):
            s.n(b * 4, 4, nn, (55 + 25 * e) * k, 3)
        s.n(b * 4, 4, deg(36, mode, d), 85 * k, 2)
        s.n(b * 4, 1, deg(36, mode, d), 100 * k, 6)
        if e > 0.5:
            s.drums(b, 'X.....X...X.....', 41, 100 * k)
            s.drums(b, '....x.......x..x', 43, 85 * k)
        if b % 4 == 3:
            for i in range(8):
                s.n(b * 4 + 2 + i * 0.25, 0.2, deg(36, mode, d), 60 + 6 * i, 6)
    if e > 0.65:
        melody(s, THEME, 0, nb, 72, mode, 0, 98, 0, 0.98, 3, 8)
    crash_phrases(s, nb, 4, 80)
    return {0: 60, 1: 48, 2: 58, 3: 52, 6: 47}


@style('game', 136)
def _(s, nb, e, r):
    root, mode = 60, 'major'
    prog = [0, 5, 3, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.3, deg(36, mode, d) + (12 if i % 2 else 0), 90, 2)
        for i in range(16):
            dd = d + [0, 2, 4, 7][i % 4]
            s.n(b * 4 + i * 0.25, 0.2, deg(72, mode, dd), 42 + 15 * e, 4)
        s.drums(b, 'X.......X.x.....', 36, 95)
        s.drums(b, '....x.......x...', 38, 85)
        if e > 0.4:
            s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 55)
    if e > 0.5:
        melody(s, THEME, 0, nb, 72, mode, 0, 85, 'alt', 0.8, 3, 9)
    return {0: 80, 2: 38, 4: 81}


@style('sad', 68)
def _(s, nb, e, r):
    root, mode = 60, 'major'  # Am F C G in C
    prog = [5, 3, 0, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        bass = deg(36, mode, d)
        s.n(b * 4, 4, bass, 70, 1)
        arp = chord_notes(60, mode, d)
        for i, nn in enumerate([bass + 12, arp[0], arp[1], arp[2], arp[1], arp[0], arp[1], arp[2]]):
            s.n(b * 4 + i * 0.5, 1.2, nn, 55 + 8 * (i == 0), 1)
        if e > 0.35:
            for nn in chord_notes(60, mode, d, inv=1):
                s.n(b * 4, 4, nn, 40 + 25 * e, 3)
    if e > 0.45:
        sad = [[(4, 1.5), (2, .5), (1, 1), (0, 1)], [(-1, 2), (None, 2)], [(2, 1.5), (1, .5), (0, 1), (-1, 1)], [(-2, 3), (None, 1)]]
        melody(s, sad, 0, nb, 72, mode, 0, 70, 0, 0.98, 2, 10)
    return {0: 0, 1: 0, 3: 49}


@style('chase', 166)
def _(s, nb, e, r):
    root, mode = 64, 'minor'  # E minor
    prog = [0, 0, 5, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(4):
            s.n(b * 4 + i, 0.4, deg(28, mode, d) + (7 if i % 2 else 0), 95, 2)
        for i in range(8):
            for nn in chord_notes(64, mode, d):
                s.n(b * 4 + i * 0.5 + 0.25, 0.2, nn, 70, 1)
        s.drums(b, 'X...x...X...x...', 36, 95)
        s.drums(b, '....X.......X...', 38, 90)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 60)
        # xylophone chromatic runs every other bar
        if b % 2 == 1:
            for i in range(8):
                s.n(b * 4 + 2 + i * 0.25, 0.2, deg(76, mode, d) + i, 85, 0)
        else:
            for i, dd in enumerate((0, 2, 4, 2, 0, -1, 0, 4)):
                s.n(b * 4 + i * 0.5, 0.3, deg(76, mode, d + dd), 88, 0)
    crash_phrases(s, nb, 4, 85)
    return {0: 13, 1: 45, 2: 58}


@style('cool', 88)
def _(s, nb, e, r):
    root, mode = 57, 'dorian'  # A dorian
    prog = [0, 3, 0, 3]
    sw = 0.08
    for b, d in enumerate(prog_loop(prog, nb)):
        for nn in chord_notes(57, mode, d, seven=True):
            s.n(b * 4, 1.4, nn, 64, 1)
            s.n(b * 4 + 2.5, 1.0, nn, 56, 1)
        bl = deg(33, mode, d)
        for (t, dur, dn) in [(0, 0.7, 0), (0.75, 0.25, 0), (1.5, 0.5, 7), (2.5, 0.5, 0), (3.25, 0.5, 10 if d == 0 else 5)]:
            s.n(b * 4 + t, dur, bl + dn, 92, 2)
        s.drums(b, 'X......x..X.....', 36, 100, sw)
        s.drums(b, '....X.......X...', 40, 92, sw)
        s.drums(b, 'x.xox.xox.xox.xo' if e > 0.45 else 'x...x...x...x...', 42, 60, sw)
        if e > 0.6:
            s.drums(b, '....x.......x...', 39, 55, sw)
    if e > 0.45:
        melody(s, NOVA, 0, nb, 69, mode, 0, 78, 0, 0.85, 3, 11)
    return {0: 11, 1: 4, 2: 33}


@style('montage', 128)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # Em C G D in G
    prog = [5, 3, 0, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(8):
            s.n(b * 4 + i * 0.5 + 0.0, 0.4, deg(43, mode, d) + (12 if i % 2 else 0), 70 if i % 2 == 0 else 95, 2)
        for nn in chord_notes(67, mode, d, inv=1):
            for i in range(4):
                s.n(b * 4 + i + 0.5, 0.45, nn, 70 + 15 * e, 1)
            s.n(b * 4, 4, nn - 12, 50, 3)
        for i in range(16):
            dd = d + [0, 4, 2, 7][i % 4]
            s.n(b * 4 + i * 0.25, 0.18, deg(79, mode, dd), 50 + 20 * e, 4)
        s.drums(b, 'X...X...X...X...', 36, 105)
        s.drums(b, '....X.......X...', 39, 95)
        s.drums(b, '..x...x...x...x.', 46, 65)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 50)
    if e > 0.7:
        melody(s, THEME, 0, nb, 79, mode, 0, 88, 0, 0.9, 3, 12)
    crash_phrases(s, nb, 8, 95)
    return {0: 81, 1: 90, 2: 38, 3: 89, 4: 84}


@style('warm', 94)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # G
    prog = [0, 4, 5, 3]
    pick = [0, 2, 1, 2, 0, 2, 1, 2]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(55, mode, d)
        s.n(b * 4, 2, deg(43, mode, d), 80, 2)
        s.n(b * 4 + 2, 2, deg(43, mode, d) + 7, 70, 2)
        for i, k in enumerate(pick):
            s.n(b * 4 + i * 0.5, 0.9, ch[k] + (12 if i % 4 == 1 else 0), 66 + 8 * (i % 2 == 0), 1)
        for nn in chord_notes(67, mode, d, inv=1):
            s.n(b * 4, 4, nn, 40 + 25 * e, 3)
        if e > 0.45:
            s.drums(b, 'x...o...x...o...', 70, 50)
    if e > 0.55:
        warm = [[(4, 1), (2, 1), (4, 1), (5, 1)], [(4, 2), (1, 2)], [(2, 1), (0, 1), (2, 1), (4, 1)], [(3, 3), (None, 1)]]
        melody(s, warm, 0, nb, 79, mode, 0, 66, 0, 0.95, 2, 13)
    return {0: 0, 1: 25, 2: 32, 3: 49}


@style('heist', 112)
def _(s, nb, e, r):
    root, mode = 64, 'minor'  # E minor
    walk = [0, 3, 4, 5, 7, 5, 4, 3]
    for b in range(nb):
        d = 0 if b % 4 < 2 else (5 if b % 4 == 2 else 4)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.35, deg(40, mode, d) + [0, 3, 7, 10, 12, 10, 7, 3][i] - (0 if d == 0 else 0), 88 if i % 2 == 0 else 70, 2)
        if b % 2 == 0:
            for nn in (64, 67, 71):
                s.n(b * 4 + 3.5, 0.2, nn + (deg(0, mode, d) if False else 0), 85, 1)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 55)
        s.drums(b, '....x.......x...', 37, 70)
        if e > 0.55:
            s.drums(b, 'x.......x..x....', 36, 85)
        if b % 4 == 3:
            for i, nn in enumerate((76, 75, 74, 73)):
                s.n(b * 4 + i * 0.5, 0.4, nn, 80, 0)
        s.n(b * 4, 4, 59 + (1 if b % 2 else 0), 45, 3)
    return {0: 59, 1: 45, 2: 32, 3: 11}


@style('climax', 154)
def _(s, nb, e, r):
    root, mode = 62, 'minor'  # D minor
    prog = [0, 5, 6, 0, 0, 5, 2, 6]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(16):
            s.n(b * 4 + i * 0.25, 0.2, deg(50, mode, d) + [0, 12, 7, 12][i % 4], 72 + 10 * (i % 4 == 0), 1)
        for nn in chord_notes(62, mode, d):
            s.n(b * 4, 4, nn, 70, 3)
        s.n(b * 4, 2, deg(38, mode, d), 100, 2)
        s.n(b * 4 + 2, 2, deg(38, mode, d), 95, 2)
        s.n(b * 4, 0.5, deg(38, mode, d), 110, 6)
        s.n(b * 4 + 2.5, 0.5, deg(38, mode, d), 95, 6)
        s.drums(b, 'X..X..X...X..X..', 36, 110)
        s.drums(b, '....X.......X...', 38, 105)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 70)
    melody(s, THEME, 0, nb, 74, mode, 0, 105, 0, 0.98, 3, 14)
    crash_phrases(s, nb, 4, 100)
    return {0: 61, 1: 48, 2: 58, 3: 52, 6: 47}


@style('wonder', 78)
def _(s, nb, e, r):
    root, mode = 64, 'major'  # E
    prog = [0, 2, 3, 3]
    for b, d in enumerate(prog_loop(prog, nb)):
        minor_iv = (b % 4 == 3)
        ch = chord_notes(64, mode, d)
        if minor_iv:
            ch = [ch[0], ch[1] - 1, ch[2]]
        for nn in ch:
            s.n(b * 4, 4, nn, 55 + 20 * e, 3)
            s.n(b * 4, 4, nn + 12, 40 + 20 * e, 4)
        s.n(b * 4, 4, deg(40, mode, d), 65, 2)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 1.0, ch[i % 3] + 24 + (12 if i == 7 else 0), 60, 0)
    if e > 0.5:
        melody(s, [[(4, 2), (7, 2)], [(6, 3), (None, 1)], [(5, 2), (4, 2)], [(2, 3), (None, 1)]], 0, nb, 76, mode, 5, 70, 0, 0.98, 2, 15)
    return {0: 8, 2: 46, 3: 52, 4: 49, 5: 9}


@style('romance', 80)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F
    prog = [0, 2, 3, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(53, mode, d)
        arp = [ch[0], ch[1], ch[2], ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24, ch[2] + 12]
        for i, nn in enumerate(arp):
            s.n(b * 4 + i * 0.5, 1.5, nn, 62, 1)
        for nn in chord_notes(65, mode, d, inv=1):
            s.n(b * 4, 4, nn, 42 + 20 * e, 3)
        s.n(b * 4, 2, deg(41, mode, d), 62, 2)
        s.n(b * 4 + 2, 2, deg(41, mode, d) + 7, 55, 2)
    if e > 0.4:
        rom = [(2, 1.5), (1, .5), (2, 1), (4, 1)], [(3, 2), (2, 1), (None, 1)], [(5, 1.5), (4, .5), (3, 1), (2, 1)], [(1, 3), (None, 1)]
        melody(s, list(rom), 0, nb, 77, mode, 0, 70, 0, 0.98, 2, 16)
        melody(s, list(rom), 0, nb, 89, mode, 5, 42, 0, 0.5, 2, 17)
    return {0: 73, 1: 46, 2: 45, 3: 49, 5: 9}


@style('luxury', 104)
def _(s, nb, e, r):
    root, mode = 62, 'dorian'  # D dorian lounge-funk
    prog = [0, 3, 6, 4]
    sw = 0.06
    for b, d in enumerate(prog_loop(prog, nb)):
        for nn in chord_notes(62, mode, d, seven=True):
            s.n(b * 4 + 0.5, 0.4, nn, 66, 1)
            s.n(b * 4 + 2.75, 0.5, nn, 58, 1)
        bl = deg(38, mode, d)
        for (t, dur, dn, v) in [(0, 0.3, 0, 105), (0.75, 0.2, 12, 90), (1.5, 0.3, 7, 96), (2, 0.2, 12, 80), (2.5, 0.3, 0, 100), (3.25, 0.3, 10, 92)]:
            s.n(b * 4 + t, dur, bl + dn, v, 2)
        s.drums(b, 'X.....x...X.....', 36, 100, sw)
        s.drums(b, '....X.......X...', 39, 88, sw)
        s.drums(b, 'xoxoxoxoxoxoxoxo', 42, 58, sw)
        if b % 2 == 1 and e > 0.5:
            for i, nn in enumerate(chord_notes(74, mode, d)):
                s.n(b * 4 + 3.5, 0.3, nn, 104, 5)
    if e > 0.6:
        melody(s, THEME, 0, nb, 74, mode, 0, 86, 0, 0.8, 3, 21)
    crash_phrases(s, nb, 8, 80)
    return {0: 66, 1: 4, 2: 36, 5: 61}


@style('news', 120)
def _(s, nb, e, r):
    root, mode = 60, 'major'
    prog = [0, 3, 4, 0]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(8):
            for nn in chord_notes(60, mode, d):
                s.n(b * 4 + i * 0.5, 0.3, nn, 60 + 10 * (i % 2 == 0), 1)
        s.n(b * 4, 1.8, deg(36, mode, d), 90, 2)
        s.n(b * 4 + 2, 1.8, deg(36, mode, d) + 7, 80, 2)
        s.n(b * 4, 0.8, deg(36, mode, d), 105, 6)
        if b % 2 == 0:
            for i, dd in enumerate((0, 2, 4, 7)):
                s.n(b * 4 + i * 0.25, 0.25, deg(72, mode, d + dd), 100, 0)
        s.drums(b, 'X.......X.......', 36, 95)
        s.drums(b, '....x.......x...', 38, 85)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 55)
    crash_phrases(s, nb, 4, 90)
    return {0: 56, 1: 48, 2: 58, 6: 47}


@style('explainer', 108)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F, light and bouncy
    prog = [0, 4, 5, 3]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(53, mode, d)
        for i, k in enumerate([0, 2, 1, 2, 0, 2, 1, 2]):
            s.n(b * 4 + i * 0.5, 0.45, ch[k] + 12, 70, 1)
        s.n(b * 4, 0.8, deg(41, mode, d), 85, 2)
        s.n(b * 4 + 2, 0.8, deg(41, mode, d) + 7, 75, 2)
        for i in (1, 3):
            s.n(b * 4 + i, 0.3, ch[1] + 24, 60, 4)
        s.drums(b, '..o...o...o...o.', 70, 60)
        if e > 0.5:
            s.drums(b, 'x.......x.......', 36, 70)
    if e > 0.45:
        melody(s, THEME, 0, nb, 77, mode, 0, 72, 0, 0.7, 3, 22)
    return {0: 78, 1: 24, 2: 33, 4: 12}


@style('countdown', 100)
def _(s, nb, e, r):
    root, mode = 57, 'minor'  # A minor, ticking tension
    prog = [0, 5, 2, 6]
    for b, d in enumerate(prog_loop(prog, nb)):
        for nn in chord_notes(57, mode, d):
            s.n(b * 4, 4, nn - 12, 52 + 20 * e, 3)
        bass = deg(33, mode, d)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.3, bass, 80 + (10 if i % 2 == 0 else 0), 2)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 76, 55 + 20 * e)          # clock tick (woodblock)
        s.drums(b, '....o.......o...', 37, 60)                    # side stick
        if e > 0.55:
            s.drums(b, 'X.......X..X....', 36, 95)
        if e > 0.75:
            s.drums(b, '............X.X.', 45, 85)
        if e > 0.6 and b % 2 == 1:
            for i, dd in enumerate((0, 2, 4, 7)):
                s.n(b * 4 + 2 + i * 0.5, 0.45, deg(69, mode, d + dd), 72, 0)
    crash_phrases(s, nb, 8, 70)
    return {0: 11, 2: 38, 3: 48}


@style('roadtrip', 112)
def _(s, nb, e, r):
    root, mode = 55, 'major'  # G major, open road
    prog = [0, 4, 5, 3]
    pat = [(0, 'd'), (1, 'd'), (1.5, 'u'), (2.5, 'u'), (3, 'd'), (3.5, 'u')]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(55, mode, d) + [chord_notes(55, mode, d)[0] + 12]
        for (t, dirn) in pat:
            notes = ch if dirn == 'd' else list(reversed(ch))
            for k, nn in enumerate(notes):
                s.n(b * 4 + t + k * 0.018, 0.45, nn, (78 if dirn == 'd' else 62) + 8 * e, 1)
        s.n(b * 4, 1.6, deg(43, mode, d), 88, 2)
        s.n(b * 4 + 2, 1.6, deg(43, mode, d) + 7, 80, 2)
        s.drums(b, 'xoxoxoxoxoxoxoxo', 82, 48)                    # shaker
        if e > 0.45:
            s.drums(b, '....x.......x...', 54, 70)                # tambourine
            s.drums(b, 'X.......X.x.....', 36, 85)
    if e > 0.6:
        melody(s, THEME, 0, nb, 67, mode, 0, 80, 0, 0.85, 3, 31)
    return {0: 22, 1: 25, 2: 33}


@style('tender', 72)
def _(s, nb, e, r):
    root, mode = 60, 'major'  # C major, piano + strings
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(48, mode, d)
        arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2] + 12, ch[1] + 12, ch[2], ch[1]]
        for i, nn in enumerate(arp):
            s.n(b * 4 + i * 0.5, 0.9, nn + 12, 58 + 12 * e, 1)
        s.n(b * 4, 4, deg(36, mode, d), 70, 2)
        for nn in chord_notes(60, mode, d):
            s.n(b * 4, 4, nn, 38 + 25 * e, 3)
    if e > 0.45:
        melody(s, THEME, 0, nb, 72, mode, 0, 62 + 20 * e, 0, 0.95, 2, 41)
    return {0: 0, 1: 0, 2: 42, 3: 48}


@style('power', 128)
def _(s, nb, e, r):
    root, mode = 62, 'major'  # D major, heroic synth-brass "command!" energy
    prog = [0, 6, 3, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        bass = deg(38, mode, d)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.42, bass + (12 if i % 2 else 0), 96 if i % 2 == 0 else 82, 2)
        for nn in chord_notes(62, mode, d):
            s.n(b * 4, 1.4, nn, 74 + 16 * e, 3)
            s.n(b * 4 + 2.5, 1.4, nn, 66 + 16 * e, 3)
        s.drums(b, 'X.......X.X.....', 36, 104)
        s.drums(b, '....X.......X...', 38, 98)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 64)
        if e > 0.6 and b % 2 == 1:
            s.drums(b, '............XXXX', 45, 86)
    if e > 0.5:
        melody(s, THEME, 0, nb, 74, mode, 0, 98, 0, 0.9, 3, 51)
    crash_phrases(s, nb, 4, 96)
    return {0: 61, 2: 38, 3: 62}


@style('chaos', 150)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F major, frantic circus galop
    prog = [0, 4, 0, 4, 3, 0, 4, 0]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(4):
            s.n(b * 4 + i, 0.4, deg(41, mode, d) + (0 if i % 2 == 0 else 7), 92, 2)
            for nn in chord_notes(57, mode, d):
                s.n(b * 4 + i + 0.5, 0.3, nn, 70, 1)
        run = [deg(77, mode, d + k) for k in (0, 1, 2, 3, 4, 3, 2, 1)]
        for i, nn in enumerate(run):
            s.n(b * 4 + i * 0.5, 0.42, nn, 74 + 18 * e, 0)
        s.drums(b, 'X...X...X...X...', 36, 92)
        s.drums(b, '..x...x...x...x.', 38, 80)
        if e > 0.6:
            s.drums(b, 'xxxxxxxxxxxxxxxx', 42, 52)
    crash_phrases(s, nb, 4, 90)
    return {0: 72, 1: 2, 2: 58}


@style('mystic', 84)
def _(s, nb, e, r):
    root, mode = 62, 'minor'  # D minor, music box + low strings, curious and eerie
    prog = [0, 5, 3, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(62, mode, d)
        arp = [ch[0] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12, ch[2]]
        for i, nn in enumerate(arp):
            s.n(b * 4 + i * 0.5, 0.6, nn, 54 + 16 * e, 1)
        s.n(b * 4, 4, deg(38, mode, d), 62, 2)
        for nn in chord_notes(50, mode, d):
            s.n(b * 4, 4, nn, 34 + 20 * e, 3)
        if e > 0.55 and b % 2 == 1:
            s.drums(b, '............x...', 81, 50)
    return {0: 0, 1: 10, 2: 42, 3: 49}


# ---------------------------------------------------------------- Respawn video moods
@style('respawn', 128)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # G major: chiptune-pop main theme (square lead, synth bass, piano stabs)
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        bass = deg(43, mode, d)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.36, bass + (12 if i in (3, 7) else 0), 96 if i % 2 == 0 else 80, 2)
        for i in ((0.5, 1.5, 2.5, 3.5) if e > 0.5 else (0, 2)):
            for nn in chord_notes(67, mode, d, inv=1):
                s.n(b * 4 + i, 0.3, nn - 12, 66 + 16 * e, 1)
        # chip arpeggio bed
        ch = chord_notes(79, mode, d)
        for i in range(16 if e > 0.55 else 8):
            step = 0.25 if e > 0.55 else 0.5
            s.n(b * 4 + i * step, step * 0.8, ch[i % 3], 38 + 14 * e, 4)
        s.drums(b, 'X...x...X...x...' if e > 0.45 else 'x.......x.......', 36, 102)
        if e > 0.35:
            s.drums(b, '....X.......X...', 39 if e > 0.65 else 38, 92)
            s.drums(b, 'x.x.x.x.x.x.x.x.' if e > 0.55 else 'x...x...x...x...', 42, 66)
        if e > 0.8 and b % 4 == 3:
            s.drums(b, '............xxxx', 38, 80)
    if e > 0.6:
        melody(s, THEME, 0, nb, 79, mode, 0, 90, -12, 0.85, 4, 1)
        melody(s, THEME, 0, nb, 79, mode, 5, 46, 0, 0.5, 3, 2)
    else:
        for b in range(3, nb, 4):
            for i, dd in enumerate((4, 6, 8)):
                s.n(b * 4 + 2 + i * 0.5, 0.45, deg(79, mode, dd), 58, 5)
    if e > 0.5:
        crash_phrases(s, nb, 8, 84)
    return {0: 80, 1: 0, 2: 38, 4: 81, 5: 9}


@style('tutorial', 116)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F major: bubbly tutorial (pizzicato, marimba, glockenspiel, finger snaps)
    prog = [0, 3, 4, 0, 5, 3, 1, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(65, mode, d)
        for i, k in enumerate((0, 1, 2, 1, 0, 2, 1, 2)):
            s.n(b * 4 + i * 0.5, 0.3, ch[k], 60 + 14 * e, 1)
        s.n(b * 4, 0.5, deg(41, mode, d), 86, 2)
        s.n(b * 4 + 2, 0.5, deg(41, mode, d) + 7, 76, 2)
        s.drums(b, '....x.......x...', 39, 62)           # clap
        s.drums(b, 'o.o.o.o.o.o.o.o.', 70, 40)           # maracas
        if e > 0.5:
            s.drums(b, 'x.......x.x.....', 36, 78)
        if b % 2 == 1:
            for i, dd in enumerate((7, 9, 11, 14)):
                s.n(b * 4 + 2 + i * 0.25, 0.25, deg(77, mode, dd - 7), 54 + 10 * e, 5)
    if e > 0.55:
        melody(s, THEME, 0, nb, 77, mode, 0, 70, 0, 0.55, 3, 11)
    return {0: 12, 1: 45, 2: 32, 5: 9}


@style('perfect', 132)
def _(s, nb, e, r):
    root, mode = 69, 'major'  # A major: sunny "perfect day" montage — claps, strums, brass theme
    prog = [0, 4, 5, 3]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(57, mode, d) + [chord_notes(57, mode, d)[0] + 12]
        for t0, v in ((0, 84), (0.75, 66), (1.5, 74), (2, 84), (2.75, 66), (3.5, 74)):
            for k, nn in enumerate(ch):
                s.n(b * 4 + t0 + k * 0.015, 0.4, nn, v + 6 * e, 1)
        for i in range(4):
            s.n(b * 4 + i, 0.6, deg(45, mode, d) + (12 if i == 3 else 0), 92, 2)
        s.drums(b, 'X...X...X...X...', 36, 100)
        s.drums(b, '....X.......X...', 39, 96)
        s.drums(b, '..x...x...x...x.', 42, 70)
        if e > 0.7:
            s.drums(b, 'o.o.o.o.o.o.o.o.', 54, 50)
    melody(s, THEME, 0, nb, 81, mode, 0, 86 + 10 * e, -12, 0.82, 3, 21)
    crash_phrases(s, nb, 4, 88)
    return {0: 61, 1: 25, 2: 33}


@style('loop', 100)
def _(s, nb, e, r):
    root, mode = 64, 'major'  # E major: the SAME bar over and over (Thursday x412) — music box + click, a bit too clean
    fig = [(0, .5), (4, .5), (7, .5), (4, .5), (2, .5), (4, .5), (0, 1)]
    for b in range(nb):
        t = b * 4
        for dd, L in fig:
            s.n(t, L * 0.8, deg(76, mode, dd), 62 + 10 * e, 0)
            t += L
        s.n(b * 4, 4, deg(40, mode, 0), 60, 2)
        for nn in chord_notes(64, mode, 0):
            s.n(b * 4, 4, nn - 12, 30 + 14 * e, 3)
        s.drums(b, 'x...x...x...x...', 76, 46)             # woodblock tick
        if e > 0.6:
            s.drums(b, 'X.......X.......', 36, 74)
    return {0: 10, 2: 33, 3: 89}


@style('lag', 110)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # the theme LAGGING: stutters, dropped beats, detuned double, wrong-key slips
    for b in range(nb):
        ph = THEME[b % 8]
        t = b * 4
        for dd, L in ph:
            if dd is not None:
                nn = deg(67, mode, dd)
                if r.random() < 0.28:                     # stutter: retrigger 1/16ths
                    k = int(L / 0.125)
                    for j in range(max(2, k)):
                        s.n(t + j * 0.125, 0.1, nn, 70, 0)
                elif r.random() < 0.18:
                    pass                                   # dropped note
                else:
                    s.n(t, L * 0.85, nn, 74, 0)
                    s.n(t + 0.03, L * 0.85, nn + (1 if r.random() < 0.3 else 0), 40, 4)   # detuned ghost
            t += L
        d = THEME_PROG[b % 8]
        if r.random() > 0.25:
            for i in range(4):
                s.n(b * 4 + i, 0.4, deg(43, mode, d) - (1 if r.random() < 0.15 else 0), 82, 2)
        pat = ''.join(c if r.random() > 0.2 else '.' for c in 'X...x...X...x...')
        s.drums(b, pat, 36, 92)
        s.drums(b, ''.join(c if r.random() > 0.3 else '.' for c in '....x.......x...'), 38, 84)
        if e > 0.5:
            s.drums(b, 'x.xxx.x.x.xxx.x.' if b % 2 else 'xx.x.x.xx.x.x.x.', 42, 58)
    return {0: 80, 2: 38, 4: 81}


@style('corrupt', 140)
def _(s, nb, e, r):
    root, mode = 62, 'harmonic'  # D harmonic minor: alarm — siren synth, pounding toms, low brass
    prog = [0, 0, 5, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(16):
            s.n(b * 4 + i * 0.25, 0.2, deg(38, mode, d), 90 if i % 4 == 0 else 72, 2)
        for i in range(2):                                  # siren: two-note wail
            s.n(b * 4 + i * 2, 1, deg(74, mode, 4), 62 + 18 * e, 4)
            s.n(b * 4 + i * 2 + 1, 1, deg(74, mode, 3), 62 + 18 * e, 4)
        for nn in chord_notes(50, mode, d):
            s.n(b * 4, 2, nn, 76 + 14 * e, 3)
        s.drums(b, 'X..X..X.X..X..X.', 36, 106)
        s.drums(b, '....X.......X...', 38, 100)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 64)
        if e > 0.6:
            s.drums(b, '..X...X...XX.XX.', 45 if b % 2 else 47, 92)
    if e > 0.55:
        melody(s, THEME, 0, nb, 62, 'minor', 0, 86, 0, 0.9, 3, 61)
    crash_phrases(s, nb, 4, 100)
    return {0: 57, 2: 38, 3: 61, 4: 81}


@style('showtime', 120)
def _(s, nb, e, r):
    root, mode = 70, 'major'  # Bb major: school talent show band — swing ride, walking bass, brass fanfare
    prog = [0, 5, 1, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        walk = [deg(46, mode, d), deg(46, mode, d + 2), deg(46, mode, d + 4), deg(46, mode, d + 5)]
        for i, nn in enumerate(walk):
            s.n(b * 4 + i, 0.9, nn, 86, 2)
        for t0 in (0, 1.66, 2.5):
            for nn in chord_notes(58, mode, d, seven=True):
                s.n(b * 4 + t0, 0.5, nn, 62 + 14 * e, 1)
        s.drums(b, 'x..x.x..x..x.x..', 51, 70)                 # swing ride
        s.drums(b, '....x.......x...', 44, 60)
        if e > 0.5:
            s.drums(b, 'X.......X.......', 36, 80)
    if e > 0.55:
        melody(s, THEME, 0, nb, 70, mode, 0, 92, 0, 0.8, 3, 71)
    crash_phrases(s, nb, 8, 86)
    return {0: 61, 1: 4, 2: 32}


@style('foam', 118)
def _(s, nb, e, r):
    root, mode = 62, 'dorian'  # D dorian: foam disco — four-on-floor, octave bass, muted guitar, string stabs
    prog = [0, 3, 0, 3, 5, 4, 3, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.3, deg(38, mode, d) + (12 if i % 2 else 0), 94, 2)
        for i in range(16):
            if i % 4 != 0:
                s.n(b * 4 + i * 0.25, 0.15, chord_notes(62, mode, d)[i % 3], 52 + 12 * e, 1)
        for t0 in (1.5, 3.5):
            for nn in chord_notes(74, mode, d):
                s.n(b * 4 + t0, 0.35, nn, 70 + 10 * e, 3)
        s.drums(b, 'X...X...X...X...', 36, 104)
        s.drums(b, '....X.......X...', 39, 92)
        s.drums(b, '..x...x...x...x.', 46, 72)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 54)
    if e > 0.5:
        melody(s, THEME, 0, nb, 74, 'major', 0, 84, 0, 0.85, 3, 81)
    crash_phrases(s, nb, 8, 90)
    return {0: 81, 1: 28, 2: 39, 3: 48}


# ---------------------------------------------------------------- Parents video moods
@style('family', 118)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F major: MAIN theme - warm bouncy pop (nylon guitar strums, glock, claps, bass)
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(53, mode, d) + [chord_notes(53, mode, d)[0] + 12]
        for t0, v in ((0, 80), (1, 62), (1.5, 70), (2.5, 66), (3, 74)):
            for k, nn in enumerate(ch):
                s.n(b * 4 + t0 + k * 0.02, 0.5, nn, v + 8 * e, 1)
        s.n(b * 4, 1.4, deg(41, mode, d), 90, 2)
        s.n(b * 4 + 1.5, 0.5, deg(41, mode, d) + 7, 76, 2)
        s.n(b * 4 + 2, 1.4, deg(41, mode, d), 86, 2)
        s.drums(b, 'X.......X.x.....' if e > 0.45 else 'x.......x.......', 36, 96)
        if e > 0.35:
            s.drums(b, '....X.......X...', 39, 88)
            s.drums(b, 'o.o.o.o.o.o.o.o.', 82, 46)
    if e > 0.55:
        melody(s, THEME, 0, nb, 77, mode, 0, 84 + 8 * e, 0, 0.88, 3, 101)
        melody(s, THEME, 0, nb, 89, mode, 5, 40, 0, 0.5, 2, 102)
    else:
        for b in range(3, nb, 4):
            for i, dd in enumerate((4, 5, 7)):
                s.n(b * 4 + 2 + i * 0.5, 0.45, deg(77, mode, dd), 56, 5)
    if e > 0.5:
        crash_phrases(s, nb, 8, 80)
    return {0: 73, 1: 24, 2: 33, 5: 9}


@style('lobby', 96)
def _(s, nb, e, r):
    root, mode = 62, 'dorian'  # D dorian: chill game-lobby groove (electric piano, soft kit, sub bass)
    prog = [0, 3, 1, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for t0 in (0, 1.5, 2.75):
            for nn in chord_notes(62, mode, d, seven=True):
                s.n(b * 4 + t0, 0.6, nn - 12, 56 + 12 * e, 1)
        s.n(b * 4, 1.5, deg(38, mode, d), 84, 2)
        s.n(b * 4 + 2.5, 1, deg(38, mode, d) + 7, 74, 2)
        s.drums(b, 'X......x..X.....', 36, 84)
        s.drums(b, '....x.......x...', 38, 62)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 44)
    if e > 0.55:
        melody(s, THEME, 0, nb, 74, 'major', 0, 66, 0, 0.7, 3, 111)
    return {0: 11, 1: 4, 2: 38}


@style('arena', 152)
def _(s, nb, e, r):
    root, mode = 64, 'minor'  # E minor: arena rock (power chords, driving 8ths, big drums, synth-brass theme)
    prog = [0, 5, 3, 6]
    for b, d in enumerate(prog_loop(prog, nb)):
        rt = deg(40, mode, d)
        for i in range(8):
            for nn in (rt, rt + 7, rt + 12):
                s.n(b * 4 + i * 0.5, 0.42, nn + 12, 86 if i % 2 == 0 else 72, 1)
            s.n(b * 4 + i * 0.5, 0.42, rt, 92, 2)
        s.drums(b, 'X...X.X.X...X.X.' if e > 0.6 else 'X.......X.......', 36, 108)
        s.drums(b, '....X.......X...', 38, 104)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 46 if e > 0.75 else 42, 70)
        if b % 4 == 3:
            s.drums(b, '............XXXX', 45, 92)
    if e > 0.5:
        melody(s, THEME, 0, nb, 76, 'minor', 0, 94, 0, 0.9, 3, 121)
    crash_phrases(s, nb, 4, 100)
    return {0: 62, 1: 30, 2: 34}


@style('tycoon', 124)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # G major: bouncy money montage (walking bass, brass stabs, marimba, busy hats)
    prog = [0, 5, 1, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        walk = [deg(43, mode, d), deg(43, mode, d + 2), deg(43, mode, d + 4), deg(43, mode, d + 5)]
        for i, nn in enumerate(walk):
            s.n(b * 4 + i, 0.8, nn, 88, 2)
        for t0 in (0.5, 1.5, 3.0):
            for nn in chord_notes(67, mode, d):
                s.n(b * 4 + t0, 0.3, nn, 74 + 12 * e, 3)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.3, chord_notes(79, mode, d)[i % 3], 50 + 10 * e, 4)
        s.drums(b, 'X.......X.......', 36, 90)
        s.drums(b, '....x.......x...', 39, 82)
        s.drums(b, 'x.xxx.xxx.xxx.xx', 42, 54)
    if e > 0.55:
        melody(s, THEME, 0, nb, 79, mode, 0, 82, 0, 0.75, 3, 131)
    crash_phrases(s, nb, 8, 84)
    return {0: 56, 2: 32, 3: 61, 4: 12}


@style('boss', 132)
def _(s, nb, e, r):
    root, mode = 50, 'harmonic'  # D harmonic minor: the Block King - low brass, choir, timpani, pounding toms
    prog = [0, 0, 5, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.4, deg(38, mode, d), 96 if i % 4 == 0 else 78, 2)
        for nn in chord_notes(50, mode, d):
            s.n(b * 4, 4, nn, 64 + 18 * e, 3)
            s.n(b * 4, 2, nn + 12, 66 + 18 * e, 4)
        s.drums(b, 'X..X..X.X..X..X.', 36, 110)
        s.drums(b, '....X.......X...', 38, 100)
        if e > 0.5:
            s.drums(b, 'X...X...X..XX.X.', 47, 96)
            s.drums(b, '..X...X...X...XX', 45, 90)
    if e > 0.6:
        melody(s, THEME, 0, nb, 62, 'minor', 0, 92, 0, 0.92, 3, 141)
    crash_phrases(s, nb, 4, 104)
    return {0: 57, 2: 58, 3: 52, 4: 48}


@style('anthem', 112)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F major: "JUMP, DAD!" anthem - strings + brass + choir building to the theme
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        build = min(1.0, (b + 1) / max(1, nb)) * (0.5 + 0.5 * e)
        for nn in chord_notes(53, mode, d):
            s.n(b * 4, 4, nn, 58 + 30 * build, 3)
            s.n(b * 4, 4, nn + 12, 46 + 30 * build, 4)
        for i in range(4):
            s.n(b * 4 + i, 0.9, deg(41, mode, d), 82 + 10 * build, 2)
        s.drums(b, 'X.......X.......' if build < 0.6 else 'X...X...X...X...', 36, 96)
        if build > 0.3:
            s.drums(b, '....X.......X...', 38, 90)
        if build > 0.6:
            s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 60)
    melody(s, THEME, 0, nb, 77, mode, 0, 80 + 14 * e, 0, 0.92, 3, 151)
    crash_phrases(s, nb, 4, 96)
    return {0: 61, 2: 32, 3: 48, 4: 52}


# ---------------------------------------------------------------- Stats video moods
@style('levelup', 124)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # G major: MAIN theme - bright synth-pop with a chiptune arpeggio (square lead, synth bass, bells)
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(67, mode, d)
        arp = [ch[0], ch[1], ch[2], ch[0] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]
        for i, nn in enumerate(arp):
            s.n(b * 4 + i * 0.5, 0.22, nn, 50 + 14 * e, 4)
        for t0 in (0, 1.5, 3):
            for nn in chord_notes(55, mode, d):
                s.n(b * 4 + t0, 1.2 if t0 < 3 else 0.9, nn, 52 + 12 * e, 3)
        bs = deg(43, mode, d)
        for t0, L, o in ((0, .4, 0), (.75, .2, 12), (1.5, .4, 0), (2.5, .4, 0), (3.25, .2, 12), (3.5, .4, 7)):
            s.n(b * 4 + t0, L, bs + o - 12, 92, 2)
        s.drums(b, 'X.....x...X.....' if e > 0.45 else 'x.......x.......', 36, 98)
        if e > 0.35:
            s.drums(b, '....X.......X...', 39, 84)
            s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 50 + 10 * e)
    if e > 0.5:
        melody(s, THEME, 0, nb, 79, mode, 0, 82 + 10 * e, 0, 0.85, 3, 201)
        melody(s, THEME, 0, nb, 91, mode, 5, 34, 0, 0.4, 2, 202)
    else:
        for b in range(1, nb, 2):
            for i, dd in enumerate((0, 2, 4, 7)):
                s.n(b * 4 + 2 + i * 0.25, 0.22, deg(79, mode, dd), 52, 5)
    if e > 0.5:
        crash_phrases(s, nb, 8, 80)
    return {0: 80, 2: 38, 3: 89, 4: 81, 5: 9}


@style('homey', 104)
def _(s, nb, e, r):
    root, mode = 62, 'major'  # D major: cosy family morning (steel guitar picking, piano, flute theme, shaker)
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(50, mode, d)
        pick = [ch[0], ch[2], ch[1] + 12, ch[2], ch[0] + 12, ch[2], ch[1] + 12, ch[2]]
        for i, nn in enumerate(pick):
            s.n(b * 4 + i * 0.5, 0.9, nn + 12, 60 + 10 * e, 1)
        s.n(b * 4, 1.8, deg(38, mode, d), 82, 2)
        s.n(b * 4 + 2, 1.8, deg(38, mode, d) + 7, 72, 2)
        if e > 0.4:
            s.drums(b, 'o.o.o.o.o.o.o.o.', 70, 44)
            s.drums(b, 'x.......x.......', 36, 70)
            s.drums(b, '....o.......o...', 37, 56)
    if e > 0.5:
        melody(s, THEME, 0, nb, 74, mode, 0, 72 + 12 * e, 0, 0.9, 3, 211)
    else:
        melody(s, THEME[:2], 0, nb, 86, mode, 5, 38, 0, 0.5, 2, 212)
    return {0: 73, 1: 25, 2: 32, 5: 11}


@style('install', 110)
def _(s, nb, e, r):
    root, mode = 57, 'minor'  # A minor: the update installs - pulsing 16th synth, rising pad, ticking, building to a bright lift
    prog = [0, 5, 2, 6]
    for b, d in enumerate(prog_loop(prog, nb)):
        build = min(1.0, (b + 1) / max(1, nb))
        ch = chord_notes(57, mode, d)
        for i in range(16):
            s.n(b * 4 + i * 0.25, 0.18, ch[i % 3] + (12 if i % 4 == 3 else 0), 44 + 30 * build * (0.6 + 0.4 * e), 4)
        for nn in ch:
            s.n(b * 4, 4, nn - 12, 40 + 35 * build, 3)
        s.n(b * 4, 3.5, deg(33, mode, d), 70 + 20 * build, 2)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 30 + 40 * build)
        if build > 0.4:
            s.drums(b, 'X.......X.......', 36, 70 + 30 * build)
        if build > 0.7:
            s.drums(b, '....X.......X...', 39, 80)
            if b % 2 == 1:
                s.drums(b, '............xxxx', 38, 70)
    if e > 0.6:
        melody(s, [[(0, 1), (4, 1), (7, 2)], [(6, 2), (4, 2)], [(2, 1), (4, 1), (9, 2)], [(7, 3), (None, 1)]], 0, nb, 81, mode, 0, 70, 0, 0.9, 2, 221)
    return {0: 81, 2: 38, 3: 90, 4: 80}


@style('quest', 120)
def _(s, nb, e, r):
    root, mode = 65, 'major'  # F major: school-as-a-game - pizzicato bounce, marimba, chiptune blips, handclaps
    prog = [0, 4, 5, 3]
    for b, d in enumerate(prog_loop(prog, nb)):
        bs = deg(41, mode, d)
        for i, (t0, o) in enumerate(((0, 0), (1, 7), (2, 12 if b % 2 else 0), (3, 7))):
            s.n(b * 4 + t0, 0.4, bs + o, 88 if i % 2 == 0 else 70, 2)
        for t0 in (0.5, 1.5, 2.5, 3.5):
            for nn in chord_notes(65, mode, d):
                s.n(b * 4 + t0, 0.25, nn, 54 + 10 * e, 1)
        if b % 2 == 1:
            for i, dd in enumerate((0, 2, 4, 7)):
                s.n(b * 4 + 3 + i * 0.25, 0.2, deg(77, mode, d + dd), 48 + 4 * i, 4)
        s.drums(b, 'X.......X.....x.', 36, 86)
        if e > 0.4:
            s.drums(b, '....X.......X...', 39, 76)
            s.drums(b, '..o...o...o...o.', 42, 50)
    if e > 0.45:
        melody(s, THEME, 0, nb, 77, mode, 0, 82, 0, 0.5, 4, 231)
        melody(s, THEME, 0, nb, 89, mode, 5, 36, 0, 0.3, 2, 232)
    return {0: 45, 1: 12, 2: 33, 4: 80, 5: 13}


@style('cold', 100)
def _(s, nb, e, r):
    root, mode = 62, 'minor'  # D minor: chasing numbers - clockwork ticks, cold synth ostinato, no warmth, hollow theme
    prog = [0, 0, 5, 6]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(62, mode, d)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.3, [ch[0], ch[2], ch[1], ch[2]][i % 4], 52 + 14 * e, 4)
        s.n(b * 4, 4, deg(38, mode, d), 70, 2)
        for nn in ch:
            s.n(b * 4, 4, nn - 12, 34 + 20 * e, 3)
        s.drums(b, 'x.o.x.o.x.o.x.o.', 75, 60)
        if e > 0.5:
            s.drums(b, 'X.......X.......', 36, 80)
            s.drums(b, '....x.......x...', 40, 60)
    if e > 0.5:
        melody(s, THEME, 0, nb, 74, 'minor', 0, 60, 0, 0.6, 2, 241)
    return {0: 11, 2: 38, 3: 94, 4: 98}


@style('carnival', 132)
def _(s, nb, e, r):
    root, mode = 70, 'major'  # Bb major: small-town fair - accordion/organ oom-pah, glock, tuba bass, a sunny calliope tune
    prog = [0, 4, 4, 0, 3, 0, 4, 0]
    for b, d in enumerate(prog_loop(prog, nb)):
        bs = deg(46, mode, d)
        s.n(b * 4, 0.8, bs - 12, 94, 2)
        s.n(b * 4 + 2, 0.8, bs - 5, 84, 2)
        for t0 in (1, 3):
            for nn in chord_notes(58, mode, d):
                s.n(b * 4 + t0, 0.45, nn + 12, 66 + 10 * e, 1)
        s.drums(b, 'x.......x.......', 36, 74)
        s.drums(b, '....x.......x...', 54, 60)
        if e > 0.5:
            s.drums(b, '..o...o...o...o.', 42, 46)
    if e > 0.45:
        melody(s, THEME, 0, nb, 82, mode, 0, 82, 0, 0.7, 3, 251)
        melody(s, THEME, 0, nb, 94, mode, 5, 40, 0, 0.4, 2, 252)
    return {0: 21, 1: 16, 2: 58, 5: 9}


@style('overload', 150)
def _(s, nb, e, r):
    root, mode = 62, 'harmonic'  # D harmonic minor: HUD overload panic - racing 16ths, alarms, pounding toms, crushing pad
    prog = [0, 0, 5, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        ch = chord_notes(62, mode, d)
        for i in range(16):
            s.n(b * 4 + i * 0.25, 0.2, ch[i % 3] + (12 if (i // 4) % 2 else 0) + int(r.integers(0, 2)) * 12, 60 + 30 * e, 4)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.4, deg(38, mode, d), 96 if i % 4 == 0 else 80, 2)
        for nn in ch:
            s.n(b * 4, 4, nn - 12, 56 + 24 * e, 3)
        s.drums(b, 'X..X..X.X..X..X.', 36, 108)
        s.drums(b, '....X.......X...', 38, 98)
        s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 70)
        if e > 0.55:
            s.drums(b, '..X...X...X..XXX', 47, 92)
        if b % 2 == 1:
            s.n(b * 4 + 2, 1.6, ch[2] + 24, 70, 5)
            s.n(b * 4 + 3, 0.9, ch[2] + 25, 70, 5)
    crash_phrases(s, nb, 4, 100)
    return {0: 81, 2: 38, 3: 50, 4: 81, 5: 56}


@style('search', 128)
def _(s, nb, e, r):
    root, mode = 62, 'major'  # D major: HUD off - heartbeat into a hopeful driving run, strings + toms building to the theme
    prog = [5, 3, 0, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        build = min(1.0, (b + 1) / max(1, nb)) * (0.5 + 0.5 * e)
        ch = chord_notes(50, mode, d)
        for i in range(8):
            s.n(b * 4 + i * 0.5, 0.42, ch[i % 3] + 12, 56 + 30 * build, 1)
        for nn in chord_notes(62, mode, d):
            s.n(b * 4, 4, nn, 44 + 34 * build, 3)
        for i in range(4):
            s.n(b * 4 + i, 0.8, deg(38, mode, d), 80 + 12 * build, 2)
        s.drums(b, 'X..X............' if build < 0.35 else 'X...X...X...X...', 36, 92)
        if build > 0.35:
            s.drums(b, '..x...x...x.x.x.', 45, 70 + 20 * build)
        if build > 0.6:
            s.drums(b, '....X.......X...', 38, 90)
            s.drums(b, 'x.x.x.x.x.x.x.x.', 42, 58)
    if e > 0.55:
        melody(s, THEME, 0, nb, 74, mode, 0, 78 + 14 * e, 0, 0.92, 3, 261)
        melody(s, THEME, 0, nb, 86, mode, 4, 46, 0, 0.92, 2, 262)
    crash_phrases(s, nb, 8, 90)
    return {0: 61, 1: 48, 2: 33, 3: 49, 4: 52}


# ---------------------------------------------------------------- Brainrot video moods
@style('brainrot', 132)
def _(s, nb, e, r):
    root, mode = 67, 'major'  # G major: MAIN theme - cheeky oom-pah (tuba, accordion off-beats, tambourine, claps, glock + accordion lead)
    prog = THEME_PROG
    for b, d in enumerate(prog_loop(prog, nb)):
        bs = deg(43, mode, d)
        s.n(b * 4, 0.7, bs - 12, 96, 2)
        s.n(b * 4 + 1, 0.7, bs - 5, 84, 2)
        s.n(b * 4 + 2, 0.7, bs - 12, 92, 2)
        s.n(b * 4 + 3, 0.7, bs - 5, 82, 2)
        for t0 in (0.5, 1.5, 2.5, 3.5):
            for nn in chord_notes(55, mode, d):
                s.n(b * 4 + t0, 0.35, nn + 12, 60 + 12 * e, 1)
        s.drums(b, 'x.......x.......', 36, 84)
        if e > 0.35:
            s.drums(b, '..x...x...x...x.', 54, 60 + 10 * e)
            s.drums(b, '....X.......X...', 39, 78)
    if e > 0.5:
        melody(s, THEME, 0, nb, 79, mode, 0, 84 + 8 * e, 0, 0.8, 3, 301)
        melody(s, THEME, 0, nb, 91, mode, 5, 40, 0, 0.4, 2, 302)
    else:
        for b in range(1, nb, 2):
            for i, dd in enumerate((4, 5, 4, 2)):
                s.n(b * 4 + 2 + i * 0.5, 0.4, deg(79, mode, dd), 54, 5)
    if e > 0.5:
        crash_phrases(s, nb, 8, 78)
    return {0: 21, 1: 21, 2: 58, 5: 9}


@style('tarantella', 168)
def _(s, nb, e, r):
    root, mode = 57, 'harmonic'  # A harmonic minor: brainrot chaos - galloping triplets, tambourine, mandolin-ish tremolo, accordion, tuba
    prog = [0, 0, 4, 4, 0, 3, 4, 0]
    for b, d in enumerate(prog_loop(prog, nb)):
        bs = deg(45, mode, d)
        for i in range(4):
            s.n(b * 4 + i, 0.3, bs - 12 + (7 if i % 2 else 0), 92 if i % 2 == 0 else 78, 2)
        ch = chord_notes(57, mode, d)
        for i in range(12):
            s.n(b * 4 + i / 3, 0.25, ch[i % 3] + 12, 52 + 14 * e, 1)
        for i in range(12):
            if i % 3 != 1:
                s.n(b * 4 + i / 3, 0.1, 54, 50 + 30 * e, 9)
        s.drums(b, 'X...x...X...x...', 36, 90)
        if e > 0.5:
            s.drums(b, '....X.......X...', 38, 84)
    if e > 0.45:
        melody(s, THEME, 0, nb, 69, 'harmonic', 0, 88 + 8 * e, 0, 0.7, 3, 311)
    crash_phrases(s, nb, 8, 90)
    return {0: 21, 1: 105, 2: 58}


@style('rich', 98)
def _(s, nb, e, r):
    root, mode = 65, 'mixolydian'  # F mixolydian: money montage - boom-bap swagger, synth bass, brass stabs, cash bells
    prog = [0, 6, 3, 0]
    for b, d in enumerate(prog_loop(prog, nb)):
        bs = deg(41, mode, d)
        for t0, L in ((0, .7), (.75, .2), (1.5, .4), (2.5, .7), (3.5, .3)):
            s.n(b * 4 + t0, L, bs - 12 + (12 if t0 == .75 else 0), 96, 2)
        for t0 in ((1, 3) if b % 2 == 0 else (1, 2.5, 3)):
            for nn in chord_notes(65, mode, d, seven=True):
                s.n(b * 4 + t0, 0.25, nn, 70 + 14 * e, 3)
        s.drums(b, 'X......X..X.....', 36, 104)
        s.drums(b, '....X.......X...', 38, 96)
        s.drums(b, 'x.x.x.x.x.x.x.xx', 42, 58 + 12 * e)
        if b % 2 == 1:
            s.n(b * 4 + 3.5, 0.3, 84, 70, 4)
            s.n(b * 4 + 3.75, 0.3, 91, 66, 4)
    if e > 0.5:
        melody(s, THEME, 0, nb, 77, mode, 0, 84, 0, 0.75, 3, 321)
    crash_phrases(s, nb, 8, 86)
    return {0: 62, 2: 38, 3: 61, 4: 14}


@style('journey', 86)
def _(s, nb, e, r):
    root, mode = 62, 'major'  # D major: Scatolino walks home - brave little march (pizzicato steps, clarinet theme, strings rising)
    prog = [0, 4, 5, 3]
    for b, d in enumerate(prog_loop(prog, nb)):
        build = min(1.0, (b + 1) / max(1, nb)) * (0.5 + 0.5 * e)
        bs = deg(50, mode, d)
        for i, o in enumerate((0, 7, 4, 7)):
            s.n(b * 4 + i, 0.4, bs + o - 12, 70 + 10 * build, 1)
        for nn in chord_notes(62, mode, d):
            s.n(b * 4, 4, nn, 36 + 40 * build, 3)
        s.n(b * 4, 4, deg(38, mode, d), 60 + 15 * build, 2)
        if build > 0.4:
            s.drums(b, 'x.......x...x...', 47, 44 + 30 * build)
        if build > 0.7:
            s.drums(b, 'o.o.o.o.o.o.o.o.', 42, 40)
    melody(s, THEME, 0, nb, 74, mode, 0, 66 + 20 * e, 0, 0.9, 2, 331)
    return {0: 71, 1: 45, 2: 32, 3: 48}


@style('secret', 140)
def _(s, nb, e, r):
    root, mode = 50, 'harmonic'  # D harmonic minor: the SECRET dragon - low brass, choir, galloping toms, theme in minor on brass
    prog = [0, 0, 5, 4]
    for b, d in enumerate(prog_loop(prog, nb)):
        for i in range(12):
            s.n(b * 4 + i / 3, 0.25, deg(38, mode, d), 92 if i % 3 == 0 else 72, 2)
        for nn in chord_notes(50, mode, d):
            s.n(b * 4, 4, nn, 62 + 20 * e, 3)
            s.n(b * 4, 2, nn + 12, 64 + 20 * e, 4)
        s.drums(b, 'X..X..X.X..X..X.', 36, 110)
        s.drums(b, '....X.......X...', 38, 100)
        if e > 0.5:
            for i in range(12):
                if i % 3 == 0 or i % 3 == 2:
                    s.n(b * 4 + i / 3, 0.1, 47 if i < 6 else 45, 90, 9)
    if e > 0.55:
        melody(s, THEME, 0, nb, 62, 'harmonic', 0, 96, 0, 0.92, 3, 341)
    crash_phrases(s, nb, 4, 104)
    return {0: 61, 2: 58, 3: 52, 4: 48}


# ---------------------------------------------------------------- render a segment
STING_PROGS = {}


def fit_bars(dur, bpm):
    bar = 4 * 60 / bpm
    nb = max(1, round(dur / bar))
    fitted = nb * 4 * 60 / dur
    if abs(fitted / bpm - 1) > 0.14:
        # very short or awkward: keep nominal tempo, render enough bars, cut later
        return math.ceil(dur / bar), bpm, False
    return nb, fitted, True


# role per MIDI channel: (pan, reverb send, gain)
ROLE = {0: (0.0, 0.20, 1.0), 1: (-0.28, 0.22, 0.85), 2: (0.0, 0.03, 1.0), 3: (0.3, 0.40, 0.75),
        4: (0.35, 0.28, 0.7), 5: (-0.35, 0.35, 0.8), 6: (0.0, 0.25, 0.9), 9: (0.0, 0.10, 0.9)}


def render_parts(ev, bpm, progs):
    """render each MIDI channel on its own, fix FluidR3's out-of-phase stereo samples, then pan/reverb ourselves"""
    chans = sorted({e[4] for e in ev})
    dry, wet = None, None
    for ch in chans:
        sub = [e for e in ev if e[4] == ch]
        x = render_midi(notes_midi(sub, bpm, {ch: progs.get(ch, 0)} if ch != 9 else {}), 0.55, reverb_on=False)
        L, R = x[:, 0], x[:, 1]
        if ch == 9:
            c = np.corrcoef(L, R)[0, 1] if L.std() > 0 and R.std() > 0 else 1
            y = np.stack([L, -R if c < 0 else R], 1)
        else:
            m1, m2 = L + R, L - R
            m = m1 if (m1 ** 2).sum() >= (m2 ** 2).sum() else m2
            pan, _, _ = ROLE.get(ch, (0, 0.2, 1))
            y = st(m * 0.5, pan)
            if ch == 3:
                y = widen(mono(y), 0.8)
        _, send, g = ROLE.get(ch, (0, 0.2, 1))
        y = y * g
        if dry is None:
            dry, wet = np.zeros((0, 2)), np.zeros((0, 2))
        n = max(len(dry), len(y))
        dry, wet = fit(dry, n), fit(wet, n)
        dry[:len(y)] += y
        wet[:len(y)] += y * send
    out = mix((dry, 0, 1.0), (reverb_wet(wet, 1.8, 0.55), 0, 0.9))
    return out


CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'audio', 'music_cache')


def render_segment(mood, dur, energy=0.6, sting=False, seed=0):
    """returns stereo buffer of exactly `dur` seconds (+ sting tail if sting)."""
    if mood == 'silence' or dur <= 0.05:
        return silence(dur, True)
    key = hashlib.md5(f'{mood}|{dur:.4f}|{energy:.3f}|{sting}|{seed}|p1'.encode()).hexdigest()[:16]
    os.makedirs(CACHE, exist_ok=True)
    cp = os.path.join(CACHE, key + '.wav')
    if os.path.exists(cp):
        return load(cp)
    fn, bpm = STYLES[mood]
    nb, bpm2, exact = fit_bars(dur, bpm)
    s = Seq()
    r = np.random.default_rng(seed)
    progs = fn(s, nb, energy, r)
    end_beat = dur * bpm2 / 60
    # drop notes that start after the end; clip lengths so everything stops by the cut
    ev = []
    for (st0, d, n, v, ch) in s.ev:
        if st0 >= end_beat - 1e-6:
            continue
        ev.append((st0, min(d, end_beat - st0), n, v, ch))
    tail = 0.0
    if sting:
        # final button: tonic chord stab on lead+chords+bass + crash, on the segment end
        lastprog = progs
        mode_root = {'cool': (57, 'dorian'), 'mystery': (62, 'minor'), 'epic': (60, 'minor'), 'heist': (64, 'minor'),
                     'climax': (62, 'minor'), 'action': (57, 'minor'), 'chase': (64, 'minor'), 'glitch_build': (53, 'minor'),
                     'playful': (65, 'major'), 'romance': (65, 'major'), 'adventure': (62, 'major'), 'commentator': (67, 'major'),
                     'montage': (67, 'major'), 'warm': (67, 'major'), 'wonder': (64, 'major'), 'sad': (60, 'major'), 'luxury': (62, 'dorian'), 'news': (60, 'major'), 'explainer': (65, 'major'), 'countdown': (57, 'minor'), 'roadtrip': (55, 'major'), 'tender': (60, 'major'), 'power': (62, 'major'), 'chaos': (65, 'major'), 'mystic': (62, 'minor'), 'respawn': (67, 'major'), 'tutorial': (65, 'major'), 'perfect': (69, 'major'), 'loop': (64, 'major'), 'lag': (67, 'major'), 'corrupt': (62, 'minor'), 'showtime': (70, 'major'), 'foam': (62, 'dorian'), 'family': (65, 'major'), 'lobby': (62, 'dorian'), 'arena': (64, 'minor'), 'tycoon': (67, 'major'), 'boss': (62, 'minor'), 'anthem': (65, 'major'), 'levelup': (67, 'major'), 'homey': (62, 'major'), 'install': (57, 'major'), 'quest': (65, 'major'), 'cold': (62, 'minor'), 'carnival': (70, 'major'), 'overload': (62, 'minor'), 'search': (62, 'major'), 'brainrot': (67, 'major'), 'tarantella': (57, 'minor'), 'rich': (65, 'major'), 'journey': (62, 'major'), 'secret': (62, 'minor')}.get(mood, (60, 'major'))
        rt, md = mode_root
        b = end_beat
        for chn in [c for c in lastprog if c != 9][:3]:
            for nn in chord_notes(rt, md, 0):
                ev.append((b, 1.5, nn, 110, chn))
        ev.append((b, 1.5, rt - 24, 115, 2 if 2 in lastprog else 0))
        ev.append((b, 2, 49, 115, 9))
        ev.append((b, 0.5, 36, 120, 9))
        tail = 2.5
    x = render_parts(ev, bpm2, progs)
    n = int(round((dur + tail) * SR))
    x = fit(x, n)
    # loudness-normalise per segment (energy sets the level)
    m = mono(x[:int(dur * SR)])
    rms = np.sqrt((m ** 2).mean()) + 1e-9
    target = db(-21 + 5 * (energy - 0.6))
    x = x * min(target / rms, 8.0)
    save(cp, x, 'f32')
    return x


if __name__ == '__main__':
    # audition: python3 audio/music.py mood seconds energy out.wav
    mood, d, e = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
    out = sys.argv[4] if len(sys.argv) > 4 else f'/tmp/{mood}.wav'
    y = render_segment(mood, d, e, sting=True)
    save(out, np.clip(y, -1, 1))
    print('wrote', out, len(y) / SR)
