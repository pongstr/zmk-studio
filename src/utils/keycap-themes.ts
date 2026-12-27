import { hid_usage_page_and_id_from_usage } from '@/utils/hid-usages'

export type KeycapRole = 'alpha' | 'mod' | 'accent'

export interface KeycapColorPair {
  c: string
  t: string
}

export interface KeycapTheme {
  alpha: KeycapColorPair
  mod: KeycapColorPair
  accent: KeycapColorPair
}

export interface KeyboardSceneTheme {
  plate: string
  case: string
  switchHousing: string
  theme: KeycapTheme
}

export const DEFAULT_KEYCAP_THEME = 'OLIVIA_DARK'

export const KEYCAP_THEMES: Record<string, KeycapTheme> = {
  NORD: {
    alpha: { c: '#4C566A', t: '#ECEFF4' },
    mod: { c: '#3B4252', t: '#88C0D0' },
    accent: { c: '#456488', t: '#ECEFF4' },
  },
  OLIVIA_DARK: {
    alpha: { c: '#363434', t: '#E8C4B8' },
    mod: { c: '#363434', t: '#E8C4B8' },
    accent: { c: '#E8C4B8', t: '#363434' },
  },
  OLIVE: {
    alpha: { c: '#D9D7C4', t: '#66665A' },
    mod: { c: '#66665A', t: '#9DA183' },
    accent: { c: '#9DA183', t: '#66665A' },
  },
  OLIVE_DARK: {
    alpha: { c: '#66665A', t: '#9DA183' },
    mod: { c: '#66665A', t: '#9DA183' },
    accent: { c: '#9DA183', t: '#66665A' },
  },
  OLNY: {
    alpha: { c: '#c20018', t: '#cfa174' },
    mod: { c: '#c20018', t: '#cfa174' },
    accent: { c: '#cfa174', t: '#c20018' },
  },
  GREG: {
    alpha: { c: '#f8c200', t: '#393b3b' },
    mod: { c: '#f7f2ea', t: '#393b3b' },
    accent: { c: '#171718', t: '#f7f2ea' },
  },
  CARBON_BLACK_A: {
    alpha: { c: '#788194', t: '#f3f3f3' },
    mod: { c: '#3b3b3e', t: '#f3f3f3' },
    accent: { c: '#e66b67', t: '#f3f3f3' },
  },
  CARBON_BLACK_B: {
    alpha: { c: '#3b3b3e', t: '#f3f3f3' },
    mod: { c: '#788194', t: '#f3f3f3' },
    accent: { c: '#e66b67', t: '#f3f3f3' },
  },
  SILVER_GREY_A: {
    alpha: { c: '#b2b3b8', t: '#f3f3f3' },
    mod: { c: '#838589', t: '#f3f3f3' },
    accent: { c: '#e8db5d', t: '#3d3125' },
  },
  SILVER_GREY_B: {
    alpha: { c: '#838589', t: '#f3f3f3' },
    mod: { c: '#b2b3b8', t: '#f3f3f3' },
    accent: { c: '#e8db5d', t: '#3d3125' },
  },
  NAVY_BLUE_A: {
    alpha: { c: '#547be8', t: '#f3f3f3' },
    mod: { c: '#49599f', t: '#f3f3f3' },
    accent: { c: '#4dcfe0', t: '#f3f3f3' },
  },
  NAVY_BLUE_B: {
    alpha: { c: '#49599f', t: '#f3f3f3' },
    mod: { c: '#547be8', t: '#f3f3f3' },
    accent: { c: '#4dcfe0', t: '#f3f3f3' },
  },
  FENDAI: {
    alpha: { c: '#f0ebec', t: '#07010f' },
    mod: { c: '#f0ebec', t: '#56395c' },
    accent: { c: '#fc5d75', t: '#56395c' },
  },
  HONEY_MILK: {
    alpha: { c: '#fffff8', t: '#07010f' },
    mod: { c: '#fffff8', t: '#07010f' },
    accent: { c: '#f8b140', t: '#07010f' },
  },
  MATCHA: {
    alpha: { c: '#e8e8df', t: '#4e475c' },
    mod: { c: '#828572', t: '#4e475c' },
    accent: { c: '#828572', t: '#4e475c' },
  },
  BLACK_GREY: {
    alpha: { c: '#7e8293', t: '#a5cbe6' },
    mod: { c: '#364352', t: '#eff3f2' },
    accent: { c: '#364352', t: '#eff3f2' },
  },
  WHITE_GREEN: {
    alpha: { c: '#fefefe', t: '#272727' },
    mod: { c: '#275c65', t: '#d0eae8' },
    accent: { c: '#275c65', t: '#d0eae8' },
  },
  WHITE: {
    alpha: { c: '#fefefe', t: '#272727' },
    mod: { c: '#fefefe', t: '#272727' },
    accent: { c: '#fefefe', t: '#272727' },
  },
  BLACK: {
    alpha: { c: '#272727', t: '#fefefe' },
    mod: { c: '#272727', t: '#fefefe' },
    accent: { c: '#272727', t: '#fefefe' },
  },
  BLACK_AND_WHITE: {
    alpha: { c: '#fefefe', t: '#272727' },
    mod: { c: '#272727', t: '#fefefe' },
    accent: { c: '#272727', t: '#fefefe' },
  },
  CLASSIC_GREY: {
    alpha: { c: '#fcfcfc', t: '#1a1a1a' },
    mod: { c: '#a0a0a0', t: '#1a1a1a' },
    accent: { c: '#a0a0a0', t: '#1a1a1a' },
  },
}

export const KEYCAP_THEME_NAMES = Object.keys(KEYCAP_THEMES)

const LAYER_BEHAVIORS = new Set([
  'Momentary Layer',
  'Toggle Layer',
  'To Layer',
  'Layer Tap',
  'Sticky Layer',
  'Layer-Tap',
])

const ACCENT_KEYBOARD_IDS = new Set([
  40, // Enter
  41, // Escape
  42, // Backspace
  43, // Tab
  57, // Caps Lock
  73, // Insert
  74, // Home
  75, // Page Up
  76, // Delete
  77, // End
  78, // Page Down
  79, // Right
  80, // Left
  81, // Down
  82, // Up
])

export function deserializeKeycapTheme(value: string): string {
  return KEYCAP_THEMES[value] ? value : DEFAULT_KEYCAP_THEME
}

export function getKeycapTheme(name: string | undefined): KeycapTheme {
  return KEYCAP_THEMES[name || ''] || KEYCAP_THEMES[DEFAULT_KEYCAP_THEME]
}

export function formatKeycapThemeName(name: string): string {
  return name
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function classifyKeyRole(
  hidUsage?: number,
  behaviorName?: string,
): KeycapRole {
  if (behaviorName && LAYER_BEHAVIORS.has(behaviorName)) {
    return 'mod'
  }

  if (typeof hidUsage !== 'number') {
    return 'alpha'
  }

  const [rawPage, id] = hid_usage_page_and_id_from_usage(hidUsage)
  const page = rawPage & 0xff

  if (page === 7) {
    if (id >= 224 && id <= 231) {
      return 'mod'
    }
    if (ACCENT_KEYBOARD_IDS.has(id)) {
      return 'accent'
    }
  }

  return 'alpha'
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '')
  const value = Number.parseInt(normalized, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((channel) =>
      Math.max(0, Math.min(255, Math.round(channel)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

export function mixHex(from: string, to: string, amount: number): string {
  const [r1, g1, b1] = hexToRgb(from)
  const [r2, g2, b2] = hexToRgb(to)
  return rgbToHex(
    r1 + (r2 - r1) * amount,
    g1 + (g2 - g1) * amount,
    b1 + (b2 - b1) * amount,
  )
}

export function lightenHex(hex: string, amount: number): string {
  return mixHex(hex, '#ffffff', amount)
}

export function darkenHex(hex: string, amount: number): string {
  return mixHex(hex, '#000000', amount)
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function sceneThemeFromKeycapTheme(
  theme: KeycapTheme,
): KeyboardSceneTheme {
  const plateBase = theme.mod.c
  const darkPlate = relativeLuminance(plateBase) > 0.45
  const plate = darkPlate
    ? darkenHex(plateBase, 0.28)
    : darkenHex(plateBase, 0.18)

  return {
    plate,
    case: darkenHex(plate, 0.28),
    switchHousing: darkenHex(plate, 0.25),
    theme,
  }
}

export function roleColors(
  theme: KeycapTheme,
  role: KeycapRole,
): KeycapColorPair {
  return theme[role]
}

export function selectedKeyColors(
  theme: KeycapTheme,
  role: KeycapRole,
): KeycapColorPair {
  const accent = theme.accent
  if (role !== 'accent') {
    return accent
  }

  const accentIsLight = relativeLuminance(accent.c) > 0.55
  return {
    c: accentIsLight ? darkenHex(accent.c, 0.18) : lightenHex(accent.c, 0.22),
    t: accent.t,
  }
}
