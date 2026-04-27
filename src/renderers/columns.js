/** 多列内容渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const cols = s.columns || 3;
  const cardW = (9 - (cols - 1) * 0.3) / cols;
  const startX = (10 - (cardW * cols + 0.3 * (cols - 1))) / 2;

  (s.items || []).forEach((item, i) => {
    const x = startX + i * (cardW + 0.3);
    const yBase = 1.8;

    if (item.icon) {
      sl.addShape(pres.shapes.OVAL, {
        x: x + cardW / 2 - 0.4,
        y: yBase,
        w: 0.8,
        h: 0.8,
        fill: { color: C.light },
      });
      sl.addText(item.icon, {
        x: x + cardW / 2 - 0.4,
        y: yBase,
        w: 0.8,
        h: 0.8,
        fontSize: 24,
        align: "center",
        valign: "middle",
      });
    }

    sl.addText(item.title, {
      x,
      y: yBase + 1.0,
      w: cardW,
      h: 0.4,
      fontSize: 15,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
      valign: "middle",
    });

    if (item.desc) {
      sl.addText(item.desc, {
        x: x + 0.15,
        y: yBase + 1.5,
        w: cardW - 0.3,
        h: 1.2,
        fontSize: 11,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "center",
        valign: "top",
      });
    }
  });
}

export const type = "columns";
export { render };
