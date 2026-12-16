"""长郡中学校歌 · 校园广播版。All onsets and durations are in quarter notes."""
from __future__ import annotations

from dataclasses import dataclass
import json
from pathlib import Path
from random import Random


@dataclass(frozen=True)
class Note:
    part: str
    key: int
    start: float
    length: float
    touch: float


TEMPO = 80
BEATS = 96
SECONDS = BEATS * 60 / TEMPO
MELODY = json.loads(Path(__file__).with_name("melody.json").read_text(encoding="utf-8-sig"))

# The four-bar anacrusis-free prelude anticipates the last phrase at twice
# the cadence rate. The first sung note of the historical tune lands at 12 s.
INTRO = [
    [(72, 1), (72, .5), (72, .5), (67, 1), (67, 1)],
    [(69, .5), (69, .5), (67, .5), (65, .5), (62, 2)],
    [(62, 1), (60, .5), (62, .5), (65, 2)],
    [(69, 1), (67, 1), (65, 2)],
]

# Per-note accents give especially the repeated notes a direction.
ACCENTS = [
    [73, 61, 67, 66, 60], [69, 62, 60, 57, 65], [60, 52, 58, 65], [74, 65, 64],
    [70, 62, 58, 60, 68], [63, 75, 68, 72], [78, 64, 60, 68],
    [70, 61, 63, 58, 67, 64, 65], [74, 66, 71, 62],
    [75, 66, 61, 70, 67, 60, 65], [65, 60, 71, 64, 68],
    [68, 60, 63, 62, 70, 63, 67], [73, 72, 64, 67, 65, 59],
    [66, 59, 62, 66, 69], [76, 67, 68],
    [69, 74, 78], [77, 74, 69, 72], [76, 78, 82], [86, 76, 72, 79],
    [84, 74, 78, 76, 72], [80, 74, 70, 66, 73], [72, 62, 67, 74],
    [76, 70], [71],
]

# A bass, a supporting open interval and upper voices for each half-bar.
# The shared tones form the inner piano line, not an automatic block chord.
VOICINGS = {
    "C":    (36, 43, 52, 55, 60),
    "Cs":   (36, 43, 53, 55, 60),
    "C7":   (36, 43, 52, 58, 60),
    "C/Bb": (34, 43, 52, 55, 60),
    "C/E":  (40, 48, 52, 55, 60),
    "C/G":  (43, 48, 52, 55, 60),
    "F":    (41, 48, 53, 57, 60),
    "F2":   (41, 48, 55, 57, 60),
    "F/C":  (36, 48, 53, 57, 60),
    "F/A":  (45, 48, 53, 57, 60),
    "Dm":   (38, 45, 50, 53, 57),
    "Dm7":  (38, 45, 53, 57, 60),
    "Dm/F": (41, 45, 50, 53, 57),
    "Am7":  (33, 45, 52, 55, 60),
    "Gm":   (43, 50, 53, 58, 62),
    "Gm/B": (34, 46, 50, 55, 58),
    "Bb":   (34, 41, 50, 53, 58),
    "Bb2":  (34, 41, 50, 53, 60),
    "Bb/F": (41, 46, 50, 53, 58),
}
CHORDS = [
    ("C", "Gm/B"), ("Am7", "Dm"), ("Bb2", "Bb"), ("C", "F"),
    ("F2", "C/E"), ("C", "C/Bb"), ("Gm", "C"),
    ("F", "C/E"), ("Am7", "Am7"), ("Dm7", "Dm"), ("Bb", "F/A"),
    ("C", "Cs"), ("Am7", "Gm"), ("Dm/F", "C/E"), ("Dm", "F"),
    ("C", "C7"), ("F", "C"), ("Am7", "Gm"), ("Bb/F", "C"),
    ("F/C", "Gm/B"), ("Am7", "Dm"), ("Bb2", "Bb"), ("Cs", "C7"), ("F", "F2"),
]


def score() -> list[Note]:
    events: list[Note] = []
    rng = Random(1904)

    def put(part, key, start, length, touch):
        if key:
            events.append(Note(part, key, start, length, touch))

    # Human phrasing is kept separate from the quantized source data.
    for bar, row in enumerate(INTRO + MELODY):
        accents = list(ACCENTS[bar])
        pos = 0
        for key, length in row:
            if key:
                accent = accents.pop(0)
                at = 4 * bar + pos
                gate = .89 if length <= .5 else .95
                put("theme", key, at, length * gate, accent)
                # High, quiet octaves in the last refrain. Omit inner passing notes.
                if (bar in (15, 16, 17, 18, 19, 20, 21) and length >= 1
                        and key + 12 <= 85 and pos in (0, 2)):
                    put("echo", key + 12, at + .018, length * .95, 34 + (accent - 70) * .5)
            pos += length
        assert not accents and pos == 4

    # Left hand. A four-note pattern is deliberately broken at phrase endings,
    # at the start of verse one and underneath the low phrases of the melody.
    motion = (
        "acdb", "abd.", "ac.d", "adcb",
        "ab.c", "ac.b", "acdb", "acdb",
        "a.bd", "abdc", "adb.", "a.c.",
        "acbd", "abdc", "a.c.", "a.bd",
        "acdb", "abdc", "adcb", "abdc",
        "acdb", "abcd", "a.b.", "a...",
    )
    lh = [49, 47, 49, 46, 41, 43, 47, 46, 45, 49, 46, 45,
          47, 45, 49, 50, 52, 54, 54, 55, 53, 49, 48, 45]
    for bar, chords in enumerate(CHORDS):
        for half, symbol in enumerate(chords):
            t = bar * 4 + half * 2
            keys = VOICINGS[symbol]
            pattern = motion[bar]
            if half:
                pattern = {0: "ac.b", 1: "acbd", 2: "b.dc", 3: "ab.d",
                           4: "ad..", 5: "ac.b", 6: "abd.", 8: "b.cd",
                           9: "a.bc", 10: "ac.b", 11: "b.cd", 12: "adb.",
                           13: "a.cd", 14: "ac.b", 15: "bcd.", 16: "abd.",
                           17: "acbd", 18: "adcb", 19: "adbc", 20: "acdb",
                           21: "b.dc", 22: "ac..", 23: "...."}.get(bar, pattern)
            for j, char in enumerate(pattern):
                if char == ".":
                    continue
                ix = "abcde".index(char)
                touch = lh[bar] - 3 * half - [0, 8, 6, 9][j] + rng.uniform(-1.8, 1.8)
                put("keys", keys[ix], t + j / 2, 1.92 - j / 2, touch)
            if bar in (0, 2, 6, 10, 14, 15, 16, 17, 18, 19, 20, 21, 22):
                put("inner", keys[4], t + .023, 1.84, lh[bar] - 11)
            if bar in (15, 16, 17, 18, 19, 20, 21, 22) and half == 0:
                put("inner", keys[2], t + .007, 1.8, lh[bar] - 7)
    # A few upper piano responses between sung phrases, played very lightly.
    for at, key, gate, touch in [
        (3.51, 76, .47, 39), (7.5, 69, .46, 43), (11.53, 72, .46, 42),
        (14.52, 69, 1.26, 43), (15, 72, .89, 42), (15.52, 77, .42, 36),
        (26.98, 64, .74, 41), (27.48, 67, .48, 39),
        (43, 72, .92, 42), (43.51, 69, .44, 35),
        (58.93, 69, .93, 44), (59.43, 72, .5, 42),
        (78.97, 74, .73, 41), (79.46, 72, .46, 36),
        (87, 72, .82, 42), (87.53, 77, .41, 36),
        (92, 29, 3.2, 39), (92.013, 48, 3.14, 44), (92.029, 57, 3.09, 41),
        (92.054, 60, 3.03, 39), (93.05, 72, 2.06, 34), (93.56, 77, 1.62, 29),
    ]:
        put("inner", key, at, gate, touch)

    # Finger-style guitar, alternating thumb and upper strings with a handful of
    # short brushed chords. Each shape is a playable fragment on an acoustic guitar.
    guitar = {
        "C": (48, 52, 55, 60, 64), "Cs": (48, 53, 55, 60, 65),
        "C7": (48, 52, 58, 60, 64), "C/E": (52, 55, 60, 64, 67),
        "F": (41, 48, 57, 60, 65), "F/C": (48, 53, 57, 60, 65),
        "F/A": (45, 53, 57, 60, 65), "Am7": (45, 52, 55, 60, 64),
        "Dm": (50, 53, 57, 62, 65), "Dm7": (50, 53, 57, 60, 65),
        "Dm/F": (41, 50, 57, 62, 65), "Gm": (43, 50, 58, 62, 67),
        "Gm/B": (46, 50, 58, 62, 67), "Bb": (46, 53, 58, 62, 65),
        "Bb2": (46, 53, 58, 60, 65), "Bb/F": (41, 53, 58, 62, 65),
    }
    for bar in range(7, 23):
        for half in (0, 1):
            s = 4 * bar + 2 * half
            pitches = guitar[CHORDS[bar][half]]
            dynamic = 46 if bar < 11 else 42 if bar < 15 else 55 if bar < 21 else 47
            if bar == 22:
                pattern = [0, 1, 3, None] if not half else [0, 3, None, None]
            elif bar == 13:
                pattern = [0, None, 2, 3]
            elif bar in (10, 14, 18, 21) and half:
                pattern = [0, 3, 2, None]
            else:
                pattern = ([0, 2, 3, 1], [0, 3, 1, 2], [0, 4, 2, 3],
                           [0, 2, 1, 3])[(bar * 3 + half) % 4]
            for j, ix in enumerate(pattern):
                if ix is None:
                    continue
                put("guitar", pitches[ix], s + .5 * j + .021, 1.86 - .46 * j,
                    dynamic + (3 if j == 0 else -3) + rng.uniform(-5, 4))
            if 15 <= bar <= 21 and half == 0:
                for j, i in enumerate((2, 3, 4)):
                    put("guitar", pitches[i], s + .038 + .018 * j, .46, dynamic - 13 - j)
            if bar in (8, 12, 16, 17, 20, 21) and half:
                put("guitar", pitches[4], s + 1.777, .35, dynamic - 12)

    # Chamber strings. One entry per bow, with separate inner voices and a
    # countermelody that rises over the two repeated-note phrases.
    strings = {
        "vc": [
            (0, 48, 2, 39), (2, 46, 2, 41), (4, 45, 2, 42), (6, 50, 2, 41),
            (8, 46, 4, 42), (12, 48, 2, 40), (14, 41, 1.8, 33),
            (22, 46, 1, 33), (23, 45, 1, 36), (24, 43, 2, 38), (26, 48, 2, 40),
            (28, 53, 2, 43), (30, 52, 2, 40), (32, 45, 4, 45), (36, 50, 4, 47),
            (40, 46, 2, 43), (42, 45, 2, 40), (44, 48, 4, 39), (48, 45, 2, 42),
            (50, 43, 2, 43), (52, 41, 2, 45), (54, 40, 2, 42), (56, 38, 1, 42),
            (57, 40, 1, 45), (58, 41, 2, 48), (60, 48, 4, 49), (64, 53, 2, 53),
            (66, 52, 2, 52), (68, 45, 2, 54), (70, 43, 2, 54), (72, 41, 2, 55),
            (74, 48, 2, 56), (76, 48, 2, 58), (78, 46, 2, 55), (80, 45, 2, 51),
            (82, 50, 2, 49), (84, 46, 4, 50), (88, 48, 4, 47), (92, 41, 3, 42),
        ],
        "va": [
            (0, 55, 4, 35), (4, 52, 2, 35), (6, 53, 4, 39), (10, 58, 2, 39),
            (12, 55, 2, 36), (14, 57, 1.8, 31),
            (24, 58, 2, 33), (26, 55, 2, 36), (28, 57, 2, 39), (30, 55, 2, 36),
            (32, 60, 4, 39), (36, 57, 4, 41), (40, 53, 4, 37),
            (46, 60, 2, 36), (48, 55, 2, 40), (50, 58, 2, 40), (52, 57, 2, 41),
            (54, 55, 2, 40), (56, 53, 2, 41), (58, 57, 2, 44),
            (60, 60, 2, 42), (62, 58, 2, 46), (64, 57, 2, 48), (66, 55, 2, 48),
            (68, 60, 2, 49), (70, 58, 4, 50), (74, 55, 2, 50), (76, 57, 2, 49),
            (78, 55, 2, 50), (80, 52, 2, 47), (82, 53, 4, 44), (86, 58, 2, 46),
            (88, 57, 2, 44), (90, 55, 2, 41), (92, 57, 2.9, 39),
        ],
        "vn": [
            (2, 62, 2, 30), (4, 64, 2, 32), (6, 65, 4, 36), (10, 62, 2, 37),
            (12, 60, 3.6, 35), (32, 64, 4, 32), (36, 65, 2, 34), (38, 62, 2, 35),
            (40, 60, 3.4, 32), (48, 60, 2, 33), (50, 62, 2, 35), (52, 65, 2, 38),
            (54, 64, 2, 38), (56, 62, 1, 37), (57, 64, 1, 39), (58, 65, 2, 41),
            (60, 64, 2, 42), (62, 67, 1, 45), (63, 70, 1, 44), (64, 69, 2, 46),
            (66, 67, 2, 44), (68, 64, 2, 44), (70, 65, 2, 45), (72, 70, 2, 50),
            (74, 72, 2, 50), (76, 69, 2, 47), (78, 67, 2, 47), (80, 64, 2, 45),
            (82, 65, 2, 45), (84, 62, 2, 44), (86, 65, 2, 46), (88, 65, 2, 45),
            (90, 64, 2, 41), (92, 65, 2.7, 39),
        ],
    }
    for part, line in strings.items():
        for at, key, length, touch in line:
            put(part, key, at, length, touch)

    # A quiet glockenspiel underlines the bell-like piano gestures.
    for at, key, touch in [(0, 84, 44), (8, 74, 34), (14, 77, 35),
                           (32, 84, 30), (42, 77, 35), (58, 77, 36),
                           (60, 79, 30), (68, 84, 36), (72, 86, 42),
                           (76, 84, 38), (88, 81, 34), (92, 77, 33)]:
        put("bell", key, at + .02, 1.8, touch)

    assert sum(1 for e in events if e.part == "theme" and e.start >= 16) == 88
    return sorted(events, key=lambda e: e.start)
