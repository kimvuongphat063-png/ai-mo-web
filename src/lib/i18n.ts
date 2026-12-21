export type Locale = "vi" | "en";

export const LOCALE_COOKIE = "aimo-lang";
export const LOCALE_STORAGE_KEY = "aimo-lang";

export function normalizeLocale(value?: string | null): Locale {
  return value === "en" ? "en" : "vi";
}

export const GAME_EN_MAP: Record<
  string,
  {
    title: string;
    blurb: string;
    eyebrow: string;
    rightMeta: string;
  }
> = {
  "co-ca-ngua": {
    title: "Ludo 3D — Horse Race Board",
    blurb:
      "Classic 3D Ludo board game: roll the dice, knock opponents off, and race all horses home.",
    eyebrow: "BOARD · RACE HOME",
    rightMeta: "2–4 players",
  },
  "vong-quay-may-man": {
    title: "Lucky Spin Wheel — Raffle & Classroom Picker",
    blurb:
      "Smooth customizable prize wheel for classrooms, livestreams, team events, and giveaways with Live Presentation mode and winner history.",
    eyebrow: "EVENT · LUCKY WHEEL",
    rightMeta: "Groups & Classrooms",
  },
  "kham-rang-ca-sau": {
    title: "Crocodile Dentist — Turn-Based",
    blurb:
      "Take turns pressing the crocodile's teeth with friends and avoid the surprise snapping tooth!",
    eyebrow: "FAMILY · REFLEX",
    rightMeta: "Turn-based",
  },
  "bau-cua-tom-ca": {
    title: "Bau Cua Tom Ca — Virtual Dice",
    blurb:
      "Traditional Vietnamese dice game: place virtual coins on 6 mascots and shake the bowl.",
    eyebrow: "FOLK GAME · LUCK",
    rightMeta: "Play together",
  },
  "lat-the-tri-nho": {
    title: "Memory Card Flip",
    blurb: "Flip cards to match identical pairs, play with 2 kids, and collect stickers.",
    eyebrow: "MEMORY · MATCHING",
    rightMeta: "1–2 players",
  },
  "schulte-focus": {
    title: "Schulte Focus Wheel — Brain Trainer",
    blurb:
      "60-second challenge to activate peripheral vision and boost reading speed by 300%. Play online!",
    eyebrow: "FOCUS · SPEED",
    rightMeta: "Solo challenge",
  },
  "ban-trung-khung-long": {
    title: "Dino Bubble Shooter — Rescue Forest",
    blurb:
      "12 egg-shooting levels with unique goals: match 3 colors, aim bank shots, and rescue baby dinos.",
    eyebrow: "SHOOTER · COLOR MATCH",
    rightMeta: "12 levels",
  },
  "dao-vang": {
    title: "Gold Miner — Treasure Hunt",
    blurb:
      "Time your claw to grab gold, diamonds, mystery bags, and use TNT before the timer runs out.",
    eyebrow: "ADVENTURE · TREASURE",
    rightMeta: "Stage-based",
  },
  "ke-gia-mao": {
    title: "Star Station Impostor",
    blurb:
      "Blend in with 4–8 bot crewmates, use vents, sabotage systems, and win emergency meetings.",
    eyebrow: "DEDUCTION · SPACE",
    rightMeta: "4–8 players",
  },
};

export const APP_SUITE_EN: Record<string, { label: string; title: string; desc: string }> = {
  commercial: {
    label: "Sales & Retail",
    title: "Sales & Retail (E-Commerce, F&B & B2B)",
    desc: "Net profit calculators, marketplace fee checkers, order tracking, F&B/spa management, and instant Excel/PDF quotes.",
  },
  finance: {
    label: "Finance & Tax",
    title: "Finance, Accounting & Tax Compliance",
    desc: "13-week cashflow forecasting, receivables/payables aging, bank reconciliation, e-invoice lists, and tax prep.",
  },
  production: {
    label: "Production & Inventory",
    title: "Manufacturing, Procurement & Warehouse",
    desc: "Multi-level BOM, shop floor work orders, material planning, batch QC, and FEFO expiry warehouse tracking.",
  },
  marketing: {
    label: "Marketing",
    title: "Marketing & Growth Engine",
    desc: "Multi-channel ROAS tracking, content calendars, enrollment funnels, and OKR goal management.",
  },
  governance: {
    label: "Contracts & Governance",
    title: "Contracts, Operations & Management",
    desc: "Contract tracking, annual budgeting, executive dashboards, rental asset logs, and SOP checklists.",
  },
  education: {
    label: "Education & Learning",
    title: "Education & Math Algorithms",
    desc: "A4 exam generators, step-by-step BigInt math solvers, English practice, and school/center management tools.",
  },
  cognitive: {
    label: "Skills & Speed",
    title: "Skills & Typing Speed",
    desc: "Ergonomic 10-finger touch typing trainer with live WPM speed tests.",
  },
};

export const PRODUCT_KIND_EN: Record<string, string> = {
  course: "COURSE",
  app: "DESKTOP APP",
  webapp: "WEB APP",
  resource: "RESOURCE",
  bundle: "BUNDLE",
  affiliate: "PARTNER",
};

export const PRODUCT_EN_MAP: Record<string, { name: string; tagline: string; badge?: string }> = {
  "social-media-content": {
    name: "18 Social Media Content Skills Pack (Claude Code & Codex)",
    tagline:
      "Complete 18 social content skills for Claude Code & Codex: niche research, viral hooks, scripts, and daily publishing.",
    badge: "FREE SKILL · SIGN IN TO GET",
  },
  "aimo-y-tuong-thoi-trang": {
    name: "Fashion Video Ideas Skill (AI Mo Studio)",
    tagline:
      "Generate storytelling angles, camera shots, and selling video concepts for fashion shops and creators.",
    badge: "FREE SKILL · SIGN IN TO GET",
  },
  "aimo-viet-cau-mo-dau": {
    name: "Hook & Opening Line Writer Skill (AI Mo Studio)",
    tagline:
      "Craft 3-second scroll-stopping hooks tailored to your audience and product for short videos and ads.",
    badge: "FREE SKILL · SIGN IN TO GET",
  },
  "aimo-phan-tich-video": {
    name: "Reference Video Analyzer Skill (AI Mo Studio)",
    tagline:
      "Break down TikTok/Reels reference videos: extract hooks, pacing, transitions, camera angles, and remix templates.",
    badge: "FREE SKILL · SIGN IN TO GET",
  },
  "aimo-ffmpeg-skill": {
    name: "Automated FFmpeg Video Processing Skill (AI Mo Studio)",
    tagline:
      "Auto-cut, resize, add subtitles, merge audio, and batch-render videos with natural language via FFmpeg.",
    badge: "FREE SKILL · SIGN IN TO GET",
  },
};
