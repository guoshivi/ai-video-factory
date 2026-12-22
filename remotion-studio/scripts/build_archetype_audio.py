#!/usr/bin/env python3
"""
Builds tailored voiceovers, mastered sidechain-ducked BGM, and micro-SFX
for all 3 distinct v0.6 video archetypes (FastCut18s, NativeUGC30s, Showcase3D25s).
Reads `src/archetypes_config.json` -> writes `src/archetypes_timeline.json`
and audio files under `public/audio_archetypes/<archetype>/`.
"""

import json
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
CFG_PATH = STUDIO / "src" / "archetypes_config.json"
PUBLIC_DIR = STUDIO / "public"
OUT_ROOT = PUBLIC_DIR / "audio_archetypes"
META_OUT = STUDIO / "src" / "archetypes_timeline.json"

FPS = 30
SR = 48000


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Cmd failed: {' '.join(map(str, cmd))}\n{res.stderr}")
    return res.stdout


def probe_duration(path: Path) -> float:
    return float(
        run([
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ]).strip()
    )


def write_wav(path: Path, data: np.ndarray, sr: int = SR):
    data = np.clip(data, -0.98, 0.98)
    pcm = (data * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2 if pcm.ndim == 2 else 1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def gen_tts(text: str, voice: str, rate: str, out_mp3: Path):
    last_err = None
    for attempt in range(1, 5):
        v = voice if attempt <= 3 else "zh-CN-XiaoyiNeural"
        try:
            run([
                sys.executable, "-m", "edge_tts",
                "--voice", v,
                f"--rate={rate}",
                "--text", text,
                "--write-media", str(out_mp3),
            ])
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception as e:
            last_err = e
            print(f"    [retry {attempt}/4] edge-tts error, retrying...")
            time.sleep(1.2 * attempt)
    raise RuntimeError(f"edge-tts failed: {last_err}")


def normalize_voice(src_mp3: Path, out_wav: Path):
    run([
        "ffmpeg", "-y", "-i", str(src_mp3),
        "-af",
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,"
        "highpass=f=90,equalizer=f=3600:t=q:w=1.2:g=2.2,"
        "loudnorm=I=-15:TP=-1.5:LRA=9",
        "-ar", str(SR), "-ac", "2",
        str(out_wav),
    ])
    src_mp3.unlink(missing_ok=True)


def synth_sfx(sfx_dir: Path):
    sfx_dir.mkdir(parents=True, exist_ok=True)
    # 1. Punchy sub-bass hit (FastCut)
    dur = 0.22
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 155 * np.exp(-t * 18) + 42
    kick = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 14) * 0.55
    write_wav(sfx_dir / "sfx_kick.wav", np.stack([kick, kick], axis=1))

    # 2. Pen / marker swoosh (NativeUGC hand-drawn circle)
    dur = 0.28
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = np.random.default_rng(77).normal(0, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 1.4
    k1 = np.hanning(11); k1 /= k1.sum()
    k2 = np.hanning(3); k2 /= k2.sum()
    marker = (np.convolve(n, k2, mode="same") - np.convolve(n, k1, mode="same") * 0.7) * env * 0.22
    write_wav(sfx_dir / "sfx_marker.wav", np.stack([marker, marker], axis=1))

    # 3. 3D glassy shimmer whoosh (3DShowcase)
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 1.6
    shimmer = (
        np.sin(2 * np.pi * 523.25 * t) * 0.10
        + np.sin(2 * np.pi * 783.99 * t) * 0.08
        + np.sin(2 * np.pi * 1046.5 * t) * 0.05
    ) * env
    write_wav(sfx_dir / "sfx_shimmer.wav", np.stack([shimmer, shimmer], axis=1))


def prepare_bgm(src_path: Path, start_sec: float, total_sec: float, voice_env: np.ndarray, out_wav: Path, base_gain=0.42, duck_depth=0.23):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error",
        "-ss", f"{start_sec:.2f}", "-t", f"{total_sec + 0.5:.3f}",
        "-i", str(src_path),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-f", "f32le", "-ac", "2", "-ar", str(SR), "-",
    ])
    audio = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    n = int(total_sec * SR)
    if len(audio) < n:
        audio = np.vstack([audio, np.zeros((n - len(audio), 2))])
    else:
        audio = audio[:n]

    t = np.arange(n) / SR
    fade_in = np.minimum(1.0, t / 0.25)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.1))
    gain = (base_gain - duck_depth * voice_env[:n]) * fade_in * fade_out
    write_wav(out_wav, audio * gain[:, None])


def build_archetype(name: str, arch_cfg: dict) -> dict:
    print(f"\n=== Building audio for archetype: {name} ===")
    adir = OUT_ROOT / name
    adir.mkdir(parents=True, exist_ok=True)
    voice = arch_cfg["voice"]
    rate = arch_cfg["voiceRate"]
    trans_frames = int(arch_cfg.get("transitionFrames", 6))
    beats = arch_cfg["beats"]

    entries = []
    eff_start = 0

    for idx, b in enumerate(beats):
        bid = b["id"]
        mp3 = adir / f"{bid}_raw.mp3"
        wav = adir / f"{bid}.wav"
        print(f"  [{bid}] TTS ({voice} {rate})...")
        gen_tts(b["voiceover"], voice, rate, mp3)
        normalize_voice(mp3, wav)
        vdur = probe_duration(wav)
        overlap_pad = (trans_frames / FPS) if idx < len(beats) - 1 else 0.0
        min_dur = 2.4 if name == "fast_cut" else 3.4
        dur = max(min_dur, vdur + float(b.get("padAfter", 0.18)) + overlap_pad)
        dur_frames = int(round(dur * FPS))
        actual_dur = dur_frames / FPS

        lines = b["chunks"]
        total_chars = sum(len("".join(line)) for line in lines)
        karaoke_lines = []
        cursor_sec = 0.03
        speech_span = max(0.4, vdur - 0.05)

        for line_words in lines:
            line_chars = len("".join(line_words))
            line_dur = speech_span * (line_chars / max(1, total_chars))
            word_items = []
            wc = cursor_sec
            for w in line_words:
                wd = line_dur * (len(w) / max(1, line_chars))
                word_items.append({
                    "word": w,
                    "startFrame": int(round(wc * FPS)),
                    "endFrame": int(round((wc + wd) * FPS)),
                })
                wc += wd
            karaoke_lines.append({
                "text": " ".join(line_words),
                "startFrame": int(round(cursor_sec * FPS)),
                "endFrame": int(round((cursor_sec + line_dur) * FPS)),
                "words": word_items,
            })
            cursor_sec += line_dur

        entries.append({
            "id": bid,
            "audioFile": f"audio_archetypes/{name}/{bid}.wav",
            "effectiveStartFrame": eff_start,
            "voiceDurSec": round(vdur, 4),
            "durationSec": round(actual_dur, 4),
            "durationInFrames": dur_frames,
            "karaoke": karaoke_lines,
        })
        print(f"    -> {bid}.wav | voice={vdur:.2f}s dur={actual_dur:.2f}s ({dur_frames}f)")
        eff_start += dur_frames - (trans_frames if idx < len(beats) - 1 else 0)

    total_frames = eff_start
    total_sec = total_frames / FPS

    n = int(total_sec * SR)
    env = np.zeros(n)
    for sc in entries:
        s0 = int((sc["effectiveStartFrame"] / FPS) * SR)
        s1 = min(n, int((sc["effectiveStartFrame"] / FPS + sc["voiceDurSec"]) * SR))
        if s1 > s0:
            env[s0:s1] = 1.0
    win = int(0.14 * SR)
    k = np.hanning(win); k /= k.sum()
    env = np.convolve(env, k, mode="same")

    bgm_src = PUBLIC_DIR / arch_cfg["bgmFile"]
    base_gain = 0.48 if name == "fast_cut" else 0.38
    duck_depth = 0.24 if name == "fast_cut" else 0.21
    prepare_bgm(
        bgm_src,
        float(arch_cfg.get("bgmStartSec", 3.0)),
        total_sec,
        env,
        adir / "bgm.wav",
        base_gain=base_gain,
        duck_depth=duck_depth,
    )
    print(f"  => {name} total: {total_sec:.2f}s ({total_frames}f)")
    return {
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "transitionFrames": trans_frames,
        "totalFrames": total_frames,
        "totalSec": round(total_sec, 3),
        "bgmFile": f"audio_archetypes/{name}/bgm.wav",
        "beats": entries,
    }


def main():
    cfg = json.loads(CFG_PATH.read_text(encoding="utf-8"))
    synth_sfx(OUT_ROOT / "sfx")
    out = {}
    for arch_name, arch_cfg in cfg["archetypes"].items():
        out[arch_name] = build_archetype(arch_name, arch_cfg)
    META_OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nALL ARCHETYPE AUDIO READY -> {META_OUT}")


if __name__ == "__main__":
    sys.exit(main())
