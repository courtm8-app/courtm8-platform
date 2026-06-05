import type { CSSProperties } from "react";

export type SchoolTheme = {
  primaryColor?: string;
  schoolFullName?: string;
  shortName?: string;
};

export type ResolvedSchoolBrand = {
  primaryColor: string;
  schoolFullName: string;
  shortName?: string;
  foreground: "#ffffff" | "#171717";
};

const DEFAULT_PRIMARY = "#000000";

function parseHexColor(hex: string): { r: number; g: number; b: number } | null {
  const normalized = hex.trim().replace(/^#/, "");
  if (normalized.length === 3) {
    const r = parseInt(normalized[0] + normalized[0], 16);
    const g = parseInt(normalized[1] + normalized[1], 16);
    const b = parseInt(normalized[2] + normalized[2], 16);
    return { r, g, b };
  }
  if (normalized.length === 6) {
    const r = parseInt(normalized.slice(0, 2), 16);
    const g = parseInt(normalized.slice(2, 4), 16);
    const b = parseInt(normalized.slice(4, 6), 16);
    if ([r, g, b].some((n) => Number.isNaN(n))) return null;
    return { r, g, b };
  }
  return null;
}

/** Relative luminance — light backgrounds get dark text. */
export function brandForeground(
  primaryColor: string
): ResolvedSchoolBrand["foreground"] {
  const rgb = parseHexColor(primaryColor);
  if (!rgb) return "#ffffff";

  const { r, g, b } = rgb;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.55 ? "#171717" : "#ffffff";
}

export function parseSchoolTheme(
  theme: unknown,
  schoolName: string
): SchoolTheme {
  if (!theme || typeof theme !== "object") {
    return { schoolFullName: schoolName };
  }
  const t = theme as SchoolTheme;
  return {
    primaryColor:
      typeof t.primaryColor === "string" ? t.primaryColor : undefined,
    schoolFullName:
      typeof t.schoolFullName === "string" ? t.schoolFullName : schoolName,
    shortName: typeof t.shortName === "string" ? t.shortName : undefined,
  };
}

export function resolveSchoolBrand(
  theme: unknown,
  schoolName: string
): ResolvedSchoolBrand {
  const parsed = parseSchoolTheme(theme, schoolName);
  const primaryColor = parsed.primaryColor ?? DEFAULT_PRIMARY;
  return {
    primaryColor,
    schoolFullName: parsed.schoolFullName ?? schoolName,
    shortName: parsed.shortName,
    foreground: brandForeground(primaryColor),
  };
}

export function getPrimaryColor(theme: unknown): string {
  return resolveSchoolBrand(theme, "").primaryColor;
}

export function schoolBrandStyle(brand: ResolvedSchoolBrand): CSSProperties {
  return {
    "--brand": brand.primaryColor,
    "--brand-foreground": brand.foreground,
  } as CSSProperties;
}
