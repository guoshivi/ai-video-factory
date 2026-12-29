#!/usr/bin/env python3
"""
Standalone Web Studio for `ai-video-factory` (zero extra dependencies!).

Gives `ai-video-factory` its own browser URL (default http://127.0.0.1:8788,
or --host 192.168.31.79 for LAN) completely independent of `autovvvideo`.

Features:
  - Upload a video OR paste a local video path OR link an `autovvvideo` job API
  - Visual 20-style thumbnail preview grid (grouped) + 20-palette color swatch matrix
  - Independent checkboxes: Remotion render / 3:4 Cover / Real 6-dim scoring / Auto-random
  - Horse-racing batch mode (1-5 unique style x accent variants) with ranked leaderboard
  - Persistent background queue with inline preview/download of MP4, PNG, and score JSON
"""

from __future__ import annotations

import argparse
import datetime
from email.parser import BytesParser
from email.policy import default as email_default_policy
import json
import mimetypes
import os
import random
import re
import shutil
import subprocess
import sys
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import parse_qs, urlparse

REPO_ROOT = Path(__file__).resolve().parent.parent
STUDIO_DIR = REPO_ROOT / "remotion-studio"
BRIDGE_SCRIPT = REPO_ROOT / "scripts" / "bridge_from_autovvvideo.py"
PREVIEW_DIR = REPO_ROOT / "studio_assets" / "style_previews"
EXPORTS_ROOT = REPO_ROOT / "06_exports" / "studio_jobs"
UPLOADS_DIR = REPO_ROOT / "06_exports" / "studio_uploads"
JOBS_FILE = EXPORTS_ROOT / "jobs.json"

STYLES = [
    {"id": "editorial", "name": "电影杂志风", "group": "电影杂志"},
    {"id": "vogue_split", "name": "画册双栏", "group": "电影杂志"},
    {"id": "gallery_white", "name": "极简美术馆", "group": "电影杂志"},
    {"id": "noir_cinema", "name": "暗夜胶片", "group": "电影杂志"},
    {"id": "fast_cut", "name": "极速快切", "group": "投流快切"},
    {"id": "flash_impact", "name": "闪屏冲击", "group": "投流快切"},
    {"id": "punch_banner", "name": "强钩子横幅", "group": "投流快切"},
    {"id": "beat_zoom", "name": "鼓点推拉", "group": "投流快切"},
    {"id": "kinetic", "name": "动感转场", "group": "动效转场"},
    {"id": "cyber_hud", "name": "赛博 HUD", "group": "动效转场"},
    {"id": "blueprint_grid", "name": "蓝图工程", "group": "动效转场"},
    {"id": "prism_wipe", "name": "棱镜划屏", "group": "动效转场"},
    {"id": "ugc_polaroid", "name": "小红书拍立得", "group": "种草生活"},
    {"id": "diary_note", "name": "手账笔记", "group": "种草生活"},
    {"id": "warm_cafe", "name": "日系暖咖", "group": "种草生活"},
    {"id": "soft_glass", "name": "毛玻璃轻透", "group": "种草生活"},
    {"id": "luxury_gold", "name": "黑金轻奢", "group": "商业高定"},
    {"id": "bento_spec", "name": "参数 Bento", "group": "商业高定"},
    {"id": "sticker_pop", "name": "波普贴纸", "group": "商业高定"},
    {"id": "price_tag", "name": "大促爆款", "group": "商业高定"},
]
STYLE_NAME = {s["id"]: s["name"] for s in STYLES}

ACCENTS = [
    {"id": "champagne_gold", "name": "香槟暖金", "primary": "#FFE033", "paperBg": "#F4EFE6", "paperAccent": "#9C5B32"},
    {"id": "warm_terracotta", "name": "暖棕杂志", "primary": "#E8C39E", "paperBg": "#F4EFE6", "paperAccent": "#C85A32"},
    {"id": "nordic_cobalt", "name": "硬核蓝图", "primary": "#38BDF8", "paperBg": "#EEF3F8", "paperAccent": "#1D4ED8"},
    {"id": "crimson_vogue", "name": "高定绯红", "primary": "#FF5A36", "paperBg": "#FAF6F1", "paperAccent": "#B91C1C"},
    {"id": "mint_studio", "name": "松弛薄荷", "primary": "#34D399", "paperBg": "#F2F7F4", "paperAccent": "#047857"},
    {"id": "obsidian_gold", "name": "黑金奢品", "primary": "#D4AF37", "paperBg": "#F7F3EA", "paperAccent": "#8B6914"},
    {"id": "cream_latte", "name": "奶油拿铁", "primary": "#F3D9B1", "paperBg": "#F9F4EC", "paperAccent": "#8C6239"},
    {"id": "matcha_zen", "name": "抹茶禅意", "primary": "#A3C962", "paperBg": "#F3F5EC", "paperAccent": "#4A6728"},
    {"id": "sakura_blush", "name": "樱雾粉灰", "primary": "#F9A8D4", "paperBg": "#FCF4F7", "paperAccent": "#BE185D"},
    {"id": "electric_yellow", "name": "电光黄潮牌", "primary": "#FACC15", "paperBg": "#FFFBE6", "paperAccent": "#18181B"},
    {"id": "sunset_coral", "name": "落日珊瑚", "primary": "#FB923C", "paperBg": "#FFF5EE", "paperAccent": "#EA580C"},
    {"id": "deep_burgundy", "name": "勃艮第酒红", "primary": "#FDA4AF", "paperBg": "#FAF2F3", "paperAccent": "#7F1D1D"},
    {"id": "lavender_mist", "name": "雾感薰衣草", "primary": "#C4B5FD", "paperBg": "#F6F3FF", "paperAccent": "#6D28D9"},
    {"id": "arctic_ice", "name": "冰川冷灰", "primary": "#7DD3FC", "paperBg": "#F1F5F9", "paperAccent": "#0369A1"},
    {"id": "forest_pine", "name": "森系松绿", "primary": "#6EE7B7", "paperBg": "#EFF5F2", "paperAccent": "#14532D"},
    {"id": "cyber_neon", "name": "赛博霓虹", "primary": "#22D3EE", "paperBg": "#ECFEFF", "paperAccent": "#C026D3"},
    {"id": "amber_honey", "name": "琥珀蜂蜜", "primary": "#FBBF24", "paperBg": "#FFFBEB", "paperAccent": "#B45309"},
    {"id": "indigo_denim", "name": "复古丹宁", "primary": "#93C5FD", "paperBg": "#F2F5FA", "paperAccent": "#1E3A8A"},
    {"id": "mocha_velvet", "name": "摩卡丝绒", "primary": "#E5C1A1", "paperBg": "#F5F0EB", "paperAccent": "#5C4033"},
    {"id": "promo_scarlet", "name": "大促赤焰", "primary": "#FFE400", "paperBg": "#FFF1F0", "paperAccent": "#DC2626"},
]
ACCENT_NAME = {a["id"]: a["name"] for a in ACCENTS}


def _detect_ffmpeg_dir(explicit: str = "") -> str:
    if explicit and Path(explicit).is_dir():
        return str(Path(explicit).resolve())
    if shutil.which("ffmpeg") and shutil.which("ffprobe"):
        return ""
    parent = REPO_ROOT.parent
    for cand in parent.glob("autovvvideo*/tools"):
        if (cand / "ffmpeg.exe").is_file() or (cand / "ffmpeg").is_file():
            return str(cand.resolve())
    return ""


def _safe_name(name: str, fallback: str = "video") -> str:
    s = re.sub(r'[\\/:*?"<>|\x00-\x1f]+', "_", (name or "").strip()).strip(". ")
    return (s[:48] or fallback)


class StudioState:
    def __init__(self, ffmpeg_dir: str, python_bin: str):
        self.ffmpeg_dir = ffmpeg_dir
        self.python_bin = python_bin
        self.lock = threading.RLock()
        EXPORTS_ROOT.mkdir(parents=True, exist_ok=True)
        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        self.jobs: Dict[str, Dict[str, Any]] = self._load()
        self.queue: List[str] = []
        self.cond = threading.Condition(self.lock)
        self.worker = threading.Thread(target=self._loop, daemon=True)
        self.worker.start()

    def _load(self) -> Dict[str, Dict[str, Any]]:
        if not JOBS_FILE.is_file():
            return {}
        try:
            data = json.loads(JOBS_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                for j in data.values():
                    if j.get("status") == "running":
                        j["status"] = "failed"
                        j["error"] = "服务重启，任务中断"
                return data
        except Exception:
            pass
        return {}

    def _save(self) -> None:
        tmp = JOBS_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(self.jobs, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(JOBS_FILE)

    def list_jobs(self) -> List[Dict[str, Any]]:
        with self.lock:
            rows = list(self.jobs.values())
        rows.sort(key=lambda x: x.get("created_at", 0), reverse=True)
        return rows[:100]

    def get_job(self, jid: str) -> Dict[str, Any]:
        with self.lock:
            if jid not in self.jobs:
                raise KeyError(jid)
            return dict(self.jobs[jid])

    def create_batch(self, payload: Dict[str, Any]) -> List[Dict[str, Any]]:
        mode = str(payload.get("input_mode") or "path")
        video_path = str(payload.get("video_path") or "").strip()
        api_url = str(payload.get("api_url") or "").strip()
        api_job_id = str(payload.get("api_job_id") or "").strip()
        api_product_id = str(payload.get("api_product_id") or "").strip()
        if mode == "api":
            if not (api_url and api_job_id and api_product_id):
                raise ValueError("联动模式需填写 autovvvideo 地址、任务 ID 和商品 ID")
        else:
            if not video_path or not Path(video_path).is_file():
                raise ValueError("请先上传视频，或填写存在的本地视频路径")

        flags = {
            "remotion": bool(payload.get("remotion", True)),
            "cover_3x4": bool(payload.get("cover_3x4", True)),
            "score": bool(payload.get("score", True)),
            "trim_silence": bool(payload.get("trim_silence", False)),
            "smart_shots": bool(payload.get("smart_shots", False)),
            "jianying_draft": bool(payload.get("jianying_draft", False)),
        }
        template = "fusion" if payload.get("template") == "fusion" else "sentence"
        if not any(flags.values()):
            raise ValueError("请至少勾选一项功能")

        count = max(1, min(5, int(payload.get("race_count") or 1)))
        req_style = str(payload.get("style") or "editorial")
        req_accent = str(payload.get("accent") or "champagne_gold")
        auto_random = bool(payload.get("auto_random")) or count > 1 or req_style == "auto" or req_accent == "auto"

        title = str(payload.get("title") or "").strip()[:48]
        brand_tag = str(payload.get("brand_tag") or "实拍精选").strip()[:24] or "实拍精选"
        transition_frames = max(0, min(18, int(payload.get("transition_frames") if payload.get("transition_frames") is not None else 8)))
        concurrency = max(1, min(8, int(payload.get("concurrency") or 4)))
        custom_out = str(payload.get("output_dir") or "").strip()[:260]

        batch_id = uuid.uuid4().hex[:8]
        style_pool = [s["id"] for s in STYLES]
        accent_pool = [a["id"] for a in ACCENTS]
        used_pairs = set()
        used_styles = set()
        used_accents = set()
        created: List[Dict[str, Any]] = []

        with self.lock:
            for idx in range(count):
                if auto_random and (req_style == "auto" or count > 1 or payload.get("auto_random")):
                    cands = [x for x in style_pool if x not in used_styles] or style_pool
                    chosen_style = random.choice(cands)
                else:
                    chosen_style = req_style if req_style in STYLE_NAME else "editorial"
                if auto_random and (req_accent == "auto" or count > 1 or payload.get("auto_random")):
                    cands = [x for x in accent_pool if x not in used_accents and (chosen_style, x) not in used_pairs] or accent_pool
                    chosen_accent = random.choice(cands)
                else:
                    chosen_accent = req_accent if req_accent in ACCENT_NAME else "champagne_gold"
                used_pairs.add((chosen_style, chosen_accent))
                used_styles.add(chosen_style)
                used_accents.add(chosen_accent)

                jid = uuid.uuid4().hex[:10]
                job = {
                    "id": jid,
                    "batch_id": batch_id,
                    "batch_index": idx + 1,
                    "batch_total": count,
                    "status": "queued",
                    "created_at": time.time(),
                    "input_mode": mode,
                    "video_path": video_path,
                    "api_url": api_url,
                    "api_job_id": api_job_id,
                    "api_product_id": api_product_id,
                    "title": title or (Path(video_path).stem[:16] if video_path else f"联动_{api_job_id[:6]}"),
                    "brand_tag": brand_tag,
                    "template": template,
                    "style": chosen_style,
                    "style_name": STYLE_NAME.get(chosen_style, chosen_style),
                    "accent": chosen_accent,
                    "accent_name": ACCENT_NAME.get(chosen_accent, chosen_accent),
                    "transition_frames": transition_frames,
                    "concurrency": concurrency,
                    "output_dir": custom_out,
                    "flags": flags,
                    "outputs": {},
                    "errors": {},
                }
                self.jobs[jid] = job
                self.queue.append(jid)
                created.append(dict(job))
            self._save()
            self.cond.notify_all()
        return created

    def _loop(self) -> None:
        while True:
            with self.cond:
                while not self.queue:
                    self.cond.wait(timeout=1.0)
                jid = self.queue.pop(0)
                job = self.jobs.get(jid)
                if not job:
                    continue
                job["status"] = "running"
                job["started_at"] = time.time()
                self._save()
            try:
                self._execute(jid, dict(job))
            except Exception as e:
                with self.lock:
                    self.jobs[jid]["status"] = "failed"
                    self.jobs[jid]["error"] = str(e)
                    self.jobs[jid]["finished_at"] = time.time()
                    self._save()

    def _execute(self, jid: str, job: Dict[str, Any]) -> None:
        out_dir = EXPORTS_ROOT / jid
        out_dir.mkdir(parents=True, exist_ok=True)
        cmd = [
            self.python_bin,
            str(BRIDGE_SCRIPT),
            "--out-dir",
            str(out_dir),
            "--template",
            str(job.get("template") or "sentence"),
            "--style",
            job["style"],
            "--accent",
            job["accent"],
            "--brand-tag",
            job["brand_tag"],
            "--title",
            job["title"],
            "--transition-frames",
            str(job["transition_frames"]),
            "--concurrency",
            str(job["concurrency"]),
        ]
        if job["input_mode"] == "api":
            cmd.extend(["--api", job["api_url"], "--job-id", job["api_job_id"], "--product-id", job["api_product_id"]])
        else:
            cmd.extend(["--video", job["video_path"]])
        if self.ffmpeg_dir:
            cmd.extend(["--ffmpeg-dir", self.ffmpeg_dir])
        if job["flags"].get("remotion"):
            cmd.append("--remotion")
        if job["flags"].get("cover_3x4"):
            cmd.append("--cover-3x4")
        if job["flags"].get("score"):
            cmd.append("--score")
        if job["flags"].get("trim_silence"):
            cmd.append("--trim-silence")
        if job["flags"].get("smart_shots"):
            cmd.append("--smart-shots")
        if job["flags"].get("jianying_draft"):
            cmd.append("--jianying-draft")

        env = dict(os.environ)
        env["PYTHONIOENCODING"] = "utf-8"
        if self.ffmpeg_dir:
            env["PATH"] = self.ffmpeg_dir + os.pathsep + env.get("PATH", "")

        res = subprocess.run(
            cmd,
            cwd=str(REPO_ROOT),
            env=env,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=1200,
        )
        receipt = out_dir / "bridge_result.json"
        data: Dict[str, Any] = {}
        if receipt.is_file():
            data = json.loads(receipt.read_text(encoding="utf-8"))

        # Optional copy to custom output folder
        exported: Dict[str, str] = {}
        custom_out = str(job.get("output_dir") or "").strip()
        if custom_out and isinstance(data.get("outputs"), dict):
            day = datetime.datetime.now().strftime("%Y-%m-%d")
            dest_dir = Path(custom_out) / day
            dest_dir.mkdir(parents=True, exist_ok=True)
            stem = f"{_safe_name(job['title'])}_{job['style']}_{job['accent']}_{jid[:6]}"
            for key, ext in (("video", ".mp4"), ("cover", ".png"), ("score", ".json")):
                meta = data["outputs"].get(key)
                if isinstance(meta, dict) and meta.get("path") and Path(meta["path"]).is_file():
                    dst = dest_dir / f"{stem}{ext}"
                    shutil.copy2(meta["path"], dst)
                    exported[key] = str(dst)

        with self.lock:
            cur = self.jobs[jid]
            cur["outputs"] = data.get("outputs") or {}
            cur["errors"] = data.get("errors") or {}
            cur["exported_paths"] = exported
            cur["finished_at"] = time.time()
            if res.returncode == 0 and data.get("ok"):
                cur["status"] = "done"
            else:
                cur["status"] = "failed"
                cur["error"] = json.dumps(cur["errors"], ensure_ascii=False) if cur["errors"] else (res.stderr or res.stdout)[-500:]
            self._save()


HTML_PAGE = r"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI Video Factory · 独立工坊</title>
<style>
:root{--bg:#f5f6fa;--card:#fff;--line:#e4e7ec;--ink:#101828;--muted:#667085;--brand:#2563eb;--ok:#027a48;--okbg:#ecfdf3;--warn:#b54708;--warnbg:#fffaeb;--err:#b42318}
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Microsoft YaHei","PingFang SC",sans-serif;background:var(--bg);color:var(--ink);font-size:13.5px}
.wrap{max-width:1360px;margin:0 auto;padding:16px 20px 36px}
header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
header h1{margin:0;font-size:20px;display:flex;align-items:center;gap:10px}
.pill{font-size:11.5px;font-weight:600;padding:3px 10px;border-radius:999px;background:var(--okbg);color:var(--ok);border:1px solid #abefc6}
.grid{display:grid;grid-template-columns:460px minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:1024px){.grid{grid-template-columns:1fr}}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;box-shadow:0 1px 3px rgba(16,24,40,.04);margin-bottom:14px}
.card h2{margin:0 0 12px;font-size:15px;display:flex;align-items:center;justify-content:space-between}
.tabs{display:flex;gap:4px;background:#f2f4f7;padding:3px;border-radius:10px;margin-bottom:12px}
.tabs button{flex:1;border:0;background:transparent;padding:7px;border-radius:7px;font-size:12.5px;cursor:pointer;color:var(--muted)}
.tabs button.on{background:#fff;color:var(--ink);font-weight:600;box-shadow:0 1px 2px rgba(16,24,40,.08)}
label.f{display:flex;flex-direction:column;gap:5px;margin-bottom:10px;font-size:12px;color:#344054;font-weight:500}
input[type=text],input[type=number],select{width:100%;padding:8px 10px;border:1px solid #d0d5dd;border-radius:8px;font-size:13px;background:#fff}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.opt{display:flex;align-items:flex-start;gap:8px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;margin-bottom:7px;background:#fcfcfd;cursor:pointer}
.opt.auto{background:#f5f3ff;border-color:#ddd6fe}
.opt input{margin-top:3px}
.opt b{display:block;font-size:12.5px}
.opt small{color:var(--muted);font-size:11.5px}
.swatches{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin:6px 0 10px}
.sw{aspect-ratio:1/1;border-radius:6px;border:1.5px solid rgba(16,24,40,.14);cursor:pointer;padding:0;transition:transform .12s}
.sw:hover{transform:scale(1.12)}
.sw.on{border:2px solid #111827;box-shadow:0 0 0 2px #fff,0 0 0 3.5px var(--brand);transform:scale(1.08)}
.btn{border:0;border-radius:10px;padding:10px 16px;font-size:13.5px;font-weight:600;cursor:pointer}
.btn-primary{width:100%;background:var(--brand);color:#fff}
.btn-primary:hover{background:#1d4ed8}
.btn-primary:disabled{opacity:.55;cursor:not-allowed}
.btn-ghost{background:#f2f4f7;color:#344054;padding:6px 10px;font-size:12px;border-radius:8px;border:0;cursor:pointer}
.drop{border:2px dashed #cbd5e1;border-radius:12px;padding:18px;text-align:center;color:var(--muted);cursor:pointer;background:#f8fafc;margin-bottom:10px}
.drop.drag{border-color:var(--brand);background:#eff6ff;color:var(--brand)}
.style-groups{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}
.gbtn{border:1px solid var(--line);background:#fff;padding:4px 10px;border-radius:999px;font-size:12px;cursor:pointer;color:var(--muted)}
.gbtn.on{background:#111827;color:#fff;border-color:#111827}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:9px;max-height:360px;overflow-y:auto;padding:2px}
.scard{border:2px solid transparent;border-radius:10px;overflow:hidden;background:#f2f4f7;cursor:pointer;transition:transform .12s,border-color .12s}
.scard:hover{transform:translateY(-2px)}
.scard.on{border-color:var(--brand);box-shadow:0 4px 14px rgba(37,99,235,.22)}
.scard img{display:block;width:100%;aspect-ratio:9/16;object-fit:cover;background:#111}
.scard div{padding:5px 6px;font-size:11.5px;font-weight:600;text-align:center;background:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.job{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px;padding:12px;border:1px solid var(--line);border-radius:12px;margin-bottom:10px;background:#fcfcfd}
.jthumb{width:110px;aspect-ratio:3/4;border-radius:8px;overflow:hidden;background:#101828;display:flex;align-items:center;justify-content:center;color:#98a2b3;font-size:11px}
.jthumb img,.jthumb video{width:100%;height:100%;object-fit:cover}
.jtitle{font-weight:700;font-size:13.5px;margin-bottom:4px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.tag{font-size:11px;padding:2px 8px;border-radius:999px;font-weight:600;background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe}
.st{font-size:11px;padding:2px 8px;border-radius:999px;font-weight:600}
.st.done{background:var(--okbg);color:var(--ok)}
.st.running{background:#eff6ff;color:var(--brand)}
.st.queued{background:#f2f4f7;color:#475467}
.st.failed{background:#fef3f2;color:var(--err)}
.acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.acts a,.acts button{font-size:12px;padding:5px 10px;border-radius:7px;border:1px solid var(--line);background:#fff;color:#344054;text-decoration:none;cursor:pointer}
.acts a.score{background:var(--okbg);color:var(--ok);border-color:#abefc6;font-weight:700}
.msg{padding:8px 12px;border-radius:8px;font-size:12.5px;margin-bottom:10px;display:none}
.msg.ok{display:block;background:var(--okbg);color:var(--ok)}
.msg.err{display:block;background:#fef3f2;color:var(--err)}
details{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:8px 0 12px;background:#fcfcfd}
summary{cursor:pointer;font-size:12.5px;font-weight:600;color:#344054}
.rankbar{background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:12.5px}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>🎬 AI Video Factory 独立工坊 <span class="pill" id="envPill">就绪</span></h1>
    <div style="font-size:12px;color:#667085">20 套风格 × 20 套配色 · 可完全独立运行，也可联动 autovvvideo（8765）</div>
  </header>
  <div class="grid">
    <div class="left">
      <div class="card">
        <h2>1. 选择素材来源</h2>
        <div class="tabs">
          <button type="button" class="on" data-mode="upload">上传视频</button>
          <button type="button" data-mode="path">本地路径</button>
          <button type="button" data-mode="api">联动 8765</button>
        </div>
        <div id="paneUpload">
          <div class="drop" id="dropZone">点击或拖拽 MP4 / MOV 到这里上传<br><small id="upStatus"></small></div>
          <input type="file" id="fileInput" accept="video/*" hidden>
        </div>
        <div id="panePath" hidden>
          <label class="f">本地视频绝对路径<input type="text" id="videoPath" placeholder="例如 D:\素材\demo.mp4"></label>
        </div>
        <div id="paneApi" hidden>
          <label class="f">autovvvideo 地址<input type="text" id="apiUrl" value="http://192.168.31.79:8765"></label>
          <div class="row2">
            <label class="f">商品 ID<input type="text" id="apiProductId" placeholder="product_id"></label>
            <label class="f">任务 ID<input type="text" id="apiJobId" placeholder="job_id"></label>
          </div>
        </div>
      </div>

      <div class="card">
        <h2>2. 勾选需要的功能 <button type="button" class="btn-ghost" onclick="rollCombo()">🎲 随机搭配</button></h2>
        <label class="opt"><input type="checkbox" id="chkRemotion" checked><div><b>Remotion 高级渲染版</b><small>按所选风格与配色生成 1080×1920 转场成片</small></div></label>
        <label class="opt"><input type="checkbox" id="chkCover" checked><div><b>生成 3:4 高点击封面</b><small>同步输出 1242×1660 PNG 封面图</small></div></label>
        <label class="opt"><input type="checkbox" id="chkScore" checked><div><b>6 维度客观打分</b><small>纯画面与音轨实测打分（支持赛马排行）</small></div></label>
        <label class="opt"><input type="checkbox" id="chkTrim"><div><b>自动剪除静音 / 气口</b><small>口播原片预处理（零依赖 FFmpeg）</small></div></label>
        <label class="opt"><input type="checkbox" id="chkShots"><div><b>自动拆镜高分筛选</b><small>按清晰度/曝光/动态输出 top_shots.json</small></div></label>
        <label class="opt"><input type="checkbox" id="chkJianying"><div><b>导出剪映交接包</b><small>生成 jy14-headless-plan/v1 + SRT 字幕（兼容 macOS 剪映自动化）</small></div></label>

        <label class="f" style="margin-top:8px">渲染引擎模式<select id="selTemplate"><option value="sentence">SentenceReel · 20 套通用口播风格</option><option value="fusion">FusionMasterReel · 5 幕电商旗舰（3D 展墙 + 放大镜）</option></select></label>
        <label class="opt auto"><input type="checkbox" id="chkRandom"><div><b>自动随机模板与配色（跨条去重）</b><small>赛马出多条时自动分配不重复组合</small></div></label>

        <div class="row2" style="margin-top:10px">
          <label class="f">视觉风格<select id="selStyle"></select></label>
          <label class="f">商业配色<select id="selAccent"></select></label>
        </div>
        <div class="swatches" id="swatchGrid"></div>

        <label class="f">赛马出片条数（1–5 条，自动去重对比得分）<input type="number" id="raceCount" min="1" max="5" value="1"></label>

        <details>
          <summary>高级自定义（标题 / 角标 / 转场 / 输出目录）</summary>
          <div style="margin-top:10px">
            <div class="row2">
              <label class="f">顶部角标文案<input type="text" id="brandTag" value="实拍精选" maxlength="24"></label>
              <label class="f">主标题（留空取文件名）<input type="text" id="titleInput" placeholder="可选" maxlength="48"></label>
            </div>
            <div class="row2">
              <label class="f">转场帧数 (0–18)<input type="number" id="transFrames" min="0" max="18" value="8"></label>
              <label class="f">渲染并发 (1–8)<input type="number" id="concurrency" min="1" max="8" value="4"></label>
            </div>
            <label class="f">另存目录（可选）<input type="text" id="outputDir" placeholder="例如 D:\成片\独立工坊"></label>
          </div>
        </details>

        <div class="msg" id="msgBox"></div>
        <button type="button" class="btn btn-primary" id="btnSubmit" onclick="submitJob()">🚀 开始生成</button>
      </div>
    </div>

    <div class="right">
      <div class="card">
        <h2>风格预览墙（点击直接选中）<span style="font-size:12px;color:#667085;font-weight:400" id="pickedStyleLabel"></span></h2>
        <div class="style-groups" id="groupBtns"></div>
        <div class="sgrid" id="styleGrid"></div>
      </div>

      <div class="card">
        <h2>任务队列与赛马结果 <button type="button" class="btn-ghost" onclick="refreshJobs()">刷新</button></h2>
        <div id="rankBox"></div>
        <div id="jobList"><div style="color:#667085;padding:12px 0">暂无任务，选好素材后点击「开始生成」。</div></div>
      </div>
    </div>
  </div>
</div>
<script>
const $=s=>document.querySelector(s);
let META={styles:[],accents:[]}, mode='upload', group='全部', uploadedPath='';

function toast(text,type='ok'){const el=$('#msgBox');el.className='msg '+type;el.textContent=text;}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
  mode=b.dataset.mode;
  document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
  $('#paneUpload').hidden=mode!=='upload';
  $('#panePath').hidden=mode!=='path';
  $('#paneApi').hidden=mode!=='api';
});

const drop=$('#dropZone'), fin=$('#fileInput');
drop.onclick=()=>fin.click();
drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag');};
drop.ondragleave=()=>drop.classList.remove('drag');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag');if(e.dataTransfer.files[0])uploadFile(e.dataTransfer.files[0]);};
fin.onchange=()=>{if(fin.files[0])uploadFile(fin.files[0]);};

async function uploadFile(file){
  $('#upStatus').textContent='上传中… '+file.name;
  const fd=new FormData();fd.append('file',file);
  try{
    const r=await fetch('/api/upload',{method:'POST',body:fd});
    const d=await r.json();
    if(!r.ok)throw new Error(d.error||'上传失败');
    uploadedPath=d.path;$('#videoPath').value=d.path;
    $('#upStatus').textContent='已上传：'+d.name+' ('+(d.bytes/1048576).toFixed(1)+' MB)';
    toast('视频上传完成，可直接开始生成','ok');
  }catch(e){$('#upStatus').textContent='失败：'+e.message;toast(e.message,'err');}
}

function renderMeta(){
  const sg={};META.styles.forEach(s=>(sg[s.group]=sg[s.group]||[]).push(s));
  $('#selStyle').innerHTML='<option value="auto">🎲 自动随机</option>'+Object.keys(sg).map(g=>`<optgroup label="${g}">${sg[g].map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</optgroup>`).join('');
  $('#selAccent').innerHTML='<option value="auto">🎲 自动随机</option>'+META.accents.map(a=>`<option value="${a.id}">${a.name}</option>`).join('');
  $('#swatchGrid').innerHTML=META.accents.map(a=>`<button type="button" class="sw" data-id="${a.id}" title="${a.name}" onclick="pickAccent('${a.id}')" style="background:linear-gradient(135deg,${a.primary} 0% 42%,${a.paperAccent} 42% 76%,${a.paperBg} 76% 100%)"></button>`).join('');
  $('#groupBtns').innerHTML=['全部',...Object.keys(sg)].map(g=>`<button type="button" class="gbtn${g===group?' on':''}" onclick="setGroup('${g}')">${g}</button>`).join('');
  renderStyleGrid();
  syncActive();
}
function setGroup(g){group=g;document.querySelectorAll('.gbtn').forEach(b=>b.classList.toggle('on',b.textContent===g));renderStyleGrid();}
function renderStyleGrid(){
  const cur=$('#selStyle').value;
  const rows=group==='全部'?META.styles:META.styles.filter(s=>s.group===group);
  $('#styleGrid').innerHTML=rows.map(s=>`<div class="scard${s.id===cur?' on':''}" onclick="pickStyle('${s.id}')"><img loading="lazy" src="/previews/${s.id}.jpg" alt="${s.name}" onerror="this.style.opacity='.25'"><div>${s.name}</div></div>`).join('');
}
function pickStyle(id){$('#selStyle').value=id;$('#chkRandom').checked=false;syncActive();}
function pickAccent(id){$('#selAccent').value=id;$('#chkRandom').checked=false;syncActive();}
$('#selStyle').onchange=()=>{if($('#selStyle').value!=='auto')$('#chkRandom').checked=false;syncActive();};
$('#selAccent').onchange=()=>{if($('#selAccent').value!=='auto')$('#chkRandom').checked=false;syncActive();};
function rollCombo(){
  const s=META.styles[Math.floor(Math.random()*META.styles.length)];
  const a=META.accents[Math.floor(Math.random()*META.accents.length)];
  $('#chkRandom').checked=false;$('#selStyle').value=s.id;$('#selAccent').value=a.id;syncActive();
  toast(`已随机切换：${s.name} × ${a.name}`,'ok');
}
function syncActive(){
  const st=$('#selStyle').value, ac=$('#selAccent').value;
  document.querySelectorAll('.scard').forEach(c=>c.classList.toggle('on',c.getAttribute('onclick').includes(`'${st}'`)));
  document.querySelectorAll('.sw').forEach(b=>b.classList.toggle('on',b.dataset.id===ac));
  const so=META.styles.find(x=>x.id===st);
  const ao=META.accents.find(x=>x.id===ac);
  $('#pickedStyleLabel').textContent=`当前：${so?so.name:'随机'} × ${ao?ao.name:'随机'}`;
}

async function submitJob(){
  const btn=$('#btnSubmit');btn.disabled=true;
  try{
    const payload={
      input_mode:mode==='upload'?'path':mode,
      video_path:mode==='upload'?uploadedPath:$('#videoPath').value.trim(),
      api_url:$('#apiUrl').value.trim(),
      api_product_id:$('#apiProductId').value.trim(),
      api_job_id:$('#apiJobId').value.trim(),
      remotion:$('#chkRemotion').checked,
      cover_3x4:$('#chkCover').checked,
      score:$('#chkScore').checked,
      trim_silence:$('#chkTrim').checked,
      smart_shots:$('#chkShots').checked,
      jianying_draft:$('#chkJianying').checked,
      template:$('#selTemplate').value,
      auto_random:$('#chkRandom').checked,
      style:$('#selStyle').value,
      accent:$('#selAccent').value,
      race_count:parseInt($('#raceCount').value||'1',10),
      brand_tag:$('#brandTag').value.trim(),
      title:$('#titleInput').value.trim(),
      transition_frames:parseInt($('#transFrames').value||'8',10),
      concurrency:parseInt($('#concurrency').value||'4',10),
      output_dir:$('#outputDir').value.trim(),
    };
    const r=await fetch('/api/jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const d=await r.json();
    if(!r.ok)throw new Error(d.error||'提交失败');
    toast(`已加入队列（共 ${d.jobs.length} 条），正在后台渲染…`,'ok');
    refreshJobs();
  }catch(e){toast(e.message,'err');}finally{btn.disabled=false;}
}

async function refreshJobs(){
  try{
    const r=await fetch('/api/jobs');const jobs=await r.json();
    const stLabel={queued:'排队中',running:'渲染中…',done:'已完成',failed:'失败'};
    const scored=jobs.filter(j=>j.status==='done'&&j.outputs?.score?.total_score!=null).sort((a,b)=>b.outputs.score.total_score-a.outputs.score.total_score);
    $('#rankBox').innerHTML=scored.length>=2?`<div class="rankbar"><b>🏆 赛马评分榜 Top 3：</b>${scored.slice(0,3).map((j,i)=>`#${i+1} ${j.style_name}×${j.accent_name} (<b>${j.outputs.score.total_score}</b>分)`).join('　|　')}</div>`:'';
    if(!jobs.length){$('#jobList').innerHTML='<div style="color:#667085;padding:12px 0">暂无任务，选好素材后点击「开始生成」。</div>';return;}
    $('#jobList').innerHTML=jobs.map(j=>{
      const hasV=!!j.outputs?.video?.path, hasC=!!j.outputs?.cover?.path, sc=j.outputs?.score;
      const thumb=hasC?`<img src="/api/media/${j.id}/cover" alt="">`:(hasV?`<video src="/api/media/${j.id}/video" muted></video>`:`<span>${stLabel[j.status]||j.status}</span>`);
      const acts=[];
      if(hasV){acts.push(`<a href="/api/media/${j.id}/video" target="_blank">▶ 播放成片</a>`);acts.push(`<a href="/api/media/${j.id}/video" download="${j.id}.mp4">下载 MP4</a>`);}
      if(hasC){acts.push(`<a href="/api/media/${j.id}/cover" target="_blank">查看 3:4 封面</a>`);}
      if(sc&&sc.total_score!=null){acts.push(`<a class="score" href="/api/media/${j.id}/score" target="_blank">评分 ${sc.total_score} (${sc.grade||''})</a>`);}
      if(j.outputs?.jianying?.path){acts.push(`<a href="/api/media/${j.id}/jianying" target="_blank">剪映 plan.json</a>`);}
      const err=j.error?`<div style="color:#b42318;font-size:11.5px;margin-top:4px;word-break:break-all">${j.error.slice(0,220)}</div>`:'';
      return `<div class="job"><div class="jthumb">${thumb}</div><div><div class="jtitle">${j.title}<span class="tag">${j.style_name} × ${j.accent_name}</span><span class="st ${j.status}">${stLabel[j.status]||j.status}</span>${j.batch_total>1?`<span style="font-size:11px;color:#667085">赛马 ${j.batch_index}/${j.batch_total}</span>`:''}</div><div style="font-size:11.5px;color:#667085">角标：${j.brand_tag} · 转场 ${j.transition_frames} 帧 · 任务 #${j.id}</div>${err}<div class="acts">${acts.join('')}</div></div></div>`;
    }).join('');
  }catch(e){}
}

(async()=>{
  const r=await fetch('/api/meta');META=await r.json();
  $('#envPill').textContent=META.ffmpeg_ready?'FFmpeg & Remotion 就绪':'待检查 FFmpeg';
  renderMeta();refreshJobs();setInterval(refreshJobs,2500);
})();
</script>
</body>
</html>"""


def make_handler(state: StudioState):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            return

        def _send_json(self, obj: Any, status: int = 200) -> None:
            raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _send_file(self, path: Path, ctype: str, cache: str = "no-store") -> None:
            raw = path.read_bytes()
            total = len(raw)
            rh = self.headers.get("Range")
            status = 200
            start = 0
            end = total - 1
            if rh and ctype.startswith("video/"):
                m = re.fullmatch(r"bytes=(\d*)-(\d*)", rh.strip())
                if m:
                    a, b = m.groups()
                    start = int(a) if a else max(0, total - int(b or 0))
                    end = int(b) if a and b else total - 1
                    if 0 <= start <= end < total:
                        status = 206
            n = end - start + 1
            self.send_response(status)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", cache)
            self.send_header("Content-Length", str(n))
            if ctype.startswith("video/"):
                self.send_header("Accept-Ranges", "bytes")
            if status == 206:
                self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
            self.end_headers()
            self.wfile.write(raw[start : end + 1])

        def do_GET(self) -> None:
            u = urlparse(self.path)
            if u.path in ("/", "/index.html"):
                b = HTML_PAGE.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(b)))
                self.end_headers()
                self.wfile.write(b)
                return
            if u.path == "/api/meta":
                return self._send_json({
                    "styles": STYLES,
                    "accents": ACCENTS,
                    "ffmpeg_ready": bool(state.ffmpeg_dir or shutil.which("ffmpeg")),
                    "remotion_ready": (STUDIO_DIR / "node_modules" / "remotion").is_dir(),
                    "previews_ready": PREVIEW_DIR.is_dir(),
                })
            if u.path == "/api/jobs":
                return self._send_json(state.list_jobs())
            if u.path.startswith("/previews/"):
                name = u.path.rsplit("/", 1)[-1]
                if not re.fullmatch(r"[a-z0-9_]+\.jpg", name):
                    return self.send_error(404)
                p = PREVIEW_DIR / name
                if not p.is_file():
                    return self.send_error(404)
                return self._send_file(p, "image/jpeg", cache="public, max-age=86400")
            if u.path.startswith("/api/media/"):
                parts = u.path.strip("/").split("/")
                if len(parts) != 4:
                    return self.send_error(404)
                jid, kind = parts[2], parts[3]
                try:
                    job = state.get_job(jid)
                except KeyError:
                    return self.send_error(404)
                meta = (job.get("outputs") or {}).get(kind)
                if not isinstance(meta, dict) or not meta.get("path"):
                    return self.send_error(404)
                p = Path(meta["path"])
                if not p.is_file():
                    return self.send_error(404)
                ctype = {"video": "video/mp4", "cover": "image/png", "score": "application/json; charset=utf-8", "jianying": "application/json; charset=utf-8"}.get(kind, "application/octet-stream")
                return self._send_file(p, ctype)
            self.send_error(404)

        def do_POST(self) -> None:
            u = urlparse(self.path)
            if u.path == "/api/upload":
                try:
                    ctype = self.headers.get("Content-Type", "")
                    length = int(self.headers.get("Content-Length", "0"))
                    if length <= 0 or length > 2 * 1024 * 1024 * 1024:
                        return self._send_json({"error": "文件大小无效"}, 400)
                    raw_body = self.rfile.read(length)
                    msg = BytesParser(policy=email_default_policy).parsebytes(
                        f"Content-Type: {ctype}\r\nMIME-Version: 1.0\r\n\r\n".encode("utf-8") + raw_body
                    )
                    file_part = None
                    for part in msg.iter_parts():
                        if part.get_param("name", header="content-disposition") == "file":
                            file_part = part
                            break
                    if file_part is None:
                        return self._send_json({"error": "未找到上传文件字段"}, 400)
                    orig = Path(file_part.get_filename() or "upload.mp4").name
                    ext = Path(orig).suffix.lower()
                    if ext not in (".mp4", ".mov", ".mkv", ".webm", ".m4v"):
                        return self._send_json({"error": "仅支持常见视频格式（mp4/mov/mkv/webm）"}, 400)
                    payload_bytes = file_part.get_payload(decode=True) or b""
                    dst = UPLOADS_DIR / f"{uuid.uuid4().hex[:8]}_{_safe_name(Path(orig).stem)}{ext}"
                    dst.write_bytes(payload_bytes)
                    return self._send_json({"path": str(dst), "name": orig, "bytes": len(payload_bytes)})
                except Exception as e:
                    return self._send_json({"error": str(e)}, 400)
            if u.path == "/api/jobs":
                try:
                    length = int(self.headers.get("Content-Length", "0"))
                    payload = json.loads(self.rfile.read(length).decode("utf-8"))
                    jobs = state.create_batch(payload)
                    return self._send_json({"jobs": jobs}, 202)
                except Exception as e:
                    return self._send_json({"error": str(e)}, 400)
            self.send_error(404)

    return Handler


def main() -> int:
    ap = argparse.ArgumentParser(description="Standalone Web Studio for ai-video-factory")
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--port", type=int, default=8788)
    ap.add_argument("--ffmpeg-dir", default="")
    ap.add_argument("--python", default=sys.executable)
    args = ap.parse_args()

    ff_dir = _detect_ffmpeg_dir(args.ffmpeg_dir)
    state = StudioState(ff_dir, args.python)
    srv = ThreadingHTTPServer((args.host, args.port), make_handler(state))
    print(f"AI Video Factory Studio listening on http://{args.host}:{args.port} (ffmpeg_dir={ff_dir or 'PATH'})", flush=True)
    srv.serve_forever()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
