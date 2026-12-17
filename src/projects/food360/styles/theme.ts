// Tokens visuales oficiales extraídos de Food360 (packages/theme + apps/client + logos SVG)
export const FOOD360_COLORS = {
  light: {
    bg: "#FAFAFA",
    bgWarm: "#F3EFEA",
    surface: "#FFFFFF",
    muted: "#F5F5F5",
    border: "#E5E5E5",
    textPrimary: "#171717",
    textBody: "#404040",
    textMuted: "#737373",
    accent: "#C2410C",
    accentHover: "#9A3412",
    accentSoft: "rgba(194, 65, 12, 0.12)",
    accentBorder: "rgba(194, 65, 12, 0.28)",
    success: "#15803D",
    successSoft: "rgba(21, 128, 61, 0.12)",
    warning: "#B45309",
    shadowCard: "0 32px 80px -24px rgba(17, 17, 17, 0.16)",
    shadowPhone: "0 36px 90px -20px rgba(17, 17, 17, 0.22)",
  },
  dark: {
    bg: "#0A0A0A",
    bgElevated: "#111111",
    surface: "#141414",
    muted: "#1A1A1A",
    border: "#262626",
    textPrimary: "#FAFAFA",
    textBody: "#E5E5E5",
    textMuted: "#A3A3A3",
    accent: "#EA580C",
    accentHover: "#F97316",
    accentSoft: "rgba(234, 88, 12, 0.16)",
    accentBorder: "rgba(234, 88, 12, 0.36)",
    brandAmber: "#FF8A00",
    success: "#22C55E",
    successSoft: "rgba(34, 197, 94, 0.14)",
    warning: "#D97706",
    shadowCard: "0 40px 100px -20px rgba(0, 0, 0, 0.72)",
  },
} as const;

export const SAFE_AREA = {
  x: 96,
  y: 72,
} as const;

export const FONT_FAMILY = {
  sans: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  serif: '"Playfair Display", Georgia, serif',
} as const;
