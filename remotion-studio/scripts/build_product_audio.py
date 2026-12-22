#!/usr/bin/env python3
"""
Generic JSON-driven audio pipeline for ProductAdReel.
Reads `src/product_config.json` -> generates neural voiceover (edge-tts),
masters sidechain-ducked BGM, synthesizes micro-SFX, and writes `src/product_timeline.json` + SRT.
"""

import json
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
CONFIG_PATH = STUDIO / "src" / "product_config.json"
AUDIO_DIR = STUDIO / "public" / "audio_product"
PUBLIC_DIR = STUDIO / "public"
META_OUT = STUDIO / "src" / "product_timeline.json"
SRT_OUT = STUDIO.parent / "01_script" / "product_ad.srt"

FPS = 30
SR = 48000
TRANSITION_FRAMES = 10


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


def format_srt(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1_000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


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
            print(f"    [retry {attempt}/4] edge-tts transient error, retrying...")
            time.sleep(1.2 * attempt)
    raise RuntimeError(f"edge-tts failed after retries: {last_err}")


def normalize_voice(src_mp3: Path, out_wav: Path):
    run([
        "ffmpeg", "-y", "-i", str(src_mp3),
        "-af",
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,"
        "highpass=f=90,equalizer=f=3600:t=q:w=1.2:g=2.2,"
        "loudnorm=I=-15:TP=-1.5:LRA=9",
        "-ar", str(SR), "-ac", "2",
        str(out_wav),
    ])
    src_mp3.unlink(missing_ok=True)


def synth_sfx():
    # Soft editorial whoosh
    dur = 0.30
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = np.random.default_rng(14).normal(0, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 1.7
    k1 = np.hanning(17); k1 /= k1.sum()
    k2 = np.hanning(5); k2 /= k2.sum()
    band = np.convolve(n, k2, mode="same") - np.convolve(n, k1, mode="same") * 0.55
    write_wav(AUDIO_DIR / "sfx_whoosh.wav", np.stack([band * env * 0.28, band * env * 0.28], axis=1))

    # Crisp camera shutter
    dur = 0.14
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(64)
    b1 = rng.normal(0, 1, len(t)) * np.exp(-((t - 0.012) ** 2) / (2 * 0.004 ** 2))
    b2 = rng.normal(0, 1, len(t)) * np.exp(-((t - 0.05) ** 2) / (2 * 0.005 ** 2)) * 0.65
    shutter = (b1 + b2) * 0.38
    write_wav(AUDIO_DIR / "sfx_shutter.wav", np.stack([shutter, shutter], axis=1))

    # Subtle gentle pop
    dur = 0.10
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 620 + 460 * np.exp(-t * 36)
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35) * 0.20
    write_wav(AUDIO_DIR / "sfx_pop.wav", np.stack([pop, pop], axis=1))


def prepare_bgm(src_path: Path, start_sec: float, total_sec: float, voice_env: np.ndarray, out_wav: Path):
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
    fade_in = np.minimum(1.0, t / 0.35)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.3))
    gain = (0.42 - 0.23 * voice_env[:n]) * fade_in * fade_out
    write_wav(out_wav, audio * gain[:, None])


def main():
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    synth_sfx()

    voice = cfg.get("voice", "zh-CN-XiaoxiaoNeural")
    rate = cfg.get("voiceRate", "+12%")
    scenes = cfg["scenes"]

    entries = []
    srt_blocks = []
    eff_start = 0
    cap_idx = 1

    for idx, sc in enumerate(scenes):
        sid = sc["id"]
        print(f"[{sid}] Generating {voice} voiceover...")
        mp3 = AUDIO_DIR / f"{sid}_raw.mp3"
        wav = AUDIO_DIR / f"{sid}.wav"
        gen_tts(sc["voiceover"], voice, rate, mp3)
        normalize_voice(mp3, wav)
        vdur = probe_duration(wav)
        overlap_pad = (TRANSITION_FRAMES / FPS) if idx < len(scenes) - 1 else 0.0
        dur = max(3.2, vdur + float(sc.get("padAfter", 0.25)) + overlap_pad)
        dur_frames = int(round(dur * FPS))
        actual_dur = dur_frames / FPS

        lines = sc["chunks"]
        total_chars = sum(len("".join(line)) for line in lines)
        karaoke_lines = []
        cursor_sec = 0.04
        speech_span = max(0.5, vdur - 0.06)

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
            abs_start = eff_start / FPS + cursor_sec
            srt_blocks.append(
                f"{cap_idx}\n{format_srt(abs_start)} --> {format_srt(abs_start + line_dur)}\n{''.join(line_words)}\n"
            )
            cap_idx += 1
            cursor_sec += line_dur

        entries.append({
            "id": sid,
            "audioFile": f"audio_product/{sid}.wav",
            "effectiveStartFrame": eff_start,
            "voiceDurSec": round(vdur, 4),
            "durationSec": round(actual_dur, 4),
            "durationInFrames": dur_frames,
            "karaoke": karaoke_lines,
        })
        print(f"    -> {sid}.wav | voice={vdur:.2f}s dur={actual_dur:.2f}s ({dur_frames}f)")
        eff_start += dur_frames - (TRANSITION_FRAMES if idx < len(scenes) - 1 else 0)

    total_frames = eff_start
    total_sec = total_frames / FPS

    n = int(total_sec * SR)
    env = np.zeros(n)
    for sc in entries:
        s0 = int((sc["effectiveStartFrame"] / FPS) * SR)
        s1 = min(n, int((sc["effectiveStartFrame"] / FPS + sc["voiceDurSec"]) * SR))
        if s1 > s0:
            env[s0:s1] = 1.0
    win = int(0.16 * SR)
    k = np.hanning(win); k /= k.sum()
    env = np.convolve(env, k, mode="same")

    bgm_src = PUBLIC_DIR / cfg.get("bgmFile", "media/bgm_c.mp3")
    print(f"Mastering BGM ({bgm_src.name} -> {total_sec:.2f}s)...")
    prepare_bgm(bgm_src, float(cfg.get("bgmStartSec", 2.0)), total_sec, env, AUDIO_DIR / "bgm_product.wav")

    SRT_OUT.write_text("\n".join(srt_blocks), encoding="utf-8")
    META_OUT.write_text(
        json.dumps({
            "fps": FPS,
            "width": 1080,
            "height": 1920,
            "transitionFrames": TRANSITION_FRAMES,
            "totalFrames": total_frames,
            "totalSec": round(total_sec, 3),
            "scenes": entries,
        }, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"DONE! Total: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    sys.exit(main())
