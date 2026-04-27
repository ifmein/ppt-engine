/** 卡片列表渲染器 */
import { addSlideMeta, addVisualSlot } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.cards || {};
  const cols = s.columns || 2;
  const gapX = layout.gapX ?? 0.45;
  const startX = layout.startX ?? 0.5;
  const startY = layout.startY ?? (s.hideMeta ? 0.6 : 1.65);
  const rowGap = layout.rowGap ?? 0.35;
  const cardH = layout.cardH ?? 1.55;
  const rowStep = cardH + rowGap;
  const cardW = layout.cardW ?? (9 - (cols - 1) * gapX) / cols;

  (s.items || []).forEach((item, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * rowStep;

    const hasItemImage = !!(
      item.image &&
      typeof item.image === "object" &&
      !Array.isArray(item.image) &&
      (item.image.path || item.image.src || item.image.placeholder)
    );
    const imgW = hasItemImage ? (layout.itemImageW ?? 1.05) : 0;
    const imgH = hasItemImage ? (layout.itemImageH ?? cardH - 0.22) : 0;
    const textW = hasItemImage ? cardW - imgW - 0.22 : cardW - 0.5;

    // 卡片主体
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x,
      y,
      w: cardW,
      h: cardH,
      rectRadius: 0.08,
      fill: { color: i % 2 === 0 ? C.light : C.white },
      line: { color: C.muted, width: 0.6 },
      shadow: { type: "outer", color: C.shadowColor, blur: 6, offset: 2, angle: 135, opacity: 0.08 },
    });

    // 标签 — 圆角矩形
    if (item.tag) {
      const tc = item.tag_color || C.accent;
      sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: x + 0.2,
        y: y + 0.22,
        w: 0.55,
        h: 0.3,
        rectRadius: 0.06,
        fill: { color: tc },
      });
      sl.addText(item.tag, {
        x: x + 0.2,
        y: y + 0.22,
        w: 0.55,
        h: 0.3,
        fontSize: layout.tagFontSize ?? 10,
        fontFace: font.title || "Arial",
        color: C.white,
        bold: true,
        align: "center",
        valign: "middle",
      });

      sl.addText(item.title, {
        x: x + 0.95,
        y: y + 0.16,
        w: textW - 0.7,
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
        x: x + 0.25,
        y: y + 0.2,
        w: textW,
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
        x: x + 0.25,
        y: y + 0.7,
        w: textW,
        h: 0.55,
        fontSize: layout.descFontSize ?? 11,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "left",
        valign: "top",
      });
    }

    if (item.result) {
      sl.addText(item.result, {
        x: x + 0.25,
        y: y + cardH - 0.5,
        w: textW,
        h: 0.28,
        fontSize: layout.resultFontSize ?? 13,
        fontFace: font.body || "Arial",
        color: C.accent,
        align: "left",
        valign: "middle",
      });
    }

    if (hasItemImage) {
      addVisualSlot(
        sl,
        pres,
        item.image,
        {
          x: x + cardW - imgW - 0.1,
          y: y + 0.11,
          w: imgW,
          h: imgH,
        },
        C,
        font,
        { placeholderLabel: "IMAGE", fontSize: 9 }
      );
    }
  });
}

export const type = "cards";
export { render };
