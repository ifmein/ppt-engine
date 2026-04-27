/** 目录页渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.toc || {};
  const startX = layout.startX ?? 1.2;
  const startY = layout.startY ?? (s.hideMeta ? 0.8 : 1.8);
  const rowStep = layout.rowStep ?? 1.0;
  const markerSize = layout.markerSize ?? 0.5;

  (s.items || []).forEach((item, i) => {
    const yBase = startY + i * rowStep;

    sl.addShape(pres.shapes.OVAL, {
      x: startX,
      y: yBase,
      w: markerSize,
      h: markerSize,
      fill: { color: C.primary },
    });
    sl.addText(item.num, {
      x: startX,
      y: yBase,
      w: markerSize,
      h: markerSize,
      fontSize: layout.numFontSize ?? 14,
      fontFace: font.title || "Arial",
      color: C.white,
      bold: true,
      align: "center",
      valign: "middle",
    });

    sl.addText(item.title, {
      x: layout.titleX ?? startX + markerSize + 0.3,
      y: yBase - 0.05,
      w: layout.titleW ?? 5,
      h: 0.3,
      fontSize: layout.titleFontSize ?? 16,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "left",
      valign: "middle",
    });
    if (item.desc) {
      sl.addText(item.desc, {
        x: layout.descX ?? startX + markerSize + 0.3,
        y: yBase + 0.25,
        w: layout.descW ?? 5,
        h: 0.25,
        fontSize: layout.descFontSize ?? 11,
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
