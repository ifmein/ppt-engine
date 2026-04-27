/** KPI 指标卡片渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.kpi || {};
  const cols = s.columns || 4;
  const gapX = layout.gapX ?? 0.3;
  const cardW = layout.cardW ?? (9 - (cols - 1) * gapX) / cols;
  const startX = layout.startX ?? (10 - (cardW * cols + gapX * (cols - 1))) / 2;
  const yBase = layout.yBase ?? (s.hideMeta ? 0.9 : 2.0);
  const cardH = layout.cardH ?? 2.5;

  (s.items || []).forEach((item, i) => {
    const x = startX + i * (cardW + gapX);

    sl.addShape(pres.shapes.RECTANGLE, {
      x,
      y: yBase,
      w: cardW,
      h: cardH,
      fill: { color: C.light },
      shadow: { type: "outer", color: "000000", blur: 6, offset: 2, angle: 135, opacity: 0.08 },
    });

    sl.addShape(pres.shapes.RECTANGLE, {
      x,
      y: yBase,
      w: cardW,
      h: 0.06,
      fill: { color: C.accent },
    });

    sl.addText(item.value, {
      x,
      y: yBase + 0.4,
      w: cardW,
      h: 0.8,
      fontSize: layout.valueFontSize ?? 28,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
      valign: "middle",
    });

    sl.addText(item.label, {
      x,
      y: yBase + 1.3,
      w: cardW,
      h: 0.4,
      fontSize: layout.labelFontSize ?? 13,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
      valign: "middle",
    });

    if (item.unit) {
      sl.addText(item.unit, {
        x,
        y: yBase + 1.7,
        w: cardW,
        h: 0.3,
        fontSize: layout.unitFontSize ?? 10,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "center",
        valign: "middle",
      });
    }
  });
}

export const type = "kpi";
export { render };
