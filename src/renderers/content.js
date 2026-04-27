/** 通用内容页渲染器 */
import { addSlideMeta, addVisualSlot } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const items = s.items || [];
  if (items.length === 0) return;

  const box = s.layout?.content || {};
  const imageLayout = s.layout?.image || {};
  const defaultY = s.hideMeta ? 0.6 : 1.55;
  const hasVisual = !!(
    s.image &&
    typeof s.image === "object" &&
    !Array.isArray(s.image) &&
    (s.image.path || s.image.src || s.image.placeholder)
  );
  const textW = hasVisual ? (box.w ?? 5.0) : (box.w ?? 7.3);

  if (hasVisual) {
    addVisualSlot(
      sl,
      pres,
      s.image,
      {
        x: imageLayout.x ?? 6.6,
        y: imageLayout.y ?? defaultY + 0.05,
        w: imageLayout.w ?? 2.4,
        h: imageLayout.h ?? 2.8,
      },
      C,
      font,
      {
        placeholderLabel: "IMAGE",
      }
    );
  }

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
    w: textW,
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
