/** 通用内容页渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const items = s.items || [];
  if (items.length === 0) return;

  const box = s.layout?.content || {};
  const defaultY = s.hideMeta ? 0.6 : 1.5;

  sl.addText(items.join("\n"), {
    x: box.x ?? 1.2,
    y: box.y ?? defaultY,
    w: box.w ?? 7.5,
    h: box.h ?? 3.5,
    fontSize: box.fontSize ?? 14,
    fontFace: font.body || "Arial",
    color: box.color || C.dark,
    align: box.align || "left",
    valign: box.valign || "top",
    lineSpacingMultiple: box.lineSpacingMultiple ?? 1.5,
  });
}

export const type = "content";
export { render };
