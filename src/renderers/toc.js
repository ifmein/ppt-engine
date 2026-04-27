/** 目录页渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.toc || {};
  const startX = layout.startX ?? 1.5;
  const startY = layout.startY ?? (s.hideMeta ? 0.8 : 1.7);
  const rowStep = layout.rowStep ?? 1.05;
  const markerSize = layout.markerSize ?? 0.52;

  (s.items || []).forEach((item, i) => {
    const yBase = startY + i * rowStep;

    // 圆角方形标记
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x: startX,
      y: yBase,
      w: markerSize,
      h: markerSize,
      rectRadius: 0.08,
      fill: { color: i === 0 ? C.accent : C.primaryLight },
    });
    sl.addText(item.num, {
      x: startX,
      y: yBase,
      w: markerSize,
      h: markerSize,
      fontSize: layout.numFontSize ?? 14,
      fontFace: font.title || "Arial",
      color: i === 0 ? C.white : C.primary,
      bold: true,
      align: "center",
      valign: "middle",
    });

    // 连接竖线（浅色视觉引导）
    if (i < s.items.length - 1) {
      sl.addShape(pres.shapes.LINE, {
        x: startX + markerSize / 2,
        y: yBase + markerSize,
        w: 0,
        h: rowStep - markerSize,
        line: { color: C.muted, width: 1.5 },
      });
    }

    sl.addText(item.title, {
      x: layout.titleX ?? startX + markerSize + 0.35,
      y: yBase - 0.04,
      w: layout.titleW ?? 5.5,
      h: 0.32,
      fontSize: layout.titleFontSize ?? 17,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "left",
      valign: "middle",
    });
    if (item.desc) {
      sl.addText(item.desc, {
        x: layout.descX ?? startX + markerSize + 0.35,
        y: yBase + 0.28,
        w: layout.descW ?? 5.5,
        h: 0.24,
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
