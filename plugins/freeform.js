/**
 * freeform — 自由布局插件
 * YAML 通过 blocks 直接定义元素坐标与样式
 */
import { addSlideMeta } from "../src/renderers/helpers.js";
import * as logger from "../src/logger.js";

const PAGE_W = 10;
const PAGE_H = 5.625;

function resolveColor(value, C, fallback) {
  if (!value) return fallback;
  if (C[value]) return C[value];
  return value;
}

function ensureBox(block, index) {
  if (typeof block.x !== "number" || typeof block.y !== "number" || typeof block.w !== "number" || typeof block.h !== "number") {
    return `blocks[${index}] 需要数值型 x/y/w/h`;
  }
  if (block.x < 0 || block.y < 0 || block.x + block.w > PAGE_W || block.y + block.h > PAGE_H) {
    return `blocks[${index}] 超出页面边界 (${PAGE_W}x${PAGE_H})`;
  }
  return null;
}

function renderText(sl, block, C, font) {
  sl.addText(block.content || block.text || "", {
    x: block.x,
    y: block.y,
    w: block.w,
    h: block.h,
    fontSize: block.fontSize ?? 14,
    fontFace: block.fontFace || font.body || "Arial",
    color: resolveColor(block.color, C, C.dark),
    bold: block.bold ?? false,
    italic: block.italic ?? false,
    align: block.align || "left",
    valign: block.valign || "top",
    lineSpacingMultiple: block.lineSpacingMultiple ?? 1.3,
    margin: block.margin ?? 0,
  });
}

function renderImage(sl, block) {
  const src = block.src || block.path;
  if (!src) throw new Error("image block 缺少 src/path");
  if (typeof src === "string" && /^https?:\/\//i.test(src)) {
    throw new Error("image block 暂不支持 http(s) 直链，请使用本地 path");
  }
  sl.addImage({ path: src, x: block.x, y: block.y, w: block.w, h: block.h });
}

function renderShape(sl, pres, block, C) {
  const shapeMap = {
    rect: pres.shapes.RECTANGLE,
    rectangle: pres.shapes.RECTANGLE,
    roundRect: pres.shapes.ROUNDED_RECTANGLE,
    roundedRectangle: pres.shapes.ROUNDED_RECTANGLE,
    oval: pres.shapes.OVAL,
    ellipse: pres.shapes.OVAL,
    line: pres.shapes.LINE,
    triangle: pres.shapes.TRIANGLE,
    diamond: pres.shapes.DIAMOND,
    chevron: pres.shapes.CHEVRON,
    hexagon: pres.shapes.HEXAGON,
    rightArrow: pres.shapes.RIGHT_ARROW,
  };

  const shapeType = shapeMap[block.shape || block.shapeType || "rect"] || pres.shapes.RECTANGLE;
  sl.addShape(shapeType, {
    x: block.x,
    y: block.y,
    w: block.w,
    h: block.h,
    fill: { color: resolveColor(block.fill, C, "FFFFFF"), transparency: block.fillTransparency ?? 0 },
    line: {
      color: resolveColor(block.stroke || block.lineColor, C, C.muted),
      width: block.strokeWidth ?? 1,
      transparency: block.strokeTransparency ?? 0,
    },
  });
}

function renderTable(sl, block, C, font) {
  const data = Array.isArray(block.data) ? block.data : [];
  if (data.length === 0) throw new Error("table block 需要 data");
  const colCount = data[0]?.length || 1;
  const colW = Array.isArray(block.colW) ? block.colW : Array(colCount).fill(block.w / colCount);

  sl.addTable(data, {
    x: block.x,
    y: block.y,
    w: block.w,
    h: block.h,
    colW,
    rowH: block.rowH,
    fontFace: block.fontFace || font.body || "Arial",
    fontSize: block.fontSize ?? 11,
    border: { pt: 0.5, color: resolveColor(block.borderColor, C, C.muted) },
  });
}

function renderCode(sl, pres, block, C) {
  sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: block.x,
    y: block.y,
    w: block.w,
    h: block.h,
    rectRadius: block.rectRadius ?? 0.04,
    fill: { color: resolveColor(block.bgColor, C, "111827") },
    line: { color: resolveColor(block.borderColor, C, "374151"), width: block.borderWidth ?? 0.6 },
  });

  sl.addText(block.code || block.content || "", {
    x: block.x + 0.1,
    y: block.y + 0.1,
    w: block.w - 0.2,
    h: block.h - 0.2,
    fontSize: block.fontSize ?? 10,
    fontFace: block.fontFace || "Courier New",
    color: resolveColor(block.color, C, "F9FAFB"),
    align: "left",
    valign: "top",
    margin: 0,
  });
}

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: resolveColor(s.backgroundColor, C, C.white) };

  addSlideMeta(sl, pres, s, C, font);

  (s.blocks || []).forEach((block, index) => {
    const err = ensureBox(block, index);
    if (err) {
      logger.warn(`[freeform] ${err}`);
      return;
    }

    const element = block.type || block.element;
    try {
      if (element === "text") {
        renderText(sl, block, C, font);
      } else if (element === "image") {
        renderImage(sl, block);
      } else if (element === "shape") {
        renderShape(sl, pres, block, C);
      } else if (element === "table") {
        renderTable(sl, block, C, font);
      } else if (element === "code") {
        renderCode(sl, pres, block, C);
      } else {
        logger.warn(`[freeform] 未支持 block 元素类型: ${String(element)}`);
      }
    } catch (error) {
      logger.warn(`[freeform] blocks[${index}] 渲染失败: ${error.message}`);
    }
  });
}

export const type = "freeform";
export { render };
