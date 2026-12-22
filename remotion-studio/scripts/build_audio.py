#!/usr/bin/env python3
"""
Generates high-quality neural Chinese voiceover (edge-tts, with macOS `say` fallback),
exact scene timings, SRT subtitles, a modern synth BGM bed (sidechain-ducked),
and crisp transition/UI sound effects (all local, $0, copyright-free).
"""

import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
AUDIO_DIR = STUDIO / "public" / "audio"
META_OUT = STUDIO / "src" / "generated_timeline.json"
SRT_OUT = STUDIO.parent / "01_script" / "showcase_subtitles.srt"

FPS = 30
SR = 48000
VOICE = "zh-CN-YunxiNeural"
RATE = "+12%"

SCENES = [
    {
        "id": "S01",
        "voiceover": "不花一分钱订阅费，也能搭出一套电影级的开源视频工作室？",
        "captions": [
            {"text": "不花一分钱订阅费", "ratio": 0.44},
            {"text": "也能搭出电影级开源视频工作室？", "ratio": 0.56},
        ],
        "pad_after": 0.35,
    },
    {
        "id": "S02",
        "voiceover": "传统做法来回切六个软件，还容易抽卡烧钱。换成开源工程流，一份配置就能管全局，改完秒重出。",
        "captions": [
            {"text": "传统做法切 6 个软件，还容易抽卡烧钱", "ratio": 0.46},
            {"text": "换成开源工程流，一份配置管全局", "ratio": 0.34},
            {"text": "改完秒重出", "ratio": 0.20},
        ],
        "pad_after": 0.38,
    },
    {
        "id": "S03",
        "voiceover": "整条流水线分成四层：Agent 控节奏，神经配音对字幕，Remotion 做真动效，FFmpeg 负责混音导出。",
        "captions": [
            {"text": "整条流水线分四层：", "ratio": 0.20},
            {"text": "Agent 控节奏 · 神经配音对字幕", "ratio": 0.38},
            {"text": "Remotion 真动效 · FFmpeg 混音导出", "ratio": 0.42},
        ],
        "pad_after": 0.38,
    },
    {
        "id": "S04",
        "voiceover": "先锁母版和静帧看节奏，再让本地免费引擎接手后期，动画、字幕、混音全部零积分消耗。",
        "captions": [
            {"text": "先锁母版和静帧看节奏", "ratio": 0.34},
            {"text": "本地免费引擎接手后期", "ratio": 0.32},
            {"text": "动画 · 字幕 · 混音全部 0 积分", "ratio": 0.34},
        ],
        "pad_after": 0.35,
    },
    {
        "id": "S05",
        "voiceover": "文案和配色全在 JSON 里，Agent 和你都能直接改，导出的字幕还能无缝拖进剪映或达芬奇精修。",
        "captions": [
            {"text": "文案和配色全在 JSON 里", "ratio": 0.33},
            {"text": "Agent 和你都能直接改", "ratio": 0.28},
            {"text": "字幕还能无缝拖进剪映 / 达芬奇精修", "ratio": 0.39},
        ],
        "pad_after": 0.35,
    },
    {
        "id": "S06",
        "voiceover": "零订阅，真动效，随时接 AI 生成。你现在看到的整条视频，就是它自己跑出来的。",
        "captions": [
            {"text": "零订阅 · 真动效 · 随时接 AI 生成", "ratio": 0.46},
            {"text": "你正在看的整条视频，就是它跑出来的", "ratio": 0.54},
        ],
        "pad_after": 0.85,
    },
]


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Cmd failed: {' '.join(map(str, cmd))}\n{res.stderr}")
    return res.stdout


def probe_duration(path: Path) -> float:
    out = run([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]).strip()
    return float(out)


def write_wav(path: Path, data: np.ndarray, sr: int = SR):
    data = np.clip(data, -0.98, 0.98)
    pcm = (data * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2 if pcm.ndim == 2 else 1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def format_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1_000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def gen_tts(text: str, out_mp3: Path) -> str:
    try:
        run([
            sys.executable, "-m", "edge_tts",
            "--voice", VOICE,
            f"--rate={RATE}",
            "--text", text,
            "--write-media", str(out_mp3),
        ])
        if out_mp3.exists() and out_mp3.stat().st_size > 1000:
            return f"edge-tts ({VOICE})"
    except Exception as e:
        print(f"    [warn] edge-tts failed ({e}), falling back to macOS say...")

    aiff = out_mp3.with_suffix(".aiff")
    run(["say", "-v", "Eddy (中文（中国大陆）)", "-r", "205", "-o", str(aiff), text])
    run(["ffmpeg", "-y", "-i", str(aiff), "-codec:a", "libmp3lame", "-b:a", "192k", str(out_mp3)])
    aiff.unlink(missing_ok=True)
    return "macOS say fallback"


def normalize_voice(src_mp3: Path, out_wav: Path):
    # Trim leading/trailing silence lightly + gentle vocal presence EQ + loudness normalize
    run([
        "ffmpeg", "-y", "-i", str(src_mp3),
        "-af",
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,"
        "highpass=f=85,equalizer=f=3200:t=q:w=1.2:g=2.5,"
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar", str(SR), "-ac", "2",
        str(out_wav),
    ])
    src_mp3.unlink(missing_ok=True)


def synth_sfx():
    # 1. Hook impact / sub boom (0.7s)
    dur = 0.75
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 115 * np.exp(-t * 6.5) + 38
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * np.exp(-t * 4.5) * 0.65
    noise = np.random.default_rng(7).normal(0, 1, len(t))
    click = noise * np.exp(-t * 55) * 0.25
    boom = sub + click
    write_wav(AUDIO_DIR / "sfx_impact.wav", np.stack([boom, boom], axis=1))

    # 2. Smooth filtered whoosh (0.42s)
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(42)
    n = rng.normal(0, 1, len(t))
    # Moving average smoothing modulated over time for air sweep
    env = np.sin(np.pi * (t / dur)) ** 1.8
    # Simple stereo pan sweep
    pan = np.linspace(0.25, 0.85, len(t))
    # Apply bandpass-like smoothing via cumulative difference + boxcar
    kernel = np.hanning(19); kernel /= kernel.sum()
    smooth = np.convolve(n, kernel, mode="same")
    # Highpass tint
    kernel2 = np.hanning(7); kernel2 /= kernel2.sum()
    band = np.convolve(n, kernel2, mode="same") - smooth * 0.55
    whoosh_l = band * env * 0.32 * (1 - pan * 0.35)
    whoosh_r = band * env * 0.32 * (0.65 + pan * 0.35)
    write_wav(AUDIO_DIR / "sfx_whoosh.wav", np.stack([whoosh_l, whoosh_r], axis=1))

    # 3. Crisp UI pop (0.14s)
    dur = 0.14
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 420 + 480 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    pop = np.sin(ph) * np.exp(-t * 30) * 0.28
    write_wav(AUDIO_DIR / "sfx_pop.wav", np.stack([pop, pop], axis=1))


def synth_bgm(total_sec: float, voice_envelope: np.ndarray, out_wav: Path):
    """Modern minimal tech-editorial pulse: warm pad chords + soft pluck arpeggio + light sub kick."""
    n = int(total_sec * SR)
    t = np.arange(n) / SR
    bpm = 112.0
    beat_sec = 60.0 / bpm

    # Am9 -> Fmaj7 -> Cmaj7 -> G6 chord progression (every 2 beats/chord or 4 beats/chord)
    chords = [
        [220.00, 261.63, 329.63, 392.00, 493.88],  # Am9
        [174.61, 220.00, 261.63, 329.63, 392.00],  # Fmaj9
        [196.00, 246.94, 293.66, 329.63, 392.00],  # G6/add9-ish warm lift
        [164.81, 246.94, 293.66, 329.63, 440.00],  # Em7/add11 smooth loop
    ]
    bar_sec = beat_sec * 4.0

    pad_l = np.zeros(n, dtype=np.float64)
    pad_r = np.zeros(n, dtype=np.float64)
    pluck = np.zeros(n, dtype=np.float64)
    kick = np.zeros(n, dtype=np.float64)
    hat = np.zeros(n, dtype=np.float64)

    rng = np.random.default_rng(101)
    num_bars = int(math.ceil(total_sec / bar_sec))

    for b in range(num_bars):
        c = chords[b % len(chords)]
        s0 = int(b * bar_sec * SR)
        s1 = min(n, int((b + 1) * bar_sec * SR))
        if s1 <= s0:
            break
        tl = np.arange(s1 - s0) / SR
        env = np.minimum(1.0, tl / 0.25) * np.minimum(1.0, (bar_sec - tl) / 0.25)
        for idx, freq in enumerate(c):
            detune = 1.0 + (idx - 2) * 0.0022
            wave_l = np.sin(2 * np.pi * freq * tl)
            wave_r = np.sin(2 * np.pi * freq * detune * tl + 0.35)
            amp = 0.024 if idx < 3 else 0.015
            pad_l[s0:s1] += wave_l * env * amp
            pad_r[s0:s1] += wave_r * env * amp

        # Soft 8th-note synth pluck pulse
        arp_freqs = [c[0] * 2, c[2] * 2, c[1] * 2, c[3] * 2]
        for step in range(8):
            ps0 = s0 + int(step * (beat_sec * 0.5) * SR)
            ps1 = min(n, ps0 + int(0.32 * SR))
            if ps1 <= ps0:
                continue
            pt = np.arange(ps1 - ps0) / SR
            pf = arp_freqs[step % len(arp_freqs)]
            pluck[ps0:ps1] += np.sin(2 * np.pi * pf * pt) * np.exp(-pt * 14.0) * 0.038

        # Subtle muted kick on beats 0 and 2.5
        for kb in (0.0, 2.5):
            ks0 = s0 + int(kb * beat_sec * SR)
            ks1 = min(n, ks0 + int(0.24 * SR))
            if ks1 <= ks0:
                continue
            kt = np.arange(ks1 - ks0) / SR
            kf = 95 * np.exp(-kt * 22) + 46
            kick[ks0:ks1] += np.sin(2 * np.pi * np.cumsum(kf) / SR) * np.exp(-kt * 16) * 0.14

        # Soft airy shaker/hat on offbeats
        for hb in (0.5, 1.5, 2.5, 3.5):
            hs0 = s0 + int(hb * beat_sec * SR)
            hs1 = min(n, hs0 + int(0.055 * SR))
            if hs1 <= hs0:
                continue
            ht = np.arange(hs1 - hs0) / SR
            hnoise = rng.normal(0, 1, len(ht))
            hat[hs0:hs1] += np.diff(hnoise, prepend=0) * np.exp(-ht * 65) * 0.018

    mix_l = pad_l + pluck * 0.85 + kick + hat * 0.8
    mix_r = pad_r + pluck * 1.15 + kick + hat * 1.2

    # Master fade in/out
    fade_in = np.minimum(1.0, t / 0.5)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.4))
    # Smooth sidechain duck when voice plays
    duck = 1.0 - 0.52 * voice_envelope[:n]
    stereo = np.stack([mix_l * fade_in * fade_out * duck, mix_r * fade_in * fade_out * duck], axis=1)
    write_wav(out_wav, stereo)


def build_voice_envelope(scene_entries, total_sec: float) -> np.ndarray:
    n = int(total_sec * SR)
    env = np.zeros(n, dtype=np.float64)
    for sc in scene_entries:
        s0 = int((sc["startSec"]) * SR)
        s1 = min(n, int((sc["startSec"] + sc["voiceDurSec"]) * SR))
        if s1 > s0:
            env[s0:s1] = 1.0
    # Smooth attack/release ~180ms
    win = int(0.18 * SR)
    kernel = np.hanning(win); kernel /= kernel.sum()
    return np.convolve(env, kernel, mode="same")


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    print("Synthesizing SFX...")
    synth_sfx()

    entries = []
    srt_blocks = []
    t_cursor = 0.0
    cap_idx = 1

    for sc in SCENES:
        sid = sc["id"]
        print(f"[{sid}] Generating neural TTS...")
        mp3 = AUDIO_DIR / f"{sid}_raw.mp3"
        wav = AUDIO_DIR / f"{sid}.wav"
        engine = gen_tts(sc["voiceover"], mp3)
        normalize_voice(mp3, wav)
        vdur = probe_duration(wav)
        dur = max(3.6, vdur + float(sc["pad_after"]))
        start_sec = t_cursor
        start_frame = int(round(start_sec * FPS))
        dur_frames = int(round(dur * FPS))
        actual_dur = dur_frames / FPS

        # Build caption timeline inside scene
        caps = []
        c_cursor = 0.0
        for c in sc["captions"]:
            cdur = max(0.7, vdur * c["ratio"])
            caps.append({
                "text": c["text"],
                "startFrame": int(round(c_cursor * FPS)),
                "durationInFrames": max(15, int(round(cdur * FPS))),
            })
            srt_blocks.append(
                f"{cap_idx}\n{format_srt(start_sec + c_cursor)} --> {format_srt(start_sec + c_cursor + cdur)}\n{c['text']}\n"
            )
            c_cursor += cdur
            cap_idx += 1

        # Compute rough amplitude waveform array (32 bins) for visual equalizer bar
        with wave.open(str(wav), "rb") as wf:
            raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
            mono = raw.reshape(-1, 2).mean(axis=1)
        bins = int(math.ceil(actual_dur * FPS))
        chunk = max(1, len(mono) // max(1, bins))
        levels = []
        for i in range(bins):
            seg = mono[i * chunk : (i + 1) * chunk]
            rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
            levels.append(round(min(1.0, rms * 3.8), 3))

        entries.append({
            "id": sid,
            "audioFile": f"audio/{sid}.wav",
            "engine": engine,
            "startSec": round(start_sec, 4),
            "voiceDurSec": round(vdur, 4),
            "durationSec": round(actual_dur, 4),
            "startFrame": start_frame,
            "durationInFrames": dur_frames,
            "captions": caps,
            "levels": levels,
        })
        print(f"    -> {sid}.wav via {engine} | voice={vdur:.2f}s scene={actual_dur:.2f}s ({dur_frames}f)")
        t_cursor = (start_frame + dur_frames) / FPS

    total_frames = sum(e["durationInFrames"] for e in entries)
    total_sec = total_frames / FPS
    print(f"Synthesizing ducked modern BGM ({total_sec:.2f}s)...")
    env = build_voice_envelope(entries, total_sec)
    synth_bgm(total_sec, env, AUDIO_DIR / "bgm.wav")

    SRT_OUT.write_text("\n".join(srt_blocks), encoding="utf-8")
    META_OUT.write_text(
        json.dumps({"fps": FPS, "width": 1080, "height": 1920, "totalFrames": total_frames, "totalSec": round(total_sec, 3), "scenes": entries}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"DONE! Total: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")
    print(f"Timeline JSON: {META_OUT}")
    print(f"SRT: {SRT_OUT}")


if __name__ == "__main__":
    sys.exit(main())
