/** 卡片列表渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.cards || {};
  const cols = s.columns || 2;
  const gapX = layout.gapX ?? 0.4;
  const startX = layout.startX ?? 0.5;
  const startY = layout.startY ?? (s.hideMeta ? 0.6 : 1.7);
  const rowGap = layout.rowGap ?? 0.3;
  const cardH = layout.cardH ?? 1.5;
  const rowStep = cardH + rowGap;
  const cardW = layout.cardW ?? (9 - (cols - 1) * gapX) / cols;

  (s.items || []).forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * rowStep;

    sl.addShape(pres.shapes.RECTANGLE, {
      x,
      y,
      w: cardW,
      h: cardH,
      fill: { color: i % 2 === 0 ? C.light : C.white },
      line: { color: C.muted, width: 1 },
      shadow: { type: "outer", blur: 4, offset: 1, angle: 135, opacity: 0.06 },
    });

    // 标签
    if (item.tag) {
      const tc = item.tag_color || C.accent;
      sl.addShape(pres.shapes.RECTANGLE, {
        x: x + 0.2,
        y: y + 0.2,
        w: 0.6,
        h: 0.3,
        fill: { color: tc },
      });
      sl.addText(item.tag, {
        x: x + 0.2,
        y: y + 0.2,
        w: 0.6,
        h: 0.3,
        fontSize: layout.tagFontSize ?? 10,
        fontFace: font.title || "Arial",
        color: C.white,
        bold: true,
        align: "center",
        valign: "middle",
      });

      sl.addText(item.title, {
        x: x + 1.0,
        y: y + 0.15,
        w: cardW - 1.2,
        h: 0.4,
        fontSize: layout.titleFontSize ?? 15,
        fontFace: font.title || "Arial",
        color: C.primary,
        bold: true,
        align: "left",
        valign: "middle",
      });
    } else {
      sl.addText(item.title, {
        x: x + 0.2,
        y: y + 0.2,
        w: cardW - 0.4,
        h: 0.4,
        fontSize: layout.titleFontSize ?? 15,
        fontFace: font.title || "Arial",
        color: C.primary,
        bold: true,
        align: "left",
        valign: "middle",
      });
    }

    if (item.desc) {
      sl.addText(item.desc, {
        x: x + 0.2,
        y: y + 0.7,
        w: cardW - 0.4,
        h: 0.6,
        fontSize: layout.descFontSize ?? 11,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "left",
        valign: "top",
      });
    }

    if (item.result) {
      sl.addText(item.result, {
        x: x + 0.2,
        y: y + 0.6,
        w: cardW - 0.4,
        h: 0.3,
        fontSize: layout.resultFontSize ?? 13,
        fontFace: font.body || "Arial",
        color: C.accent,
        align: "left",
        valign: "middle",
      });
    }
  });
}

export const type = "cards";
export { render };
