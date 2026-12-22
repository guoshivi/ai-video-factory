#!/usr/bin/env python3
"""
Zero-cost local video pipeline smoke test (Gate 1 -> Gate 6).
Uses only: Python3 + Pillow + macOS `say` + FFmpeg.
"""

import json
import math
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SCRIPT_PATH = ROOT / "01_script" / "script.json"
SRT_PATH = ROOT / "01_script" / "subtitles.srt"
KEYFRAMES_DIR = ROOT / "03_keyframes"
CLIPS_DIR = ROOT / "04_clips"
AUDIO_DIR = ROOT / "05_audio"
EXPORTS_DIR = ROOT / "06_exports"
OUT_MP4 = EXPORTS_DIR / "demo_9x16.mp4"

FONT_CANDIDATES = [
    "/System/Library/Fonts/Hiragino Sans GB.ttc",
    "/System/Library/Fonts/STHeiti Medium.ttc",
    "/System/Library/Fonts/STHeiti Light.ttc",
]


def pick_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def hex_to_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def run(cmd):
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(map(str, cmd))}\n{res.stderr}")
    return res.stdout


def probe_duration(path: Path) -> float:
    out = run([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]).strip()
    return float(out)


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_width: int):
    no_line_start = set("，。、！？；：）》」』】")
    lines = []
    for para in text.split("\n"):
        cur = ""
        for ch in para:
            cand = cur + ch
            bbox = draw.textbbox((0, 0), cand, font=font)
            if bbox[2] - bbox[0] <= max_width or not cur:
                cur = cand
            elif ch in no_line_start:
                lines.append(cur + ch)
                cur = ""
            else:
                lines.append(cur)
                cur = ch
        if cur:
            lines.append(cur)
    return lines


def format_srt_time(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1_000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def draw_gradient_bg(w: int, h: int, top_rgb, bot_rgb, accent_rgb):
    img = Image.new("RGB", (w, h), top_rgb)
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(top_rgb[0] * (1 - t) + bot_rgb[0] * t)
        g = int(top_rgb[1] * (1 - t) + bot_rgb[1] * t)
        b = int(top_rgb[2] * (1 - t) + bot_rgb[2] * t)
        draw.line([(0, y), (w, y)], fill=(r, g, b))

    # Subtle glowing accent orb in upper-right background (safe visual depth)
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    cx, cy = int(w * 0.78), int(h * 0.24)
    for radius, alpha in [(420, 12), (300, 18), (190, 26)]:
        gd.ellipse(
            [cx - radius, cy - radius, cx + radius, cy + radius],
            fill=(*accent_rgb, alpha),
        )
    # Subtle grid dots
    for gx in range(80, w, 80):
        for gy in range(220, h - 260, 80):
            gd.ellipse([gx - 2, gy - 2, gx + 2, gy + 2], fill=(255, 255, 255, 16))

    out = Image.alpha_composite(img.convert("RGBA"), glow)
    return out


def render_keyframe(scene, idx: int, total: int, cfg: dict, out_path: Path):
    w, h = cfg["width"], cfg["height"]
    bg_rgb = hex_to_rgb(cfg["bg_color"])
    bot_rgb = (max(0, bg_rgb[0] - 6), max(0, bg_rgb[1] - 6), min(255, bg_rgb[2] + 10))
    accent_rgb = hex_to_rgb(scene.get("accent", cfg["accent_color"]))
    text_rgb = hex_to_rgb(cfg["text_color"])
    muted_rgb = hex_to_rgb(cfg["muted_color"])
    card_rgb = hex_to_rgb(cfg["card_color"])

    base = draw_gradient_bg(w, h, bg_rgb, bot_rgb, accent_rgb)
    # Draw translucent shapes on a separate overlay layer so alpha compositing works properly in Pillow
    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    text_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    tdraw = ImageDraw.Draw(text_layer)

    # Top progress segments (respects top safe zone)
    pad_x = 84
    prog_y = 148
    gap = 16
    seg_w = (w - pad_x * 2 - gap * (total - 1)) // total
    for i in range(total):
        x0 = pad_x + i * (seg_w + gap)
        col = (*accent_rgb, 240) if i <= idx else (255, 255, 255, 55)
        draw.rounded_rectangle([x0, prog_y, x0 + seg_w, prog_y + 8], radius=4, fill=col)

    # Header brand label
    f_small = pick_font(30)
    f_badge = pick_font(30)
    f_title = pick_font(76)
    f_sub = pick_font(36)
    f_caption = pick_font(38)
    f_idx = pick_font(176)

    tdraw.text((pad_x, prog_y + 34), "OSS VIDEO STUDIO  ·  LOCAL TEST", font=f_small, fill=(*muted_rgb, 220))

    # Main content card (positioned in safe center avoiding right buttons & bottom UI)
    card_x0, card_y0 = pad_x, 420
    card_x1, card_y1 = w - 104, 1270  # extra right margin for vertical platform icons
    draw.rounded_rectangle(
        [card_x0, card_y0, card_x1, card_y1],
        radius=42,
        fill=(*card_rgb, 232),
        outline=(255, 255, 255, 42),
        width=2,
    )

    # Subtle watermark step number in top-right corner of card
    tdraw.text((card_x1 - 245, card_y0 + 44), f"0{idx + 1}", font=f_idx, fill=(*accent_rgb, 36))

    # Accent bar at left edge of card
    draw.rounded_rectangle([card_x0, card_y0 + 78, card_x0 + 10, card_y0 + 216], radius=5, fill=(*accent_rgb, 255))

    # Badge pill (translucent background on overlay, crisp text on text_layer)
    badge_text = scene["badge"]
    bb = tdraw.textbbox((0, 0), badge_text, font=f_badge)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    bx0, by0 = card_x0 + 64, card_y0 + 96
    draw.rounded_rectangle(
        [bx0, by0, bx0 + bw + 44, by0 + bh + 28],
        radius=20,
        fill=(*accent_rgb, 38),
        outline=(*accent_rgb, 185),
        width=2,
    )
    tdraw.text((bx0 + 22, by0 + 12), badge_text, font=f_badge, fill=(*accent_rgb, 255))

    # Headline
    inner_w = card_x1 - card_x0 - 128
    title_lines = wrap_text(tdraw, scene["headline"], f_title, inner_w)
    ty = card_y0 + 260
    for line in title_lines:
        tdraw.text((card_x0 + 64, ty), line, font=f_title, fill=(*text_rgb, 255))
        ty += 110

    # Divider line
    draw.line([(card_x0 + 64, ty + 28), (card_x0 + 220, ty + 28)], fill=(*accent_rgb, 255), width=6)

    # Subtext
    sub_lines = wrap_text(tdraw, scene["subtext"], f_sub, inner_w)
    sy = ty + 76
    for line in sub_lines:
        tdraw.text((card_x0 + 64, sy), line, font=f_sub, fill=(*muted_rgb, 255))
        sy += 58

    # Footer metadata inside card
    tdraw.text(
        (card_x0 + 64, card_y1 - 84),
        f"{scene['id']}  ·  1080×1920  ·  30fps  ·  COST: $0",
        font=f_small,
        fill=(*muted_rgb, 180),
    )

    # Subtitle bar above bottom platform UI zone (y ~ 1420..1580)
    sub_text = scene["subtitle"]
    cap_lines = wrap_text(tdraw, sub_text, f_caption, w - pad_x - 104 - 72)
    cap_h = len(cap_lines) * 56 + 44
    cap_y0 = 1430
    draw.rounded_rectangle(
        [pad_x, cap_y0, w - 104, cap_y0 + cap_h],
        radius=24,
        fill=(8, 10, 14, 215),
        outline=(255, 255, 255, 36),
        width=2,
    )
    cy = cap_y0 + 22
    for line in cap_lines:
        lb = tdraw.textbbox((0, 0), line, font=f_caption)
        lw = lb[2] - lb[0]
        cx = (pad_x + (w - 104)) // 2 - lw // 2
        tdraw.text((cx, cy), line, font=f_caption, fill=(255, 255, 255, 255))
        cy += 56

    img = Image.alpha_composite(base, overlay)
    img = Image.alpha_composite(img, text_layer)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(out_path, "PNG")


def synthesize_voice(text: str, voice: str, rate: int, out_wav: Path):
    aiff_path = out_wav.with_suffix(".aiff")
    try:
        run(["say", "-v", voice, "-r", str(rate), "-o", str(aiff_path), text])
    except Exception:
        # Fallback to system default voice if requested voice isn't installed
        run(["say", "-r", str(rate), "-o", str(aiff_path), text])
    run([
        "ffmpeg", "-y", "-i", str(aiff_path),
        "-ar", "48000", "-ac", "2",
        "-af", "apad=pad_dur=0.45",
        str(out_wav),
    ])
    aiff_path.unlink(missing_ok=True)


def synthesize_ambient_bgm(duration: float, out_wav: Path):
    # Subtle, warm lo-fi sine chord pad generated purely by FFmpeg (copyright-free, $0)
    fade_out_start = max(0.5, duration - 1.2)
    expr = (
        "0.035*sin(2*PI*220*t)*(0.7+0.3*sin(2*PI*0.25*t))"
        "+0.025*sin(2*PI*277.18*t)"
        "+0.022*sin(2*PI*329.63*t)"
        "+0.014*sin(2*PI*440*t)*(0.5+0.5*sin(2*PI*0.5*t))"
    )
    run([
        "ffmpeg", "-y",
        "-f", "lavfi",
        "-i", f"aevalsrc='{expr}|{expr}':s=48000:d={duration:.3f}",
        "-af", f"afade=t=in:st=0:d=0.6,afade=t=out:st={fade_out_start:.3f}:d=1.2,lowpass=f=1200",
        str(out_wav),
    ])


def render_segment_clip(img_path: Path, wav_path: Path, duration: float, fps: int, w: int, h: int, out_mp4: Path):
    frames = max(1, int(math.ceil(duration * fps)))
    # Gentle Ken Burns zoom-in from 1.00 to 1.06
    vf = (
        f"zoompan=z='min(zoom+0.00045,1.06)'"
        f":x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        f":d={frames}:s={w}x{h}:fps={fps},"
        f"fade=t=in:st=0:d=0.25,fade=t=out:st={max(0.1, duration - 0.25):.3f}:d=0.25,"
        f"format=yuv420p"
    )
    run([
        "ffmpeg", "-y",
        "-loop", "1", "-i", str(img_path),
        "-i", str(wav_path),
        "-t", f"{duration:.3f}",
        "-vf", vf,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-r", str(fps),
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-shortest",
        str(out_mp4),
    ])


def main():
    cfg = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
    for d in (KEYFRAMES_DIR, CLIPS_DIR, AUDIO_DIR, EXPORTS_DIR):
        d.mkdir(parents=True, exist_ok=True)

    scenes = cfg["scenes"]
    seg_files = []
    srt_lines = []
    t_cursor = 0.0

    for i, sc in enumerate(scenes):
        sid = sc["id"]
        print(f"[{sid}] Generating keyframe + voiceover...")
        img_path = KEYFRAMES_DIR / f"{sid}.png"
        wav_path = AUDIO_DIR / f"{sid}.wav"
        seg_mp4 = CLIPS_DIR / f"seg_{sid}.mp4"

        render_keyframe(sc, i, len(scenes), cfg, img_path)
        synthesize_voice(sc["voiceover"], cfg["voice"], cfg["rate"], wav_path)

        voice_dur = probe_duration(wav_path)
        dur = max(float(sc.get("min_duration", 3.0)), voice_dur + 0.15)

        render_segment_clip(img_path, wav_path, dur, cfg["fps"], cfg["width"], cfg["height"], seg_mp4)
        actual_dur = probe_duration(seg_mp4)

        srt_lines.append(
            f"{i + 1}\n{format_srt_time(t_cursor)} --> {format_srt_time(t_cursor + actual_dur - 0.1)}\n{sc['subtitle']}\n"
        )
        t_cursor += actual_dur
        seg_files.append(seg_mp4)
        print(f"    -> {seg_mp4.name} ({actual_dur:.2f}s)")

    SRT_PATH.write_text("\n".join(srt_lines), encoding="utf-8")

    # Concat segments
    concat_list = CLIPS_DIR / "concat.txt"
    concat_list.write_text(
        "\n".join(f"file '{p.resolve()}'" for p in seg_files) + "\n",
        encoding="utf-8",
    )
    joined_mp4 = CLIPS_DIR / "joined_no_bgm.mp4"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(joined_mp4)])

    total_dur = probe_duration(joined_mp4)
    bgm_wav = AUDIO_DIR / "ambient_bgm.wav"
    synthesize_ambient_bgm(total_dur, bgm_wav)

    # Mix voice + soft ambient BGM
    run([
        "ffmpeg", "-y",
        "-i", str(joined_mp4),
        "-i", str(bgm_wav),
        "-filter_complex", "[0:a]volume=1.0[va];[1:a]volume=0.85[ba];[va][ba]amix=inputs=2:duration=first:dropout_transition=2[aout]",
        "-map", "0:v", "-map", "[aout]",
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(OUT_MP4),
    ])

    final_dur = probe_duration(OUT_MP4)
    size_mb = OUT_MP4.stat().st_size / (1024 * 1024)
    print(f"\nDONE! {OUT_MP4} ({final_dur:.2f}s, {size_mb:.2f} MB)")
    print(f"SRT:  {SRT_PATH}")


if __name__ == "__main__":
    sys.exit(main())
