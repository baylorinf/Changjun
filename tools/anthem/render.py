# /// script
# requires-python = ">=3.13,<3.14"
# dependencies = [
#     "numpy==2.5.5",
#     "scipy==1.18.1",
#     "soundfile==0.14.0",
#     "pyloudnorm==0.2.0",
#     "imageio-ffmpeg==0.8.2",
# ]
# ///
"""Render the 72-second campus radio arrangement and verify the encoded loop."""
from __future__ import annotations

import argparse
from collections import defaultdict
from fractions import Fraction
from functools import lru_cache
import json
import math
import os
import subprocess

import imageio_ffmpeg
import numpy as np
import pyloudnorm as pyln
from scipy import ndimage, signal
import soundfile as sf

from samples import INDEX, ROOT, WORK, prepare, sample_file
from score import SECONDS, TEMPO, Note, score

SR = 48000
N = round(SR * SECONDS)
EXTRA = 4 * SR
OUTPUT = ROOT / "assets" / "anthem.mp3"
WAV = WORK / "anthem.wav"
METER = pyln.Meter(SR)
SEED = 19041912

# Time offset in milliseconds at the downbeat of each measure. All 24 bars
# return to the same clock, with the last phrase allowed to breathe.
PHRASING = (0, -11, -19, 20, 0, 4, -16, 18, 8, -9, -13, 21,
            3, -17, 6, 18, -15, -24, -36, -21, -27, -12, 14, 55, 0)

# Stereo position, stereo width, room send, rumble filter, top roll-off.
SPACE = {
    "theme": (-.02, .78, .25, 74, 15000),
    "keys": (-.05, .67, .17, 31, 9600),
    "inner": (-.03, .73, .23, 35, 10500),
    "echo": (.07, .86, .42, 180, 9000),
    "guitar": (.33, .20, .26, 102, 11200),
    "vc": (.13, .79, .32, 52, 8600),
    "va": (-.13, .84, .36, 118, 8200),
    "vn": (-.30, .87, .41, 163, 8800),
    "bell": (-.16, .96, .63, 420, 10000),
}
PIANO = {"theme", "keys", "inner", "echo"}
STRINGS = {"vc", "va", "vn"}
# Approximate cents applied to the piano's individual sampled keys. Preserve
# subtle natural stretch while matching the guitar and sections in the centre.
ADJUST = {27: 8, 30: 7, 33: 6, 36: 7, 39: 8, 42: 5, 45: 5, 48: 5,
          51: 1, 54: 4, 57: 0, 60: 0, 63: 0, 66: 3, 69: 0, 72: -2,
          75: -1, 78: -2, 81: -3, 84: -3}
LEVEL = {
    "theme": .090, "keys": .042, "inner": .032, "echo": .016,
    "guitar": .022, "vc": .0185, "va": .012, "vn": .0125, "bell": .0043,
}
BASE_TOUCH = {"theme": 70, "keys": 47, "inner": 42, "echo": 36,
              "guitar": 48, "vc": 46, "va": 43, "vn": 43, "bell": 38}


def db(x):
    return 20 * np.log10(np.maximum(x, 1e-10))


def amp(x):
    return 10 ** (x / 20)


def rms(x):
    return float(np.mean(x * x, dtype=np.float64) ** .5)


def sec(beat):
    return beat * 60 / TEMPO + .031 + np.interp(beat / 4, np.arange(25), PHRASING) / 1000


def filt(samples, cutoff, kind, order=2):
    sos = signal.butter(order, cutoff, btype=kind, fs=SR, output="sos").astype("f")
    return signal.sosfilt(sos, samples, axis=0)


def sample_key(n: Note):
    if n.part in PIANO:
        base = round(n.key / 3) * 3
        if base < 60:
            vel = 4 if n.touch < 45 else 6
        elif base < 78:
            vel = 6 if n.touch < 59 else 8 if n.touch < 72 else 10
        else:
            vel = 6 if n.touch < 55 else 8
        return f"p{base}-{vel}", base, ADJUST[base]
    if n.part == "guitar":
        return f"g{n.key}-{1 if n.touch < 54 else 2}", n.key, 0
    name = "gl" if n.part == "bell" else n.part
    index = [int(k[len(name):]) for k in INDEX["files"] if k.startswith(name)]
    base = min(index, key=lambda p: abs(n.key - p))
    return f"{name}{base}", base, -10 if name == "gl" else 0


def piano_pair(x, base, delta):
    """Align the near mics only where their sum would cancel the note."""
    a, b = x[:SR // 2].T
    if np.corrcoef(a, b)[0, 1] < 0:
        centre = len(a) - 1
        limit = round(SR / (440 * 2 ** ((base + delta - 69) / 12)) * .57)
        corr = signal.correlate(a, b, method="fft")
        offset = int(corr[centre - limit:centre + limit + 1].argmax()) - limit
        if offset:
            delayed = 1 if offset > 0 else 0
            x[abs(offset):, delayed] = x[:-abs(offset), delayed].copy()
            x[:abs(offset), delayed] = 0
    # The AB microphones span the entire keyboard, so restrict the apparent
    # width to the player’s seat. Keep a slight bass-left / treble-right tilt.
    ratio = float(np.clip((54 - base) * .043, -1.3, 1.2))
    fix = .83 * (ratio - db(rms(a) / rms(b)))
    x[:, 0] *= amp(fix * .5)
    x[:, 1] *= amp(-fix * .5)
    return x


@lru_cache(maxsize=96)
def sampler(key, delta, cents):
    x, sr = sf.read(sample_file(key), frames=6 * SR, dtype="float32", always_2d=True)
    factor = SR / sr * 2 ** (-(delta + cents / 100) / 12)
    if abs(factor - 1) > .0001:
        frac = Fraction(factor).limit_denominator(2600)
        x = signal.resample_poly(x, frac.numerator, frac.denominator, axis=0)
    # Trim only the silence before the played attack. Leave the bow noise intact.
    threshold = .025 * np.max(np.abs(x[:SR]))
    index = np.argmax(np.max(np.abs(x[:SR]), axis=1) >= threshold)
    x = x[max(0, index - round(.003 * SR)):]
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    if key.startswith("p"):
        x = piano_pair(x, int(key[1:3]), delta)
    # Normalise the early body, keeping small note-to-note energy differences.
    if key.startswith("v"):
        ref = rms(x[int(.21 * SR):int(1.33 * SR)])
    elif key.startswith("gl"):
        ref = rms(x[int(.008 * SR):int(.55 * SR)])
    else:
        ref = rms(x[:int(.31 * SR)])
    x *= 1 / max(.0005, ref)
    return x


def render_part(name, notes, rng):
    samples = np.zeros((N + EXTRA, 2), dtype="f")
    pan, width, send, hpf, lpf = SPACE[name]
    for note in notes:
        key, base, cents = sample_key(note)
        recording = sampler(key, note.key - base, cents)
        span = sec(note.start + note.length) - sec(note.start)
        velocity = note.touch / BASE_TOUCH[name]
        gain = LEVEL[name] * velocity ** (1.57 if name in PIANO else 1.42)
        # Strings begin breathing just before the pulse. Other members of the
        # ensemble answer the melody by a few milliseconds.
        if name in STRINGS:
            offset = rng.normal(-.132, .013)
            attack, release = (.21, .4)
            span = span + .05
            if note.start == 0:
                offset, attack = (0, .35)
        elif name == "guitar":
            offset = rng.normal(.003, .009)
            attack, release = .003, .16
        elif name == "bell":
            offset = rng.normal(.005, .007)
            attack, release = .001, 1.25
        else:
            offset = rng.normal(.006 if name == "theme" else -.002, .006)
            attack = .0013
            release = .24 if name == "theme" else .36 if note.key < 52 else .28
            if name == "theme" and note.length > .5:
                release += .14
            if note.start >= 92:
                release = .84
            if note.key < 40:
                gain *= .82
            if note.key > 76:
                gain *= .87
        start = round((sec(note.start) + offset) * SR)
        count = min(len(recording), round((span + release) * SR))
        assert 0 <= start and start + count < len(samples)
        wave = recording[:count]
        u = np.arange(count, dtype=np.float32) / SR
        env = np.minimum(1, u / attack)
        if name in STRINGS:
            env = np.sin(env * (np.pi / 2)) ** 2
            env *= .9 + .16 * np.sin(np.pi * u / (span + release))
        # A damper closes appreciably earlier than an orchestral bow lifts.
        v = np.maximum(0, (u - span) / release)
        env *= np.cos(v * (np.pi / 2)) ** (2 if name in STRINGS else 4)
        samples[start:start+count] += wave * (gain * env[:, None])
    samples = filt(filt(samples, hpf, "highpass"), lpf, "lowpass")
    mid = (samples[:, 0] + samples[:, 1]) * .5
    side = (samples[:, 0] - samples[:, 1]) * (.5 * width)
    samples[:, 0] = (mid + side) * math.sqrt(1 - pan)
    samples[:, 1] = (mid - side) * math.sqrt(1 + pan)
    return samples, send


def room(send, rng):
    """Original stereo room response, with a shorter decay at high frequencies."""
    left = [(.017, .45), (.031, -.26), (.045, .20), (.051, .25), (.071, -.13)]
    right = [(.020, .41), (.027, .28), (.039, -.23), (.062, .22), (.074, -.12)]
    size = round(2.9 * SR)
    common = rng.standard_normal(size).astype("f")
    t = np.arange(size, dtype=np.float32) / SR
    result = np.zeros_like(send)
    for k, reflections in enumerate((left, right)):
        noise = (.36 * common + .93 * rng.standard_normal(size)).astype("f")
        diffuse = np.zeros(size, dtype="f")
        for lo, hi, reverb_time, energy in [
                (120, 660, 2.38, .96), (660, 3600, 2.04, .81), (3600, 11000, 1.25, .36)]:
            band = filt(noise, (lo, hi), "bandpass")
            diffuse += band * (energy * np.exp(-6.91 * t / reverb_time))
        diffuse *= np.clip((t - .025) / .059, 0, 1)
        impulse = diffuse * (.92 / np.linalg.norm(diffuse))
        for delay, gain in reflections:
            impulse[round(delay * SR)] += gain
        source = .78 * send[:, k] + .22 * send[:, 1 - k]
        result[:, k] = signal.oaconvolve(source, impulse)[:len(send)]
    result = filt(filt(result, 140, "highpass"), 8900, "lowpass")
    return result * (rms(send) / rms(result))


def master(dry, bus, rng):
    audio = dry + room(bus, rng)
    # Carry the complete previous tail into the first beat of each iteration.
    audio[:EXTRA] += audio[N:]
    audio = filt(audio[:N], 29, "highpass")
    # Gentle broad low-mid cut, a short look-ahead, and a transparent gain
    # envelope. The meter is independent of the sample-peak limiter.
    audio -= .11 * filt(audio, (175, 460), "bandpass", 1)
    audio *= amp(-17.6 - METER.integrated_loudness(audio))
    level = np.mean(audio.reshape(-1, 240, 2) ** 2, axis=(1, 2))
    level = np.sqrt(ndimage.gaussian_filter1d(level, 10, mode="wrap"))
    reduction = np.maximum(0, db(level) + 18.5) * .25
    reduction = ndimage.gaussian_filter1d(reduction, 15, mode="wrap")
    audio *= amp(-np.repeat(reduction, 240))[:, None]
    audio *= amp(-17.0 - METER.integrated_loudness(audio))
    peak = np.max(np.abs(audio.reshape(-1, 48, 2)), axis=(1, 2))
    peak = ndimage.maximum_filter1d(peak, 13, mode="wrap")
    need = np.minimum(0, -1.85 - db(peak))
    release = np.empty_like(need)
    last = 0
    for i, required in enumerate(need):
        last = min(float(required), .986 * last)
        release[i] = last
    recovery = ndimage.gaussian_filter1d(release, 1.8, mode="wrap")
    audio *= amp(np.repeat(recovery, 48))[:, None]
    # Sub-millisecond guards prevent a discontinuity on players that do not
    # honour LAME's gapless tags. The sustain still overlaps the next downbeat.
    ramp = np.sin(np.linspace(0, np.pi / 2, 40)) ** 2
    audio[:len(ramp)] *= ramp[:, None]
    audio[-len(ramp):] *= ramp[::-1, None]
    return audio


def ffmpeg(*args):
    exe = imageio_ffmpeg.get_ffmpeg_exe()
    return subprocess.check_output([exe, "-v", "error", "-nostdin", *map(str, args)])


def stats(name, x):
    assert x.shape == (N, 2)
    peak = max(np.max(np.abs(signal.resample_poly(x[:, ch], 4, 1))) for ch in range(2))
    jf = int(SR * .1)
    data = {
        "seconds": N / SR,
        "channels": int(x.shape[1]),
        "sample_rate": SR,
        "LUFS-I": round(float(METER.integrated_loudness(x)), 2),
        "dBTP_4x": round(float(db(peak)), 2),
        "correlation": round(float(np.corrcoef(x.T)[0, 1]), 3),
        "L_minus_R_dB": round(float(db(rms(x[:, 0]) / rms(x[:, 1]))), 2),
        "join_jump_dBFS": round(float(db(np.max(abs(x[-1] - x[0])))), 1),
        "tail_100ms_dBFS": round(float(db(rms(x[-jf:]))), 1),
    }
    print(name, data, flush=True)
    assert -19.0 < data["LUFS-I"] < -15.0
    assert data["dBTP_4x"] <= -.9 and data["correlation"] > .35
    assert abs(data["L_minus_R_dB"]) < 1 and data["join_jump_dBFS"] < -65
    return data


def encode():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    staging = WORK / "anthem-encoded.mp3"
    source = ("Salamander Grand Piano V3 by Alexander Holm (CC BY 3.0, "
              "repitched, shaped, mixed) https://github.com/sfzinstruments/SalamanderGrandPiano "
              "https://creativecommons.org/licenses/by/3.0/ | VSCO 2 CE (CC0) | Meta Steel Guitar (CC0)")
    ffmpeg("-y", "-i", WAV, "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "256k",
           "-ar", SR, "-ac", 2, "-write_xing", 1, "-id3v2_version", 3,
           "-metadata", "title=长郡中学校歌（校园广播版）",
           "-metadata", "composer=黄铭功", "-metadata", "artist=郡园广播",
           "-metadata", "comment=" + source, staging)
    packed = ffmpeg("-i", staging, "-f", "f32le", "-ac", 2, "-ar", SR, "pipe:1")
    decoded = np.frombuffer(packed, dtype="<f4").reshape(-1, 2)
    results = {"WAV": stats("WAV", sf.read(WAV, dtype="float32")[0]),
               "MP3": stats("MP3", decoded)}
    (WORK / "anthem-check.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    os.replace(staging, OUTPUT)


def render(keep_stems=False):
    rng = np.random.default_rng(SEED)
    tracks = defaultdict(list)
    for note in score():
        tracks[note.part].append(note)
    dry = np.zeros((N + EXTRA, 2), dtype="f")
    bus = np.zeros_like(dry)
    for name, notes in tracks.items():
        x, amount = render_part(name, notes, rng)
        print(f"{name:7} {len(notes):3} notes   {db(rms(x)):6.1f} dB RMS", flush=True)
        dry += x
        bus += x * amount
        if keep_stems:
            sf.write(WORK / f"{name}.wav", x[:N], SR, subtype="FLOAT")
    sampler.cache_clear()
    mix = master(dry, bus, rng)
    sf.write(WAV, mix, SR, subtype="PCM_24")
    encode()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stems", action="store_true", help="Also export the individual instruments")
    parser.add_argument("--encode-only", action="store_true", help="Encode and verify an existing master")
    args = parser.parse_args()
    if args.encode_only:
        encode()
    else:
        prepare()
        render(args.stems)
