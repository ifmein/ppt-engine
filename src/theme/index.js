/**
 * 主题解析模块
 * 支持：
 *  1. preset 名称 → 内置配色
 *  2. 手写 colors 对象覆盖预设
 *  3. 外部 themes/*.yaml 文件（Phase 2 扩展）
 */
const { existsSync, readFileSync } = require("fs");
const { resolve } = require("path");
const { load } = require("js-yaml");
const { PALETTES } = require("./palettes");

const DEFAULT_PRESET = "midnight-executive";

/**
 * 解析 YAML 中的 theme 配置，返回完整颜色对象
 * @param {object|undefined} theme - YAML theme 节点
 * @param {string} [baseDir] - 项目根目录，用于加载外部主题文件
 * @returns {object} 完整配色对象
 */
function resolveTheme(theme, baseDir = process.cwd()) {
  if (!theme) return { ...PALETTES[DEFAULT_PRESET] };

  // 1. 尝试从外部 themes/ 目录加载
  if (theme.preset) {
    const externalPath = resolve(baseDir, "themes", `${theme.preset}.yaml`);
    if (existsSync(externalPath)) {
      const base = load(readFileSync(externalPath, "utf-8")) || {};
      if (theme.colors) Object.assign(base, theme.colors);
      return base;
    }

    // 2. 内置 preset
    if (PALETTES[theme.preset]) {
      const base = { ...PALETTES[theme.preset] };
      if (theme.colors) Object.assign(base, theme.colors);
      return base;
    }
  }

  // 3. 全手写配色
  if (theme.colors) {
    return {
      primary: theme.colors.primary || PALETTES[DEFAULT_PRESET].primary,
      secondary: theme.colors.secondary || PALETTES[DEFAULT_PRESET].secondary,
      accent: theme.colors.accent || PALETTES[DEFAULT_PRESET].accent,
      white: theme.colors.white || "FFFFFF",
      dark: theme.colors.dark || PALETTES[DEFAULT_PRESET].dark,
      gray: theme.colors.gray || PALETTES[DEFAULT_PRESET].gray,
      light: theme.colors.light || PALETTES[DEFAULT_PRESET].light,
      muted: theme.colors.muted || PALETTES[DEFAULT_PRESET].muted,
    };
  }

  return { ...PALETTES[DEFAULT_PRESET] };
}

/**
 * 列出所有可用主题名称（内置 + 外部）
 * @param {string} [baseDir]
 * @returns {string[]}
 */
function listThemes(baseDir = process.cwd()) {
  const builtin = Object.keys(PALETTES);
  const themesDir = resolve(baseDir, "themes");
  if (!existsSync(themesDir)) return builtin;

  const { readdirSync } = require("fs");
  const external = readdirSync(themesDir)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .map((f) => f.replace(/\.(yaml|yml)$/, ""));

  return [...new Set([...builtin, ...external])];
}

module.exports = { resolveTheme, listThemes, PALETTES };
