/**
 * rich-content — 富文本内容页插件
 * 支持 heading / paragraph / list / image / code-block
 */
import { addSlideMeta } from "../src/renderers/helpers.js";
import * as logger from "../src/logger.js";

function resolveColor(value, C, fallback) {
  if (!value) return fallback;
  if (C[value]) return C[value];
  return value;
}

function renderHeading(sl, block, C, font, x, y, w) {
  const level = Math.max(1, Math.min(3, Number(block.level) || 1));
  const sizeMap = { 1: 30, 2: 24, 3: 18 };
  const hMap = { 1: 0.65, 2: 0.55, 3: 0.45 };
  const h = block.h ?? hMap[level];

  sl.addText(block.text || "", {
    x: block.x ?? x,
    y: block.y ?? y,
    w: block.w ?? w,
    h,
    fontSize: block.fontSize ?? sizeMap[level],
    fontFace: block.fontFace || font.title || "Arial",
    color: resolveColor(block.color, C, C.primary),
    bold: block.bold ?? true,
    align: block.align || "left",
    valign: block.valign || "middle",
  });

  return h + (block.gapAfter ?? 0.12);
}

function renderParagraph(sl, block, C, font, x, y, w) {
  const h = block.h ?? 0.9;
  sl.addText(block.text || "", {
    x: block.x ?? x,
    y: block.y ?? y,
    w: block.w ?? w,
    h,
    fontSize: block.fontSize ?? 13,
    fontFace: block.fontFace || font.body || "Arial",
    color: resolveColor(block.color, C, C.dark),
    align: block.align || "left",
    valign: block.valign || "top",
    lineSpacingMultiple: block.lineSpacingMultiple ?? 1.35,
  });
  return h + (block.gapAfter ?? 0.12);
}

function renderList(sl, block, C, font, x, y, w) {
  const items = Array.isArray(block.items) ? block.items : [];
  const h = block.h ?? Math.max(0.6, items.length * 0.28 + 0.2);
  const runs = items.map((text) => ({ text: String(text), options: { bullet: { indent: block.bulletIndent ?? 14 } } }));
  sl.addText(runs, {
    x: block.x ?? x,
    y: block.y ?? y,
    w: block.w ?? w,
    h,
    fontSize: block.fontSize ?? 12,
    fontFace: block.fontFace || font.body || "Arial",
    color: resolveColor(block.color, C, C.dark),
    align: block.align || "left",
    valign: block.valign || "top",
    paraSpaceAfterPt: block.paraSpaceAfterPt ?? 4,
    margin: block.margin ?? 0,
  });
  return h + (block.gapAfter ?? 0.12);
}

function renderImage(sl, block, x, y, w) {
  const src = block.src || block.path;
  if (!src) return block.h ?? 0;

  if (typeof src === "string" && /^https?:\/\//i.test(src)) {
    sl.addText(`(image url unsupported directly) ${src}`, {
      x: block.x ?? x,
      y: block.y ?? y,
      w: block.w ?? w,
      h: block.h ?? 0.5,
      fontSize: 10,
      color: "B91C1C",
      align: "left",
      valign: "middle",
    });
    return (block.h ?? 0.5) + (block.gapAfter ?? 0.12);
  }

  const iw = block.w ?? w;
  const ih = block.h ?? 2.0;
  sl.addImage({
    path: src,
    x: block.x ?? x,
    y: block.y ?? y,
    w: iw,
    h: ih,
  });

  return ih + (block.gapAfter ?? 0.12);
}

function renderCodeBlock(sl, pres, block, C, font, x, y, w) {
  const h = block.h ?? 1.4;
  const bg = resolveColor(block.bgColor || block.bgcolor, C, "F3F4F6");
  const border = resolveColor(block.borderColor, C, C.muted);

  sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: block.x ?? x,
    y: block.y ?? y,
    w: block.w ?? w,
    h,
    rectRadius: block.rectRadius ?? 0.04,
    fill: { color: bg },
    line: { color: border, width: block.borderWidth ?? 0.6 },
  });

  const language = block.language ? `${block.language}\n` : "";
  const code = `${language}${block.code || ""}`;
  sl.addText(code, {
    x: (block.x ?? x) + 0.14,
    y: (block.y ?? y) + 0.12,
    w: (block.w ?? w) - 0.28,
    h: h - 0.24,
    fontSize: block.fontSize ?? 10,
    fontFace: block.fontFace || "Courier New",
    color: resolveColor(block.color, C, C.dark),
    align: "left",
    valign: "top",
    margin: 0,
  });

  return h + (block.gapAfter ?? 0.12);
}

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: resolveColor(s.backgroundColor, C, C.white) };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.rich || s.layout?.richContent || {};
  const contentX = layout.x ?? 0.8;
  const contentW = layout.w ?? 8.4;
  const contentY = layout.y ?? (s.hideMeta ? 0.5 : 1.35);
  const maxY = layout.maxY ?? 7.0;

  let cursorY = contentY;
  for (const block of s.blocks || []) {
    if (cursorY >= maxY) {
      logger.warn("[rich-content] 内容超出页面，后续 block 已截断");
      break;
    }

    const type = block.type || block.element;
    let used = 0;
    if (type === "heading") {
      used = renderHeading(sl, block, C, font, contentX, cursorY, contentW);
    } else if (type === "paragraph" || type === "text") {
      used = renderParagraph(sl, block, C, font, contentX, cursorY, contentW);
    } else if (type === "list") {
      used = renderList(sl, block, C, font, contentX, cursorY, contentW);
    } else if (type === "image") {
      used = renderImage(sl, block, contentX, cursorY, contentW);
    } else if (type === "code-block") {
      used = renderCodeBlock(sl, pres, block, C, font, contentX, cursorY, contentW);
    } else {
      logger.warn(`[rich-content] 未支持 block.type: ${String(type)}`);
      continue;
    }

    cursorY += used;
  }
}

export const type = "rich-content";
export { render };
