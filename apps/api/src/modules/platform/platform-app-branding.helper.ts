/**
 * @file apps/api/src/modules/platform/platform-app-branding.helper.ts
 * @description Pure CSS color validation, contrast derivation, and URL sanitization helpers for dynamic app branding.
 * @module @devlab/portal-api/platform
 */

const HEX_6_REGEX = /^#([0-9a-f]{6})$/i;
const HEX_3_REGEX = /^#([0-9a-f]{3})$/i;
const NAMED_COLOR_HEX: Readonly<Record<string, string>> = { teal: "#008080" };
const OKLCH_COLOR_REGEX = /^oklch\(\s*([0-9.]+%?)\s+[0-9.]+\s+[0-9.]+(?:\s*\/\s*[0-9.%]+)?\s*\)$/i;
const RGB_OR_HSL_REGEX =
  /^(?:rgba?|hsla?)\(\s*[0-9.%\s,/+-]+(?:deg|rad|grad|turn)?[0-9.%\s,/+-]*\)$/i;

const DARK_FOREGROUND = "oklch(0.145 0 0)";
const LIGHT_FOREGROUND = "oklch(0.985 0 0)";

function expandHex3(hex3: string): string {
  const [, d] = hex3.match(HEX_3_REGEX) ?? [];
  if (!d) return hex3;
  return `#${d[0]}${d[0]}${d[1]}${d[1]}${d[2]}${d[2]}`;
}

function hexLuminance(hex6: string): number {
  const clean = hex6.slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Validates a user-supplied CSS color code (`#hex`, `oklch(...)`, `rgb(...)`, `hsl(...)`)
 * and derives a contrasting foreground token. Returns `null` if empty or invalid.
 */
export function resolveBrandColorTokens(rawColor?: string | null): {
  primaryColor: string;
  primaryForeground: string;
} | null {
  const trimmed = rawColor?.trim();
  if (!trimmed) return null;

  if (HEX_6_REGEX.test(trimmed)) {
    const lum = hexLuminance(trimmed);
    return {
      primaryColor: trimmed,
      primaryForeground: lum > 0.55 ? DARK_FOREGROUND : LIGHT_FOREGROUND,
    };
  }

  if (HEX_3_REGEX.test(trimmed)) {
    const lum = hexLuminance(expandHex3(trimmed));
    return {
      primaryColor: trimmed,
      primaryForeground: lum > 0.55 ? DARK_FOREGROUND : LIGHT_FOREGROUND,
    };
  }

  const namedColorHex = NAMED_COLOR_HEX[trimmed.toLowerCase()];
  if (namedColorHex) {
    const lum = hexLuminance(namedColorHex);
    return {
      primaryColor: trimmed,
      primaryForeground: lum > 0.55 ? DARK_FOREGROUND : LIGHT_FOREGROUND,
    };
  }

  const oklchMatch = trimmed.match(OKLCH_COLOR_REGEX);
  if (oklchMatch?.[1]) {
    const rawLightness = oklchMatch[1];
    const lightness = rawLightness.endsWith("%")
      ? Number(rawLightness.slice(0, -1)) / 100
      : Number(rawLightness);
    return {
      primaryColor: trimmed,
      primaryForeground: lightness >= 0.7 ? DARK_FOREGROUND : LIGHT_FOREGROUND,
    };
  }

  if (RGB_OR_HSL_REGEX.test(trimmed)) {
    return {
      primaryColor: trimmed,
      primaryForeground: LIGHT_FOREGROUND,
    };
  }

  return null;
}

/** Sanitizes an application icon URL, permitting only HTTPS URLs or root-relative paths. */
export function sanitizeIconUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}
