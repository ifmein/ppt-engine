/** 多列内容渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.columns || {};
  const cols = s.columns || 3;
  const gapX = layout.gapX ?? 0.3;
  const cardW = layout.cardW ?? (9 - (cols - 1) * gapX) / cols;
  const startX = layout.startX ?? (10 - (cardW * cols + gapX * (cols - 1))) / 2;
  const yBase = layout.yBase ?? (s.hideMeta ? 0.9 : 1.8);
  const iconSize = layout.iconSize ?? 0.8;

  (s.items || []).forEach((item, i) => {
    const x = startX + i * (cardW + gapX);

    if (item.icon) {
      sl.addShape(pres.shapes.OVAL, {
        x: x + cardW / 2 - iconSize / 2,
        y: yBase,
        w: iconSize,
        h: iconSize,
        fill: { color: C.light },
      });
      sl.addText(item.icon, {
        x: x + cardW / 2 - iconSize / 2,
        y: yBase,
        w: iconSize,
        h: iconSize,
        fontSize: layout.iconFontSize ?? 24,
        align: "center",
        valign: "middle",
      });
    }

    sl.addText(item.title, {
      x,
      y: yBase + iconSize + (layout.iconTitleGap ?? 0.2),
      w: cardW,
      h: 0.4,
      fontSize: layout.titleFontSize ?? 15,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
      valign: "middle",
    });

    if (item.desc) {
      sl.addText(item.desc, {
        x: x + 0.15,
        y: yBase + iconSize + (layout.iconTitleGap ?? 0.2) + 0.5,
        w: cardW - 0.3,
        h: 1.2,
        fontSize: layout.descFontSize ?? 11,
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
