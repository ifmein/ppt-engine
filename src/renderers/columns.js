/** 多列内容渲染器 */
import { addSlideMeta, addVisualSlot } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.columns || {};
  const cols = s.columns || 3;
  const gapX = layout.gapX ?? 0.4;
  const cardW = layout.cardW ?? (9 - (cols - 1) * gapX) / cols;
  const startX = layout.startX ?? (10 - (cardW * cols + gapX * (cols - 1))) / 2;
  const yBase = layout.yBase ?? (s.hideMeta ? 0.9 : 1.8);
  const iconSize = layout.iconSize ?? 0.9;

  (s.items || []).forEach((item, i) => {
    const x = startX + i * (cardW + gapX);

    // 图标圆圈或图片 — 二选一
    const hasItemImage = !!(
      item.image &&
      typeof item.image === "object" &&
      !Array.isArray(item.image) &&
      (item.image.path || item.image.src || item.image.placeholder)
    );
    if (hasItemImage) {
      addVisualSlot(
        sl,
        pres,
        item.image,
        {
          x: x + cardW / 2 - iconSize / 2,
          y: yBase,
          w: layout.itemImageW ?? iconSize,
          h: layout.itemImageH ?? iconSize,
        },
        C,
        font,
        { placeholderLabel: "IMG", fontSize: 8 }
      );
    } else if (item.icon) {
      sl.addShape(pres.shapes.OVAL, {
        x: x + cardW / 2 - iconSize / 2,
        y: yBase,
        w: iconSize,
        h: iconSize,
        fill: { color: C.light },
        shadow: { type: "outer", color: C.shadowColor, blur: 6, offset: 2, angle: 135, opacity: 0.08 },
      });
      sl.addText(item.icon, {
        x: x + cardW / 2 - iconSize / 2,
        y: yBase,
        w: iconSize,
        h: iconSize,
        fontSize: layout.iconFontSize ?? 26,
        align: "center",
        valign: "middle",
      });
    }

    // 列间分隔线
    if (i > 0 && (layout.showDividers ?? false)) {
      const divX = startX + i * (cardW + gapX) - gapX / 2;
      sl.addShape(pres.shapes.LINE, {
        x: divX,
        y: yBase,
        w: 0,
        h: 3.0,
        line: { color: C.muted, width: 0.6 },
      });
    }

    sl.addText(item.title, {
      x,
      y: yBase + iconSize + (layout.iconTitleGap ?? 0.25),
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
        x: x + 0.2,
        y: yBase + iconSize + (layout.iconTitleGap ?? 0.25) + 0.5,
        w: cardW - 0.4,
        h: 1.4,
        fontSize: layout.descFontSize ?? 11,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "center",
        valign: "top",
        lineSpacingMultiple: 1.45,
      });
    }
  });
}

export const type = "columns";
export { render };
