/**
 * 核心渲染引擎
 * 读取已解析的 YAML 文档，协调主题解析、校验、渲染、输出
 */
import { readFileSync, mkdirSync } from "fs";
import { resolve, dirname, basename, extname } from "path";
import { load } from "js-yaml";
import pptxgen from "pptxgenjs";

import { resolveTheme } from "./theme/index.js";
import { validate } from "./validate.js";
import * as registry from "./renderers/registry.js";
import * as logger from "./logger.js";

/**
 * 从 YAML 文件路径生成 PPT
 * @param {string} yamlPath - 绝对路径
 * @param {object} opts
 * @param {string} [opts.output] - 输出文件路径
 * @param {boolean} [opts.noValidate] - 跳过校验
 * @param {boolean} [opts.strict] - 严格校验模式
 * @param {string} [opts.baseDir] - 项目根目录（用于主题/插件加载）
 * @param {string} [opts.themeFile] - CLI 指定的外部主题 YAML 文件路径
 * @returns {Promise<{ outputPath: string, pageCount: number, typeSummary: object }>}
 */
async function buildFromFile(yamlPath, opts = {}) {
  const baseDir = opts.baseDir || process.cwd();

  // 加载插件（每次 build 重新加载，支持 watch 模式）
  await registry.loadPlugins(baseDir);

  // 读取 & 解析 YAML
  const raw = readFileSync(yamlPath, "utf-8");
  const doc = load(raw);

  if (!doc || typeof doc !== "object") {
    throw new Error("YAML 解析失败，根节点必须是对象");
  }

  // 校验
  if (!opts.noValidate) {
    const { valid, errors, warnings } = validate(doc, registry.listTypes(), {
      strict: opts.strict,
    });

    for (const w of warnings) logger.warn(w);

    if (!valid) {
      if (opts.strict) {
        throw new Error(`YAML 校验失败:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
      } else {
        for (const e of errors) logger.warn(`校验错误: ${e}`);
      }
    }
  }

  // 过滤禁用页
  const activatedSlides = (doc.slides || []).filter((s) => {
    if (s.disabled) {
      logger.debug(`跳过禁用页: [${s.type}] ${s.title || ""}`);
      return false;
    }
    return true;
  });

  // 解析主题
  const C = resolveTheme(doc.theme, baseDir, opts.themeFile);
  const font = doc.theme?.font || {};

  // 初始化 PptxGenJS
  const pres = new pptxgen();
  pres.layout = doc.meta?.layout || "LAYOUT_16x9";
  pres.author = doc.meta?.author || "ppt-engine";
  pres.title = doc.meta?.title || "";
  pres.subject = doc.meta?.subject || "";

  // 设置演示文稿级默认字体（对 PowerPoint 的文档主题生效）
  if (font.title || font.body) {
    pres.theme = {
      headFontFace: font.title || undefined,
      bodyFontFace: font.body || undefined,
    };
  }

  // 逐页渲染
  const typeSummary = {};
  for (const slideDef of activatedSlides) {
    const rendererFn = registry.get(slideDef.type);
    if (!rendererFn) {
      logger.warn(`未知 slide 类型: ${slideDef.type}，跳过`);
      continue;
    }
    rendererFn(pres, slideDef, C, font);
    typeSummary[slideDef.type] = (typeSummary[slideDef.type] || 0) + 1;
  }

  // 确定输出路径（优先级：CLI -o > YAML meta.output > 默认 content/）
  const name = basename(yamlPath, extname(yamlPath));
  const ts = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14); // YYYYMMDDHHmmss
  const outputPath = opts.output
    ? resolve(opts.output)
    : doc.meta?.output
      ? resolve(dirname(yamlPath), doc.meta.output)
      : resolve(baseDir, "content", `${name}_${ts}.pptx`);

  // 确保输出目录存在
  mkdirSync(dirname(outputPath), { recursive: true });

  await pres.writeFile({ fileName: outputPath });

  return {
    outputPath,
    pageCount: pres.slides.length,
    typeSummary,
  };
}

export { buildFromFile };
