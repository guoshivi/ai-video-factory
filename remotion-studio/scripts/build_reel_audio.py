#!/usr/bin/env python3
"""
Builds fan-facing publish-ready audio for the 'E-commerce x AI' Dual-Engine Reel.
Uses edge-tts 7.4.2 (zh-CN-YunxiNeural) + custom 120 BPM driving editorial beat (sidechain-ducked)
+ crisp transition/pop SFX. Saves timeline JSON + SRT subtitles.
"""

import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
AUDIO_DIR = STUDIO / "public" / "audio_reel"
META_OUT = STUDIO / "src" / "reel_timeline.json"
SRT_OUT = STUDIO.parent / "01_script" / "ecom_ai_subtitles.srt"

FPS = 30
SR = 48000
VOICE = "zh-CN-YunxiNeural"
RATE = "+15%"

SCENES = [
    {
        "id": "R01",
        "voiceover": "做电商最烧钱的，从来不是投流，而是你一条一条剪出来的废素材！",
        "captions": [
            {"text": "做电商最烧钱的，从来不是投流", "ratio": 0.48},
            {"text": "而是你一条一条剪出来的废素材！", "ratio": 0.52},
        ],
        "pad_after": 0.25,
    },
    {
        "id": "R02",
        "voiceover": "外包一条一百五，手工改十版耗掉一整天，结果前三秒没留住人，预算直接打水漂。",
        "captions": [
            {"text": "外包一条 ¥150 · 手工改 10 版耗一整天", "ratio": 0.52},
            {"text": "前 3 秒没留住人，预算直接打水漂", "ratio": 0.48},
        ],
        "pad_after": 0.28,
    },
    {
        "id": "R03",
        "voiceover": "所以我把电商实战和开源 AI 接成了一个飞轮：一边用选品和投流数据定钩子，一边用代码流水线批量出片；赚到货的钱，还能顺手分享工作流涨粉。",
        "captions": [
            {"text": "我把电商实战和开源 AI 接成了飞轮", "ratio": 0.30},
            {"text": "选品数据定钩子 · 代码流水线批量出片", "ratio": 0.37},
            {"text": "卖货赚钱 + 分享方法涨粉，一鱼两吃", "ratio": 0.33},
        ],
        "pad_after": 0.30,
    },
    {
        "id": "R04",
        "voiceover": "看效果：同一份商品卖点，自动裂变成痛点版、价格锚点版、数据反差版三条测试片，不同钩子同时赛马，谁转化高就放大谁。",
        "captions": [
            {"text": "同一份商品卖点，自动裂变 3 条测试片", "ratio": 0.37},
            {"text": "痛点版 · 价格锚点版 · 数据反差版", "ratio": 0.31},
            {"text": "同时赛马，谁转化高就放大谁", "ratio": 0.32},
        ],
        "pad_after": 0.28,
    },
    {
        "id": "R05",
        "voiceover": "原来一天出三条，现在五分钟出十条，剪辑字幕混音全部本地免费，边际成本几乎为零，钱只花在真正跑通的爆款上。",
        "captions": [
            {"text": "原来 1 天 3 条 → 现在 5 分钟 10 条", "ratio": 0.38},
            {"text": "剪辑 · 字幕 · 混音全部本地 0 成本", "ratio": 0.31},
            {"text": "预算只花在真正跑通的爆款上", "ratio": 0.31},
        ],
        "pad_after": 0.28,
    },
    {
        "id": "R06",
        "voiceover": "这套电商加 AI 的零订阅流水线和钩子模板，我都整理好了。想要的话，评论区扣流水线，关注我，下期直接拆实操！",
        "captions": [
            {"text": "电商 × AI 零订阅流水线与钩子模板", "ratio": 0.44},
            {"text": "评论区扣「流水线」，下期直接拆实操！", "ratio": 0.56},
        ],
        "pad_after": 0.70,
    },
]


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
    ms = int(round(sec * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1_000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def gen_tts(text: str, out_mp3: Path):
    run([
        sys.executable, "-m", "edge_tts",
        "--voice", VOICE,
        f"--rate={RATE}",
        "--text", text,
        "--write-media", str(out_mp3),
    ])


def normalize_voice(src_mp3: Path, out_wav: Path):
    run([
        "ffmpeg", "-y", "-i", str(src_mp3),
        "-af",
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04,"
        "highpass=f=85,equalizer=f=3400:t=q:w=1.2:g=2.8,"
        "loudnorm=I=-15.5:TP=-1.5:LRA=10",
        "-ar", str(SR), "-ac", "2",
        str(out_wav),
    ])
    src_mp3.unlink(missing_ok=True)


def synth_sfx():
    # Impact slam
    dur = 0.68
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 128 * np.exp(-t * 7.2) + 40
    sub = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 4.8) * 0.68
    noise = np.random.default_rng(11).normal(0, 1, len(t))
    boom = sub + noise * np.exp(-t * 58) * 0.24
    write_wav(AUDIO_DIR / "sfx_impact.wav", np.stack([boom, boom], axis=1))

    # Crisp transition whoosh
    dur = 0.36
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = np.random.default_rng(29).normal(0, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 1.7
    k1 = np.hanning(17); k1 /= k1.sum()
    k2 = np.hanning(6); k2 /= k2.sum()
    band = np.convolve(n, k2, mode="same") - np.convolve(n, k1, mode="same") * 0.55
    pan = np.linspace(0.2, 0.85, len(t))
    write_wav(
        AUDIO_DIR / "sfx_whoosh.wav",
        np.stack([band * env * 0.32 * (1 - pan * 0.3), band * env * 0.32 * (0.7 + pan * 0.3)], axis=1),
    )

    # Soft UI tick/pop
    dur = 0.12
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 520 + 520 * np.exp(-t * 34)
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32) * 0.24
    write_wav(AUDIO_DIR / "sfx_pop.wav", np.stack([pop, pop], axis=1))


def synth_bgm(total_sec: float, voice_env: np.ndarray, out_wav: Path):
    """Energetic 120 BPM modern creator beat (clean bass pulse + bright chords + light groove)."""
    n = int(total_sec * SR)
    t = np.arange(n) / SR
    bpm = 120.0
    beat_sec = 60.0 / bpm
    bar_sec = beat_sec * 4.0

    # Driving progression: Dm9 -> Bbmaj7 -> Fmaj7 -> C6
    chords = [
        [146.83, 220.00, 261.63, 329.63, 349.23],
        [116.54, 174.61, 220.00, 293.66, 349.23],
        [174.61, 220.00, 261.63, 329.63, 392.00],
        [130.81, 196.00, 220.00, 261.63, 329.63],
    ]

    pad_l = np.zeros(n)
    pad_r = np.zeros(n)
    bass = np.zeros(n)
    arp = np.zeros(n)
    kick = np.zeros(n)
    hat = np.zeros(n)

    rng = np.random.default_rng(77)
    num_bars = int(math.ceil(total_sec / bar_sec))

    for b in range(num_bars):
        c = chords[b % len(chords)]
        s0 = int(b * bar_sec * SR)
        s1 = min(n, int((b + 1) * bar_sec * SR))
        if s1 <= s0:
            break
        tl = np.arange(s1 - s0) / SR
        env = np.minimum(1.0, tl / 0.14) * np.minimum(1.0, (bar_sec - tl) / 0.16)
        for i, freq in enumerate(c):
            det = 1.0 + (i - 2) * 0.0024
            amp = 0.019 if i > 0 else 0.025
            pad_l[s0:s1] += np.sin(2 * np.pi * freq * tl) * env * amp
            pad_r[s0:s1] += np.sin(2 * np.pi * freq * det * tl + 0.4) * env * amp

        # Punchy 8th-note bass groove
        for step in range(8):
            bs0 = s0 + int(step * 0.5 * beat_sec * SR)
            bs1 = min(n, bs0 + int(0.22 * SR))
            if bs1 <= bs0:
                continue
            bt = np.arange(bs1 - bs0) / SR
            accent = 1.0 if step % 2 == 0 else 0.55
            bass[bs0:bs1] += np.sin(2 * np.pi * (c[0] * 0.5) * bt) * np.exp(-bt * 11) * 0.075 * accent

        # Sparkly top pluck arpeggio
        notes = [c[2] * 2, c[3] * 2, c[1] * 2, c[4] * 2]
        for step in range(8):
            as0 = s0 + int(step * 0.5 * beat_sec * SR)
            as1 = min(n, as0 + int(0.26 * SR))
            if as1 <= as0:
                continue
            at = np.arange(as1 - as0) / SR
            arp[as0:as1] += np.sin(2 * np.pi * notes[step % len(notes)] * at) * np.exp(-at * 16) * 0.030

        # Tight 4-on-the-floor muted kick
        for kb in (0, 1, 2, 3):
            ks0 = s0 + int(kb * beat_sec * SR)
            ks1 = min(n, ks0 + int(0.20 * SR))
            if ks1 <= ks0:
                continue
            kt = np.arange(ks1 - ks0) / SR
            kf = 108 * np.exp(-kt * 25) + 46
            kick[ks0:ks1] += np.sin(2 * np.pi * np.cumsum(kf) / SR) * np.exp(-kt * 18) * 0.145

        # Crisp offbeat hat
        for hb in (0.5, 1.5, 2.5, 3.5):
            hs0 = s0 + int(hb * beat_sec * SR)
            hs1 = min(n, hs0 + int(0.05 * SR))
            if hs1 <= hs0:
                continue
            ht = np.arange(hs1 - hs0) / SR
            hn = rng.normal(0, 1, len(ht))
            hat[hs0:hs1] += np.diff(hn, prepend=0) * np.exp(-ht * 70) * 0.022

    mix_l = pad_l + bass + arp * 0.85 + kick + hat * 0.8
    mix_r = pad_r + bass + arp * 1.15 + kick + hat * 1.2

    fade_in = np.minimum(1.0, t / 0.35)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.2))
    duck = 1.0 - 0.56 * voice_env[:n]
    write_wav(out_wav, np.stack([mix_l * fade_in * fade_out * duck, mix_r * fade_in * fade_out * duck], axis=1))


def build_voice_envelope(entries, total_sec: float) -> np.ndarray:
    n = int(total_sec * SR)
    env = np.zeros(n)
    for sc in entries:
        s0 = int(sc["startSec"] * SR)
        s1 = min(n, int((sc["startSec"] + sc["voiceDurSec"]) * SR))
        if s1 > s0:
            env[s0:s1] = 1.0
    win = int(0.16 * SR)
    k = np.hanning(win); k /= k.sum()
    return np.convolve(env, k, mode="same")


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
        print(f"[{sid}] Generating neural voiceover ({VOICE})...")
        mp3 = AUDIO_DIR / f"{sid}_raw.mp3"
        wav = AUDIO_DIR / f"{sid}.wav"
        gen_tts(sc["voiceover"], mp3)
        normalize_voice(mp3, wav)
        vdur = probe_duration(wav)
        dur = max(3.6, vdur + float(sc["pad_after"]))
        start_sec = t_cursor
        start_frame = int(round(start_sec * FPS))
        dur_frames = int(round(dur * FPS))
        actual_dur = dur_frames / FPS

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

        with wave.open(str(wav), "rb") as wf:
            raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
            mono = raw.reshape(-1, 2).mean(axis=1)
        bins = int(math.ceil(actual_dur * FPS))
        chunk = max(1, len(mono) // max(1, bins))
        levels = [
            round(min(1.0, float(np.sqrt(np.mean(mono[i * chunk : (i + 1) * chunk] ** 2))) * 3.8), 3)
            if len(mono[i * chunk : (i + 1) * chunk]) else 0.0
            for i in range(bins)
        ]

        entries.append({
            "id": sid,
            "audioFile": f"audio_reel/{sid}.wav",
            "startSec": round(start_sec, 4),
            "voiceDurSec": round(vdur, 4),
            "durationSec": round(actual_dur, 4),
            "startFrame": start_frame,
            "durationInFrames": dur_frames,
            "captions": caps,
            "levels": levels,
        })
        print(f"    -> {sid}.wav | voice={vdur:.2f}s scene={actual_dur:.2f}s ({dur_frames}f)")
        t_cursor = (start_frame + dur_frames) / FPS

    total_frames = sum(e["durationInFrames"] for e in entries)
    total_sec = total_frames / FPS
    print(f"Synthesizing 120 BPM ducked BGM ({total_sec:.2f}s)...")
    synth_bgm(total_sec, build_voice_envelope(entries, total_sec), AUDIO_DIR / "bgm.wav")

    SRT_OUT.write_text("\n".join(srt_blocks), encoding="utf-8")
    META_OUT.write_text(
        json.dumps({"fps": FPS, "width": 1080, "height": 1920, "totalFrames": total_frames, "totalSec": round(total_sec, 3), "scenes": entries}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"DONE! Total: {total_sec:.2f}s ({total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    sys.exit(main())
