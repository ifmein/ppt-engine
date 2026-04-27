/** 通用内容页渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const items = s.items || [];
  if (items.length === 0) return;

  const box = s.layout?.content || {};
  const defaultY = s.hideMeta ? 0.6 : 1.55;

  // 左侧强调色竖线（视觉锚点）
  if (box.showAccentLine !== false) {
    sl.addShape(pres.shapes.RECTANGLE, {
      x: box.accentLineX ?? 1.0,
      y: box.accentLineY ?? defaultY,
      w: box.accentLineW ?? 0.04,
      h: box.accentLineH ?? Math.min(3.5, items.length * 0.35 + 0.3),
      fill: { color: box.accentLineColor || C.accent },
    });
  }

  sl.addText(items.join("\n"), {
    x: box.x ?? 1.35,
    y: box.y ?? defaultY,
    w: box.w ?? 7.3,
    h: box.h ?? 3.8,
    fontSize: box.fontSize ?? 14,
    fontFace: font.body || "Arial",
    color: box.color || C.dark,
    align: box.align || "left",
    valign: box.valign || "top",
    lineSpacingMultiple: box.lineSpacingMultiple ?? 1.6,
  });
}

export const type = "content";
export { render };
