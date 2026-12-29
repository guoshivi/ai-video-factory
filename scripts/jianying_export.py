#!/usr/bin/env python3
"""
Cross-platform Jianying Pro handoff exporter compatible with `guoshivi/jianying-headless`.

Emits inside `out_dir`:
  - jianying.plan.json   (exact `jy14-headless-plan/v1` schema for macOS `jianying-headless`)
  - subtitles.srt        (standard SRT subtitle file for 1-click import on Windows & macOS)
  - README_IMPORT.txt    (exact build/import instructions for both platforms)
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Dict, List, Optional


def _fmt_srt(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    hrs, ms = divmod(ms, 3_600_000)
    mins, ms = divmod(ms, 60_000)
    secs, ms = divmod(ms, 1_000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{ms:03d}"


def _us(sec: float) -> int:
    return max(0, int(round(max(0.0, sec) * 1_000_000)))


def export_jianying_handoff(
    out_dir: Path,
    name: str,
    width: int,
    height: int,
    fps: int,
    beats: List[Dict[str, Any]],
    fallback_video: Optional[Path] = None,
    duration_sec: float = 0.0,
) -> Dict[str, Any]:
    out_dir.mkdir(parents=True, exist_ok=True)
    video_segments: List[Dict[str, Any]] = []
    audio_segments: List[Dict[str, Any]] = []
    text_segments: List[Dict[str, Any]] = []
    srt_lines: List[str] = []

    cursor_sec = 0.0
    if beats:
        for idx, b in enumerate(beats, start=1):
            dur_s = max(0.2, float(b.get("duration_sec") or (b.get("durationInFrames", 90) / float(fps or 30))))
            start_us = _us(cursor_sec)
            dur_us = _us(dur_s)

            v_src = str(b.get("abs_video") or (str(fallback_video) if fallback_video else "")).strip()
            v_start_s = max(0.0, float(b.get("source_start_sec") or 0.0))
            if v_src:
                video_segments.append({
                    "source": v_src,
                    "start_us": start_us,
                    "duration_us": dur_us,
                    "source_start_us": _us(v_start_s),
                    "source_duration_us": dur_us,
                    "speed": float(b.get("playbackRate") or 1.0),
                    "volume": 0.0 if b.get("abs_audio") else 1.0,
                })

            a_src = str(b.get("abs_audio") or "").strip()
            if a_src:
                audio_segments.append({
                    "source": a_src,
                    "start_us": start_us,
                    "duration_us": dur_us,
                    "source_start_us": 0,
                    "source_duration_us": dur_us,
                    "speed": 1.0,
                    "volume": 1.0,
                })

            txt = str(b.get("text") or "").strip()
            if txt:
                text_segments.append({
                    "text": txt,
                    "start_us": start_us,
                    "duration_us": dur_us,
                    "size": 6,
                    "x": 0,
                    "y": -0.78,
                    "color": "#FFFFFF",
                    "border_color": "#000000",
                    "border_width": 0.05,
                })
                srt_lines.append(f"{idx}\n{_fmt_srt(cursor_sec)} --> {_fmt_srt(cursor_sec + dur_s)}\n{txt}\n")

            cursor_sec += dur_s
    elif fallback_video and fallback_video.is_file():
        dur_s = max(0.5, float(duration_sec or 3.0))
        video_segments.append({
            "source": str(fallback_video.resolve()),
            "start_us": 0,
            "duration_us": _us(dur_s),
            "source_start_us": 0,
            "source_duration_us": _us(dur_s),
            "speed": 1.0,
            "volume": 1.0,
        })
        if name:
            text_segments.append({
                "text": name,
                "start_us": 0,
                "duration_us": _us(min(dur_s, 3.0)),
                "size": 6,
                "x": 0,
                "y": -0.78,
                "color": "#FFFFFF",
                "border_color": "#000000",
                "border_width": 0.05,
            })
            srt_lines.append(f"1\n{_fmt_srt(0.0)} --> {_fmt_srt(min(dur_s, 3.0))}\n{name}\n")
        cursor_sec = dur_s

    tracks: List[Dict[str, Any]] = []
    if video_segments:
        tracks.append({"type": "video", "name": "主视频", "segments": video_segments})
    if audio_segments:
        tracks.append({"type": "audio", "name": "配音轨", "segments": audio_segments})
    if text_segments:
        tracks.append({"type": "text", "name": "字幕", "segments": text_segments})

    plan = {
        "schema": "jy14-headless-plan/v1",
        "name": name or "video-studio-handoff",
        "canvas": {"width": int(width or 1080), "height": int(height or 1920), "fps": int(fps or 30)},
        "tracks": tracks,
    }

    plan_path = out_dir / "jianying.plan.json"
    plan_path.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")

    srt_path = out_dir / "subtitles.srt"
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")

    readme_path = out_dir / "README_IMPORT.txt"
    readme_path.write_text(
        "剪映专业版交接包（兼容 guoshivi/jianying-headless）\n"
        "================================================\n\n"
        "1) macOS（已安装 jianying-headless + 剪映 11.4.2 / 11.5.0）：\n"
        f"   python3 skills/yichen-jianying-edit/scripts/headless_draft.py build --plan \"{plan_path}\" --out ./work/draft-build\n"
        "   python3 skills/yichen-jianying-edit/scripts/headless_draft.py publish --build ./work/draft-build --audit ./work/audit\n\n"
        "2) Windows / 任意平台手动导入剪映：\n"
        f"   - 打开剪映专业版 → 新建草稿 → 拖入成片或主视频素材\n"
        f"   - 菜单「文本」→「本地字幕」→ 导入 subtitles.srt（{srt_path.name}）即可微调时间轴与花字\n",
        encoding="utf-8",
    )

    return {
        "plan_path": str(plan_path),
        "srt_path": str(srt_path),
        "readme_path": str(readme_path),
        "schema": "jy14-headless-plan/v1",
        "track_count": len(tracks),
        "segment_count": sum(len(t["segments"]) for t in tracks),
        "duration_sec": round(cursor_sec, 2),
    }
