/** 目录页渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  (s.items || []).forEach((item, i) => {
    const yBase = 1.8 + i * 1.0;

    sl.addShape(pres.shapes.OVAL, {
      x: 1.2,
      y: yBase,
      w: 0.5,
      h: 0.5,
      fill: { color: C.primary },
    });
    sl.addText(item.num, {
      x: 1.2,
      y: yBase,
      w: 0.5,
      h: 0.5,
      fontSize: 14,
      fontFace: font.title || "Arial",
      color: C.white,
      bold: true,
      align: "center",
      valign: "middle",
    });

    sl.addText(item.title, {
      x: 2.0,
      y: yBase - 0.05,
      w: 5,
      h: 0.3,
      fontSize: 16,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "left",
      valign: "middle",
    });
    if (item.desc) {
      sl.addText(item.desc, {
        x: 2.0,
        y: yBase + 0.25,
        w: 5,
        h: 0.25,
        fontSize: 11,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "left",
        valign: "middle",
      });
    }
  });
}

export const type = "toc";
export { render };
