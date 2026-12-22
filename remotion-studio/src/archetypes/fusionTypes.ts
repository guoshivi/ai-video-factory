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
