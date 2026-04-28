/**
 * 主题解析模块
 * 支持：
 *  0. CLI --theme 指定外部 YAML 文件（最高优先级）
 *  1. preset 名称 → 内置配色
 *  2. 手写 colors 对象覆盖预设
 *  3. 外部 src/themes/*.yaml 文件（Phase 2 扩展）
 */
import { existsSync, readFileSync, readdirSync } from "fs";
import { resolve } from "path";
import { load } from "js-yaml";
import { PALETTES } from "./palettes.js";

const DEFAULT_PRESET = "midnight-executive";

/**
 * 将 hex 颜色按比例与 white/black 混合，返回新 hex
 * @param {string} hex - 6 位 hex 颜色（不带 #）
 * @param {number} amount - -100..100，正值混白（提亮），负值混黑（加深）
 */
function blendHex(hex, amount) {
  if (!hex || hex.length !== 6) return hex || "FFFFFF";
  const clamp = Math.max(-100, Math.min(100, amount));
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const mix = clamp > 0 ? 255 : 0;
  const ratio = Math.abs(clamp) / 100;
  const blend = (c) => Math.round(c + (mix - c) * ratio);
  return [blend(r), blend(g), blend(b)]
    .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0").toUpperCase())
    .join("");
}

function deriveColors(base) {
  return {
    ...base,
    primaryLight: base.primaryLight || blendHex(base.primary, 75),
    accentLight: base.accentLight || blendHex(base.accent, 70),
    darkBright: base.darkBright || blendHex(base.dark, 20),
    shadowColor: base.shadowColor || "000000",
  };
}

/**
 * 解析 YAML 中的 theme 配置，返回完整颜色对象
 * @param {object|undefined} theme - YAML theme 节点
 * @param {string} [baseDir] - 项目根目录，用于加载外部主题文件
 * @param {string} [themeFile] - CLI 指定的外部主题 YAML 文件路径（优先级最高）
 * @returns {object} 完整配色对象
 */
function resolveTheme(theme, baseDir = process.cwd(), themeFile) {
  let result;

  if (themeFile) {
    if (!existsSync(themeFile)) {
      throw new Error(`找不到外部主题文件: ${themeFile}`);
    }
    result = load(readFileSync(themeFile, "utf-8")) || {};
    if (theme?.colors) Object.assign(result, theme.colors);
    return deriveColors(result);
  }

  if (!theme) {
    result = { ...PALETTES[DEFAULT_PRESET] };
  } else if (theme.preset) {
    // 1. 尝试从外部 src/themes/ 目录加载
    const externalPath = resolve(baseDir, "src", "themes", `${theme.preset}.yaml`);
    if (existsSync(externalPath)) {
      result = load(readFileSync(externalPath, "utf-8")) || {};
      if (theme.colors) Object.assign(result, theme.colors);
    } else if (PALETTES[theme.preset]) {
      // 2. 内置 preset
      result = { ...PALETTES[theme.preset] };
      if (theme.colors) Object.assign(result, theme.colors);
    } else {
      result = { ...PALETTES[DEFAULT_PRESET] };
    }
  } else if (theme.colors) {
    // 3. 全手写配色，缺失字段继承默认
    result = {
      primary: theme.colors.primary || PALETTES[DEFAULT_PRESET].primary,
      secondary: theme.colors.secondary || PALETTES[DEFAULT_PRESET].secondary,
      accent: theme.colors.accent || PALETTES[DEFAULT_PRESET].accent,
      white: theme.colors.white || "FFFFFF",
      dark: theme.colors.dark || PALETTES[DEFAULT_PRESET].dark,
      gray: theme.colors.gray || PALETTES[DEFAULT_PRESET].gray,
      light: theme.colors.light || PALETTES[DEFAULT_PRESET].light,
      muted: theme.colors.muted || PALETTES[DEFAULT_PRESET].muted,
    };
  } else {
    result = { ...PALETTES[DEFAULT_PRESET] };
  }

  return deriveColors(result);
}

/**
 * 列出所有可用主题名称（内置 + 外部）
 * @param {string} [baseDir]
 * @returns {string[]}
 */
function listThemes(baseDir = process.cwd()) {
  const builtin = Object.keys(PALETTES);
  const themesDir = resolve(baseDir, "src", "themes");
  if (!existsSync(themesDir)) return builtin;

  const external = readdirSync(themesDir)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .map((f) => f.replace(/\.(yaml|yml)$/, ""));

  return [...new Set([...builtin, ...external])];
}

export { resolveTheme, listThemes, PALETTES };
