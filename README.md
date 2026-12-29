# AI Video Factory

> **\$0 订阅、纯本地开源的 AI 短视频生产工厂** — 用 **Agent + Remotion 4 + Edge-TTS 神经配音 + 实拍底片/商品图 + 真配乐闪避混音**，一条龙自动产出 **1080×1920 电影杂志风竖屏成片 + 3:4 高点击封面图 + 标准 `.srt` 字幕**。

![AI Video Factory Preview](docs/preview-grid.jpg)

## 为什么做这个项目？

很多 AI 视频工作流要么按月收订阅费（\$25+/月）+ 生成抽卡烧积分，要么做出来全是千篇一律的「暗黑 PPT 卡片」。

**AI Video Factory** 的核心思路是**「反 PPT 电影杂志感 + 工程化批量复用」**：
- **明暗视觉反差**：实拍视频底片 + 暖白杂志网格纸（`#F4EFE6`）+ 全屏高饱和商业产品摄影 + 毛玻璃收尾，打破 AI 模板感
- **真转场 & 手持微抖**：集成 `@remotion/transitions`（`wipe` / `slide`）、`@remotion/noise`（柏林噪声有机运镜）、`lucide-react` 矢量图标
- **真录音棚配乐 + 神经配音**：`edge-tts` 自然中文配音（`zh-CN-YunxiNeural`）+ 真无版权电子配乐**按人声包络自动侧链闪避** + 快门/低频冲击/划屏微音效
- **逐词高亮卡点字幕**：自动同步人声节奏弹出变色，并导出标准 `.srt`（可无缝拖进剪映 / DaVinci / Kdenlive 精修）
- **一键出 3:4 封面**：同步渲染 `1242×1660`（小红书 / 抖音黄金比例）封面图，直接可发
- **既能写代码改，也能当 Agent Skill 指挥**：自带 `SKILL.md`，适配 Antigravity / Claude Code / Codex

---

## 环境要求

- **Node.js** 18+（推荐 20/22）
- **Python 3.9+**，一键安装：`pip install -r requirements.txt`（含 `edge-tts >= 7.4.2`、`scenedetect`、`opencv-python`、`librosa`、`auto-editor`）
- **FFmpeg**（`brew install ffmpeg`）
- **Google Chrome**（或由 Remotion 自动下载无头浏览器）

---

## 3 步快速跑通

```bash
# 1. 克隆仓库并安装 Remotion 依赖
git clone https://github.com/guoshivi/ai-video-factory.git
cd ai-video-factory
cd remotion-studio && npm install && cd ..

# 2. 一键拉取演示用免版税素材 + 生成神经配音/闪避配乐 + 渲染最新电影杂志风成片 & 3:4 封面
./render_cinema.sh

# 3. （可选）打开 Remotion 可视化时间线，像剪辑软件一样逐帧拖动预览
cd remotion-studio && npm run studio
```

渲染完成后，成片与封面位于 `06_exports/`：
- `06_exports/editorial_cinema_9x16.mp4` — 1080×1920 30fps 成片
- `06_exports/cover_3x4.png` — 1242×1660 3:4 高点击封面
- `01_script/editorial_cinema.srt` — 标准字幕轴

---

## v1.0 新增：智能选镜 / 音乐踩点 / 去静音预处理管线

在 `remotion-studio/scripts/` 下已内置 3 个实用预处理脚本 + 1 套动画设计规范库，让实拍素材入库到成片渲染更省人工：

| 工具 / 资产 | 依赖 / 来源 | 用法与作用 |
| --- | --- | --- |
| **`smart_shot_picker.py`** | [`Breakthrough/PySceneDetect`](https://github.com/Breakthrough/PySceneDetect) + OpenCV | `python3 scripts/smart_shot_picker.py --input <素材目录> --top 8 --out-dir <输出>`：自动拆镜头、避开转场糊帧，按清晰度/曝光/动态打分挑出最佳镜头 + 生成编号拼图 |
| **`beat_detect.py`** | [`librosa/librosa`](https://github.com/librosa/librosa) | `python3 scripts/beat_detect.py --audio <bgm.mp3> --fps 30 --out beats.json`：提取真实 BPM、鼓点帧号与强重拍位置，方便 Remotion 精准踩点 |
| **`trim_silence.py`** | [`WyattBlue/auto-editor`](https://github.com/WyattBlue/auto-editor) | `python3 scripts/trim_silence.py --input raw.mp4 --output clean.mp4`：真人口播视频自动剪掉静音和冗长气口，再无缝接 Whisper + 动效层 |
| **`references/motion-design/`** | [`LottieFiles/motion-design-skill`](https://github.com/LottieFiles/motion-design-skill)（MIT） | 19 份动画节奏、曲线缓动、编排与迪士尼原则指南，供 AI Agent 开发新模板时直接遵循 |

---

## 仓库内置的 9 代演进版本（全部保留，按需直出）

| 版本 | Composition / 脚本 | 视觉与技术特点 |
| --- | --- | --- |
| **v0.9 Agent UI 动效组件库（最新）** | `npm run render:agentflow` (`AgentFlowReel` + `src/agent-ui/AgentUiKit.tsx`) | **吸收 [`flohoeller/affectui`](https://github.com/flohoeller/affectui)（MIT）设计模式，用 Remotion 4 `useCurrentFrame()` 逐帧原生重构（React 18 零冲突）**：滚轮里程表数字 `OdometerTicker`（价格/克重/评分通用）、AI 工具调用状态卡 `AgentToolCallCard`（运行中→完成计时器+可展开 JSON）、多步执行瀑布流 `TraceWaterfall`、微光网格背景 `SpotlightGridBg` 与 `ShimmerBar`；支持 `midnight_dev` / `clean_light` 双主题与 `inputProps` 自定义，专攻 **AI / 自动化 / 电商工具科普赛道** |
| **v0.8.1 积木式全能融合随机引擎（2,048+ 结构组合全 S 级）** | `./render_fusion.sh --random` / `--matrix` (`scripts/fusion_director.py`) | **彻底告别“只换颜色”**：每一幕内置 **4 套完全不同结构与动效引擎的积木（共 20 个模块）**——开场（极速描边 / 闪电分屏 / 拍立得快闪 / 克制暖棕画册）、验货（手绘粉笔圈 / 2.0×光学放大镜 / 激光扫绒 / 毛玻璃参数条）、参数（暖白进度条 / 蓝图动态圆环仪表盘 / 高定 500g Bento / 经典拍立得版型报告）、四色+尺码（3D 旋转画廊 / 3D 扇形展墙+身高标尺 / 错层 3D 立柱 / 2×2 高清四色画册）、收尾（玻璃+手绘箭头 / 买家好评气泡流 / 上下分屏海报 / 居中毛玻璃砖红转化卡）× **2 套叙事顺序** × **5 套兼容美学配色** × 智能去重随机导演 |
| **v0.7 全能融合旗舰版 + 自动打分系统** | `./render_fusion.sh` (`FusionMasterReel` + `scripts/score_video.py`) | 博采众长 5 幕融合架构 + **6 维度 100 分制自动打分引擎**（Hook / 明暗反差 / 转化参数 / 动效工艺 / 音画字幕 / 安全区） |
| **v0.6 多片种动效引擎** | `./render_archetypes.sh` (`FastCutAd` / `NativeUGCReel` / `Showcase3DReel`) | 3 套独立骨架单品流（22s 零卡片快切投流 / 40s 小红书手绘种草 / 31s 真 3D 空间展馆）+ `gifenc` 动图预览 + 内嵌官方 `remotion-dev/skills` 规范 |
| **v0.5 多风格真随机引擎** | `./render_product.sh --randomize` (`scripts/randomize_style.py`, `batch_render_8.py`) | 4 套主题（暖白杂志 / 电光黄潮牌 / 极简画廊 / 暗夜胶片）× 每场 3 套构图 × 4 种字幕风格 × 4 套转场（3D `flip` / `clockWipe` / `wipe` / `slide`）× 3 种封面构图 × 单次打包批量 8 连发 |
| **v0.4 通用商品 JSON 带货引擎** | `ProductAdReel` + `ProductCover3x4` (`./render_product.sh`) | **零改 React 代码**：编辑 `src/product_config.json` 即可换品、换色板、换配音并输出 3:4 带货封面 |
| **v0.3 电影杂志风** | `EditorialCinemaReel` + `Cover3x4` (`./render_cinema.sh`) | 实拍视频 B-roll + 暖白杂志纸反差 + 1 商品 3 种广告质感快切 + 真电子配乐闪避 + 逐词卡点字幕 + 自动出 3:4 封面 |
| **v0.2 电商×AI 双飞轮版** | `CombineReel` (`npm run audio:reel && npm run render:reel`) | 6 场暗黑科技风动效（1→10 钩子、预算条、双飞轮、1 变 3 手机赛马卡、效率记分卡、CTA） |
| **v0.1 架构展示 & 极速烟测** | `ShowcaseVideo` (`./render_showcase.sh`) & `scripts/render_demo.py` | 4 层架构动效演示；以及纯 Python + Pillow + FFmpeg 5 秒极速出片烟测 |

---

## 作为 Agent Skill 使用

本仓库根目录自带 [`SKILL.md`](SKILL.md)，支持 **Antigravity / Claude Code / Codex / Cursor** 直接加载：

```bash
# 方式一：通过 skills CLI 一行安装
npx skills add guoshivi/ai-video-factory

# 方式二：本机软链到通用 skills 目录
ln -s "$(pwd)" ~/.agents/skills/ai-video-factory
```

之后直接对你的 Agent 说：
> 用 `ai-video-factory` 按电影杂志风模板，拿我这份单品卖点和图片做一条 45 秒竖屏短视频，顺便生成 3:4 封面图并抽帧验收。

---

## 目录结构

```text
ai-video-factory/
├── SKILL.md                    # Agent Skill 规范与 5 步出片验收 SOP
├── README.md
├── render_cinema.sh            # 一键渲染电影杂志风成片 + 3:4 封面
├── render_showcase.sh          # 一键渲染 v0.1 架构展示版
├── docs/preview-grid.jpg       # 视觉预览拼图
├── 00_brief/                   # Gate 0：创作简报模板
├── 01_script/                  # Gate 1：脚本配置与导出 .srt 字幕
├── 02_masters/                 # Gate 2：主体/产品/场景母版素材
├── 06_exports/publish_copy.md  # 多平台（抖音/小红书/B站）发布文案模板
├── scripts/
│   ├── fetch_demo_assets.sh    # 一键拉取 Mixkit / Unsplash 免版税演示素材
│   └── render_demo.py          # 轻量 Python + Pillow + FFmpeg 极速烟测
└── remotion-studio/            # Remotion 4 + TypeScript 动效工程
    ├── scripts/                # 配音、侧链闪避混音、音效合成与时间轴生成
    └── src/                    # 全部 3 代版本场景组件 + CoverStill 封面组件
```

---

## Roadmap

- [x] **全 JSON 驱动配置（v0.4 已上线）**：不改 React 代码，只改 `remotion-studio/src/product_config.json` + `./render_product.sh` 即可换品、换配色、换语音并输出 3:4 封面
- [ ] **批量赛马模式（`--batch`）**：1 份商品卖点一次批量输出 3–10 条不同钩子/视觉风格的独立投流成片
- [ ] **Whisper 真人口播接入**：实拍口播自动去静音/口癖 + 精准字级时间戳对齐 + 动效信息卡叠层
- [ ] **剪映草稿导出**：渲染无字幕底片 + 自动生成可编辑的剪映专业版多轨草稿
- [ ] **出海多语言一键裂变**：同一工程自动切换英/日/西语神经配音与字幕

## 与 `autovvvideo` 联动（可选）

本仓库可完全独立运行，也可作为 [guoshivi/autovvvideo](https://github.com/guoshivi/autovvvideo) 的可选高级包装与质检后端：

- **`SentenceReel` + `SentenceCover3x4`**：通用 N 句 prop 驱动组件，支持 **20 套视觉风格 × 20 套商业配色（400 种组合）**（`FUSION_ACCENTS` 亦同步扩充至 20 套），通过 `--props` 注入不覆盖仓库示例配置。
- **`scripts/bridge_from_autovvvideo.py`**：跨平台桥接脚本，既可被 `autovvvideo` 的「工坊」勾选面板自动调用，也可独立运行（支持 `--remotion` / `--cover-3x4` / `--ducking` / `--score` 四个独立开关）：

```bash
# 例：单独给任意已有成片生成 3:4 封面 + 6 维度自动打分
python scripts/bridge_from_autovvvideo.py --video input.mp4 --cover-3x4 --score

# 例：对接运行中的 autovvvideo 本地服务
python scripts/bridge_from_autovvvideo.py --api http://127.0.0.1:8765 --job-id <jid> --product-id <pid> --remotion --cover-3x4 --ducking --score
```

## License

[MIT](LICENSE)
