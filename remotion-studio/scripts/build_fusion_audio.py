#!/usr/bin/env python3
"""
Audio pipeline for v0.7 FusionMasterReel.
Reads `src/fusion_config.json` -> builds tailored voiceover, sidechain-ducked BGM,
and writes `src/fusion_timeline.json` + `01_script/fusion_master.srt`.
"""

import json
import subprocess
import sys
import time
import wave
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
CFG_PATH = STUDIO / "src" / "fusion_config.json"
PUBLIC_DIR = STUDIO / "public"
OUT_DIR = PUBLIC_DIR / "audio_fusion"
META_OUT = STUDIO / "src" / "fusion_timeline.json"
SRT_OUT = STUDIO.parent / "01_script" / "fusion_master.srt"

FPS = 30
SR = 48000
TRANSITION_FRAMES = 8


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
    fade_in = np.minimum(1.0, t / 0.25)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.1))
    gain = (0.44 - 0.24 * voice_env[:n]) * fade_in * fade_out
    write_wav(out_wav, audio * gain[:, None])


def main():
    cfg = json.loads(CFG_PATH.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    voice = cfg.get("voice", "zh-CN-XiaoyiNeural")
    rate = cfg.get("voiceRate", "+16%")
    beats = cfg["beats"]

    entries = []
    srt_blocks = []
    eff_start = 0
    cap_idx = 1

    for idx, b in enumerate(beats):
        bid = b["id"]
        mp3 = OUT_DIR / f"{bid}_raw.mp3"
        wav = OUT_DIR / f"{bid}.wav"
        print(f"[{bid}] Generating {voice} ({rate})...")
        gen_tts(b["voiceover"], voice, rate, mp3)
        normalize_voice(mp3, wav)
        vdur = probe_duration(wav)
        overlap_pad = (TRANSITION_FRAMES / FPS) if idx < len(beats) - 1 else 0.0
        dur = max(3.6, vdur + float(b.get("padAfter", 0.16)) + overlap_pad)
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
            abs_start = eff_start / FPS + cursor_sec
            srt_blocks.append(
                f"{cap_idx}\n{format_srt(abs_start)} --> {format_srt(abs_start + line_dur)}\n{''.join(line_words)}\n"
            )
            cap_idx += 1
            cursor_sec += line_dur

        entries.append({
            "id": bid,
            "audioFile": f"audio_fusion/{bid}.wav",
            "effectiveStartFrame": eff_start,
            "voiceDurSec": round(vdur, 4),
            "durationSec": round(actual_dur, 4),
            "durationInFrames": dur_frames,
            "karaoke": karaoke_lines,
        })
        print(f"    -> {bid}.wav | voice={vdur:.2f}s dur={actual_dur:.2f}s ({dur_frames}f)")
        eff_start += dur_frames - (TRANSITION_FRAMES if idx < len(beats) - 1 else 0)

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

    bgm_src = PUBLIC_DIR / cfg["bgmFile"]
    print(f"Mastering BGM ({bgm_src.name} -> {total_sec:.2f}s)...")
    prepare_bgm(bgm_src, float(cfg.get("bgmStartSec", 4.0)), total_sec, env, OUT_DIR / "bgm_fusion.wav")

    SRT_OUT.write_text("\n".join(srt_blocks), encoding="utf-8")
    META_OUT.write_text(
        json.dumps({
            "fps": FPS,
            "width": 1080,
            "height": 1920,
            "transitionFrames": TRANSITION_FRAMES,
            "totalFrames": total_frames,
            "totalSec": round(total_sec, 3),
            "bgmFile": "audio_fusion/bgm_fusion.wav",
            "beats": entries,
        }, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"DONE! FusionMasterReel total: {total_sec:.2f}s ({total_frames}f)")


if __name__ == "__main__":
    sys.exit(main())
