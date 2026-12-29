/**
 * Modular Act variants & visual theme tokens for v0.8.1 FusionMasterReel.
 * 4 structurally distinct modules per Act (20 modules total) x 2 narrative arcs
 * x 5 cohesive accents x 3 transition packs = 2,048+ compatible S-Grade combinations.
 */

export type HookModule =
  | "kinetic_slam"
  | "split_compare"
  | "magazine_flash"
  | "editorial_banner";

export type ProofModule =
  | "chalk_circle"
  | "loupe_magnifier"
  | "radar_scan"
  | "glass_spec_rows";

export type SpecModule =
  | "warm_lab_bars"
  | "blueprint_tech"
  | "editorial_bento"
  | "polaroid_paper";

export type Color3DModule =
  | "carousel_3d"
  | "fan_wall_3d"
  | "runway_strips_3d"
  | "lookbook_2x2";

export type CtaModule =
  | "glass_arrow_cta"
  | "floating_review_cards"
  | "countdown_poster_cta"
  | "glass_outro_card";

export type NarrativeArc = "classic" | "spec_first";

export interface FusionAccent {
  name: string;
  primary: string;      // bright highlight on dark
  paperBg: string;      // bright editorial contrast background
  paperAccent: string;  // secondary accent on light paper
  paperInk: string;     // dark ink on light paper
  metalHex: string;     // 3D frame metallic tint
  studioBg: string;     // 3D studio / dark scene backdrop
}

export interface FusionDirectorRecipe {
  presetId: string;
  presetName: string;
  seed: number;
  arc: NarrativeArc;
  hookModule: HookModule;
  proofModule: ProofModule;
  specModule: SpecModule;
  color3dModule: Color3DModule;
  ctaModule: CtaModule;
  accentKey: string;
  accent: FusionAccent;
  transitionPack: "editorial_wipe" | "dynamic_flip" | "clock_cinema";
}

export const FUSION_ACCENTS: Record<string, FusionAccent> = {
  champagne_gold: {
    name: "香槟暖金",
    primary: "#FFE033",
    paperBg: "#F4EFE6",
    paperAccent: "#9C5B32",
    paperInk: "#1C1917",
    metalHex: "#D2B07E",
    studioBg: "#0E0C0A",
  },
  warm_terracotta: {
    name: "暖棕杂志",
    primary: "#E8C39E",
    paperBg: "#F4EFE6",
    paperAccent: "#C85A32",
    paperInk: "#1A1816",
    metalHex: "#D4A882",
    studioBg: "#120E0C",
  },
  nordic_cobalt: {
    name: "硬核蓝图",
    primary: "#38BDF8",
    paperBg: "#EEF3F8",
    paperAccent: "#1D4ED8",
    paperInk: "#0F172A",
    metalHex: "#93C5FD",
    studioBg: "#080E1A",
  },
  crimson_vogue: {
    name: "高定绯红",
    primary: "#FF5A36",
    paperBg: "#FAF6F1",
    paperAccent: "#B91C1C",
    paperInk: "#181414",
    metalHex: "#E2B59A",
    studioBg: "#120B0B",
  },
  mint_studio: {
    name: "松弛薄荷",
    primary: "#34D399",
    paperBg: "#F2F7F4",
    paperAccent: "#047857",
    paperInk: "#111C18",
    metalHex: "#A7D7C5",
    studioBg: "#09120F",
  },
  obsidian_gold: {
    name: "黑金奢品",
    primary: "#D4AF37",
    paperBg: "#F7F3EA",
    paperAccent: "#8B6914",
    paperInk: "#14110B",
    metalHex: "#E5C158",
    studioBg: "#080808",
  },
  cream_latte: {
    name: "奶油拿铁",
    primary: "#F3D9B1",
    paperBg: "#F9F4EC",
    paperAccent: "#8C6239",
    paperInk: "#2B2118",
    metalHex: "#D6BFA2",
    studioBg: "#1B1510",
  },
  matcha_zen: {
    name: "抹茶禅意",
    primary: "#A3C962",
    paperBg: "#F3F5EC",
    paperAccent: "#4A6728",
    paperInk: "#1A2114",
    metalHex: "#B5C99A",
    studioBg: "#10160B",
  },
  sakura_blush: {
    name: "樱雾粉灰",
    primary: "#F9A8D4",
    paperBg: "#FCF4F7",
    paperAccent: "#BE185D",
    paperInk: "#2A1520",
    metalHex: "#E8B4C8",
    studioBg: "#1A0E14",
  },
  electric_yellow: {
    name: "电光黄潮牌",
    primary: "#FACC15",
    paperBg: "#FFFBE6",
    paperAccent: "#18181B",
    paperInk: "#09090B",
    metalHex: "#FDE047",
    studioBg: "#09090B",
  },
  sunset_coral: {
    name: "落日珊瑚",
    primary: "#FB923C",
    paperBg: "#FFF5EE",
    paperAccent: "#EA580C",
    paperInk: "#23140B",
    metalHex: "#FDBA74",
    studioBg: "#170D08",
  },
  deep_burgundy: {
    name: "勃艮第酒红",
    primary: "#FDA4AF",
    paperBg: "#FAF2F3",
    paperAccent: "#7F1D1D",
    paperInk: "#1F0D10",
    metalHex: "#C99A9E",
    studioBg: "#18080A",
  },
  lavender_mist: {
    name: "雾感薰衣草",
    primary: "#C4B5FD",
    paperBg: "#F6F3FF",
    paperAccent: "#6D28D9",
    paperInk: "#1E1633",
    metalHex: "#B8A9E8",
    studioBg: "#110D1F",
  },
  arctic_ice: {
    name: "冰川冷灰",
    primary: "#7DD3FC",
    paperBg: "#F1F5F9",
    paperAccent: "#0369A1",
    paperInk: "#0F172A",
    metalHex: "#CBD5E1",
    studioBg: "#0B111A",
  },
  forest_pine: {
    name: "森系松绿",
    primary: "#6EE7B7",
    paperBg: "#EFF5F2",
    paperAccent: "#14532D",
    paperInk: "#0D1F15",
    metalHex: "#8FB39E",
    studioBg: "#08140E",
  },
  cyber_neon: {
    name: "赛博霓虹",
    primary: "#22D3EE",
    paperBg: "#ECFEFF",
    paperAccent: "#C026D3",
    paperInk: "#0B0F1A",
    metalHex: "#67E8F9",
    studioBg: "#050712",
  },
  amber_honey: {
    name: "琥珀蜂蜜",
    primary: "#FBBF24",
    paperBg: "#FFFBEB",
    paperAccent: "#B45309",
    paperInk: "#211607",
    metalHex: "#E8B968",
    studioBg: "#161005",
  },
  indigo_denim: {
    name: "复古丹宁",
    primary: "#93C5FD",
    paperBg: "#F2F5FA",
    paperAccent: "#1E3A8A",
    paperInk: "#111827",
    metalHex: "#94A3B8",
    studioBg: "#0B1224",
  },
  mocha_velvet: {
    name: "摩卡丝绒",
    primary: "#E5C1A1",
    paperBg: "#F5F0EB",
    paperAccent: "#5C4033",
    paperInk: "#1F1612",
    metalHex: "#BFA08A",
    studioBg: "#140E0B",
  },
  promo_scarlet: {
    name: "大促赤焰",
    primary: "#FFE400",
    paperBg: "#FFF1F0",
    paperAccent: "#DC2626",
    paperInk: "#1F0808",
    metalHex: "#FCA5A5",
    studioBg: "#1F0606",
  },
};

export const DEFAULT_FUSION_RECIPE: FusionDirectorRecipe = {
  presetId: "01_flagship_editorial",
  presetName: "旗舰暖金融合版",
  seed: 202607,
  arc: "classic",
  hookModule: "kinetic_slam",
  proofModule: "chalk_circle",
  specModule: "warm_lab_bars",
  color3dModule: "carousel_3d",
  ctaModule: "glass_arrow_cta",
  accentKey: "champagne_gold",
  accent: FUSION_ACCENTS.champagne_gold,
  transitionPack: "editorial_wipe",
};
