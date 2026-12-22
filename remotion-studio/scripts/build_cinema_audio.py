#!/usr/bin/env python3
"""
Cinema-grade audio pipeline for EditorialCinemaReel:
- Neural Chinese TTS via edge-tts 7.4.2 (zh-CN-YunxiNeural, +16% snappy creator pace)
- Real Mixkit studio electronic BGM (bgm_a.mp3) with smooth voice-driven sidechain ducking
- Crisp layered SFX: cinema sub-drop, camera shutter click, transition whoosh, UI pop
- Word/chunk-level karaoke timing cues + frame-level audio energy + clean SRT export
"""

import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
AUDIO_DIR = STUDIO / "public" / "audio_cinema"
MEDIA_DIR = STUDIO / "public" / "media"
META_OUT = STUDIO / "src" / "cinema_timeline.json"
SRT_OUT = STUDIO.parent / "01_script" / "editorial_cinema.srt"

FPS = 30
SR = 48000
VOICE = "zh-CN-YunxiNeural"
RATE = "+16%"
TRANSITION_FRAMES = 12  # overlap frames per TransitionSeries transition

SCENES = [
    {
        "id": "C01",
        "voiceover": "别再做暗黑PPT了！真正让粉丝停下来的电商AI视频，应该长这样。",
        "chunks": [
            ["别再做", "暗黑PPT了！"],
            ["真正让粉丝", "停下来的"],
            ["电商AI视频", "应该长这样"],
        ],
        "pad_after": 0.25,
    },
    {
        "id": "C02",
        "voiceover": "过去测一条爆品，拍图、剪片、改开头耗掉一整天，预算还没见影，素材先烧光了。",
        "chunks": [
            ["过去测一条爆品", "拍图·剪片·改开头"],
            ["耗掉一整天", "预算还没见影"],
            ["素材先烧光了"],
        ],
        "pad_after": 0.25,
    },
    {
        "id": "C03",
        "voiceover": "换个思路：同一只耳机，一份代码配置，直接切出三种完全不同的广告质感！高饱和爆款黄抓眼球，旗舰黑拉溢价，霓虹氛围打情绪。",
        "chunks": [
            ["同一只耳机", "一份代码配置"],
            ["切出三种", "不同广告质感！"],
            ["爆款黄抓眼球", "旗舰黑拉溢价"],
            ["霓虹氛围", "打情绪！"],
        ],
        "pad_after": 0.28,
    },
    {
        "id": "C04",
        "voiceover": "背后就是电商加开源AI的双飞轮：选品数据喂给Agent定钩子，开源引擎批量渲染成片，卖货赚ROI，再把工作流拍出来涨粉。",
        "chunks": [
            ["电商 × 开源AI", "双飞轮闭环"],
            ["选品数据定钩子", "开源引擎批量出片"],
            ["卖货赚ROI", "分享工作流涨粉"],
        ],
        "pad_after": 0.28,
    },
    {
        "id": "C05",
        "voiceover": "实拍视频底片、真实录音棚配乐、逐词卡点字幕、连高点击封面都自动生成，全程零订阅，本地跑通。",
        "chunks": [
            ["实拍视频底片", "真实配乐", "逐词字幕"],
            ["连高点击封面", "都自动生成"],
            ["全程零订阅", "本地跑通！"],
        ],
        "pad_after": 0.25,
    },
    {
        "id": "C06",
        "voiceover": "如果你也想搭这套一人电商AI视觉流水线，评论区扣双飞轮，关注我，下期把源码和钩子库全拆给你！",
        "chunks": [
            ["想搭这套", "电商AI视觉流水线？"],
            ["评论区扣", "「双飞轮」"],
            ["下期源码和钩子库", "全拆给你！"],
        ],
        "pad_after": 0.65,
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
    ms = int(round(max(0.0, sec) * 1000))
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
        "silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,"
        "highpass=f=85,equalizer=f=3500:t=q:w=1.2:g=3.0,"
        "loudnorm=I=-15:TP=-1.5:LRA=9",
        "-ar", str(SR), "-ac", "2",
        str(out_wav),
    ])
    src_mp3.unlink(missing_ok=True)


def synth_sfx():
    # 1. Cinema sub impact
    dur = 0.72
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 135 * np.exp(-t * 7.5) + 38
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.6) * 0.72
    n = np.random.default_rng(19).normal(0, 1, len(t))
    hit = sub + n * np.exp(-t * 65) * 0.25
    write_wav(AUDIO_DIR / "sfx_impact.wav", np.stack([hit, hit], axis=1))

    # 2. Mechanical camera shutter click (for editorial photo flash!)
    dur = 0.16
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(88)
    burst1 = rng.normal(0, 1, len(t)) * np.exp(-((t - 0.012) ** 2) / (2 * 0.004 ** 2))
    burst2 = rng.normal(0, 1, len(t)) * np.exp(-((t - 0.055) ** 2) / (2 * 0.005 ** 2)) * 0.7
    body = np.sin(2 * np.pi * 1650 * t) * np.exp(-t * 55) * 0.25
    shutter = (burst1 + burst2) * 0.45 + body
    write_wav(AUDIO_DIR / "sfx_shutter.wav", np.stack([shutter, shutter], axis=1))

    # 3. Crisp swipe whoosh
    dur = 0.34
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    n = np.random.default_rng(33).normal(0, 1, len(t))
    env = np.sin(np.pi * (t / dur)) ** 1.6
    k1 = np.hanning(15); k1 /= k1.sum()
    k2 = np.hanning(5); k2 /= k2.sum()
    band = np.convolve(n, k2, mode="same") - np.convolve(n, k1, mode="same") * 0.55
    pan = np.linspace(0.2, 0.85, len(t))
    write_wav(AUDIO_DIR / "sfx_whoosh.wav", np.stack([band * env * 0.34 * (1 - pan * 0.3), band * env * 0.34 * (0.7 + pan * 0.3)], axis=1))

    # 4. Subtle crisp pop
    dur = 0.11
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f = 580 + 540 * np.exp(-t * 36)
    pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34) * 0.26
    write_wav(AUDIO_DIR / "sfx_pop.wav", np.stack([pop, pop], axis=1))


def prepare_real_bgm(src_mp3: Path, total_sec: float, voice_env: np.ndarray, out_wav: Path):
    """Takes REAL Mixkit studio electronic music, normalizes, trims to exact duration, and applies smooth sidechain ducking."""
    # Start at 4.0s into bgm_a.mp3 where the beat groove is already driving!
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error",
        "-ss", "4.0", "-t", f"{total_sec + 0.5:.3f}",
        "-i", str(src_mp3),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-f", "f32le", "-ac", "2", "-ar", str(SR), "-",
    ])
    audio = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    n = int(total_sec * SR)
    if len(audio) < n:
        pad = np.zeros((n - len(audio), 2))
        audio = np.vstack([audio, pad])
    else:
        audio = audio[:n]

    t = np.arange(n) / SR
    fade_in = np.minimum(1.0, t / 0.35)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_sec - t) / 1.4))
    # Duck music cleanly down to ~22% under voice, lift back up to ~48% in gaps/outro
    gain = (0.46 - 0.25 * voice_env[:n]) * fade_in * fade_out
    mixed = audio * gain[:, None]
    write_wav(out_wav, mixed)


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    print("Synthesizing cinema SFX...")
    synth_sfx()

    entries = []
    srt_blocks = []
    # In TransitionSeries, each transition overlaps by TRANSITION_FRAMES
    effective_start_frame = 0
    cap_idx = 1

    for idx, sc in enumerate(SCENES):
        sid = sc["id"]
        print(f"[{sid}] Generating neural voiceover...")
        mp3 = AUDIO_DIR / f"{sid}_raw.mp3"
        wav = AUDIO_DIR / f"{sid}.wav"
        gen_tts(sc["voiceover"], mp3)
        normalize_voice(mp3, wav)
        vdur = probe_duration(wav)
        # Add extra frames if not last scene to compensate for TransitionSeries overlap
        overlap_pad = (TRANSITION_FRAMES / FPS) if idx < len(SCENES) - 1 else 0.0
        dur = max(3.4, vdur + float(sc["pad_after"]) + overlap_pad)
        dur_frames = int(round(dur * FPS))
        actual_dur = dur_frames / FPS

        # Allocate character-weighted karaoke timings across lines & words!
        lines = sc["chunks"]
        total_chars = sum(len("".join(line)) for line in lines)
        karaoke_lines = []
        cursor_sec = 0.05
        speech_span = max(0.5, vdur - 0.08)

        for line_words in lines:
            line_chars = len("".join(line_words))
            line_dur = speech_span * (line_chars / max(1, total_chars))
            word_items = []
            w_cursor = cursor_sec
            for w in line_words:
                wdur = line_dur * (len(w) / max(1, line_chars))
                word_items.append({
                    "word": w,
                    "startFrame": int(round(w_cursor * FPS)),
                    "endFrame": int(round((w_cursor + wdur) * FPS)),
                })
                w_cursor += wdur

            karaoke_lines.append({
                "text": " ".join(line_words),
                "startFrame": int(round(cursor_sec * FPS)),
                "endFrame": int(round((cursor_sec + line_dur) * FPS)),
                "words": word_items,
            })

            abs_start = effective_start_frame / FPS + cursor_sec
            srt_blocks.append(
                f"{cap_idx}\n{format_srt(abs_start)} --> {format_srt(abs_start + line_dur)}\n{''.join(line_words)}\n"
            )
            cap_idx += 1
            cursor_sec += line_dur

        # Compute RMS levels per frame for reactive visual elements
        with wave.open(str(wav), "rb") as wf:
            raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
            mono = raw.reshape(-1, 2).mean(axis=1)
        chunk = max(1, len(mono) // max(1, dur_frames))
        levels = [
            round(min(1.0, float(np.sqrt(np.mean(mono[i * chunk : (i + 1) * chunk] ** 2))) * 3.8), 3)
            if len(mono[i * chunk : (i + 1) * chunk]) else 0.0
            for i in range(dur_frames)
        ]

        entries.append({
            "id": sid,
            "audioFile": f"audio_cinema/{sid}.wav",
            "effectiveStartFrame": effective_start_frame,
            "voiceDurSec": round(vdur, 4),
            "durationSec": round(actual_dur, 4),
            "durationInFrames": dur_frames,
            "karaoke": karaoke_lines,
            "levels": levels,
        })
        print(f"    -> {sid}.wav | voice={vdur:.2f}s dur={actual_dur:.2f}s ({dur_frames}f) @ frame {effective_start_frame}")
        effective_start_frame += dur_frames - (TRANSITION_FRAMES if idx < len(SCENES) - 1 else 0)

    total_frames = effective_start_frame
    total_sec = total_frames / FPS

    # Build voice envelope on final overlapped timeline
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

    print(f"Mastering REAL Mixkit electronic track (bgm_a.mp3 -> {total_sec:.2f}s with sidechain duck)...")
    prepare_real_bgm(MEDIA_DIR / "bgm_a.mp3", total_sec, env, AUDIO_DIR / "bgm_real.wav")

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
