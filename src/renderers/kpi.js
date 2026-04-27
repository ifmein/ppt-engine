/** KPI 指标卡片渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.kpi || {};
  const cols = s.columns || 4;
  const gapX = layout.gapX ?? 0.35;
  const cardW = layout.cardW ?? (9.2 - (cols - 1) * gapX) / cols;
  const startX = layout.startX ?? (10 - (cardW * cols + gapX * (cols - 1))) / 2;
  const yBase = layout.yBase ?? (s.hideMeta ? 0.9 : 2.0);
  const cardH = layout.cardH ?? 2.6;

  (s.items || []).forEach((item, i) => {
    const x = startX + i * (cardW + gapX);

    // 卡片主体 — 圆角矩形 + 阴影
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x,
      y: yBase,
      w: cardW,
      h: cardH,
      rectRadius: 0.08,
      fill: { color: C.white },
      line: { color: C.muted, width: 0.6 },
      shadow: { type: "outer", color: C.shadowColor, blur: 10, offset: 3, angle: 135, opacity: 0.1 },
    });

    // 顶部强调色条
    sl.addShape(pres.shapes.RECTANGLE, {
      x: x + cardW * 0.15,
      y: yBase,
      w: cardW * 0.7,
      h: 0.05,
      fill: { color: C.accent },
    });

    sl.addText(item.value, {
      x,
      y: yBase + 0.4,
      w: cardW,
      h: 0.9,
      fontSize: layout.valueFontSize ?? 32,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
      valign: "middle",
    });

    sl.addText(item.label, {
      x,
      y: yBase + 1.4,
      w: cardW,
      h: 0.4,
      fontSize: layout.labelFontSize ?? 12,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: false,
      align: "center",
      valign: "middle",
    });

    if (item.unit) {
      sl.addText(item.unit, {
        x,
        y: yBase + 1.85,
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
