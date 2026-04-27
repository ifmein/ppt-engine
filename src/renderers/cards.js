/** 卡片列表渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const cols = s.columns || 2;
  const cardW = (9 - (cols - 1) * 0.4) / cols;

  (s.items || []).forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 0.5 + col * (cardW + 0.4);
    const y = 1.7 + row * 1.8;

    sl.addShape(pres.shapes.RECTANGLE, {
      x,
      y,
      w: cardW,
      h: 1.5,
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
        fontSize: 10,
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
        fontSize: 15,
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
        fontSize: 15,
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
        fontSize: 11,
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
        fontSize: 13,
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
