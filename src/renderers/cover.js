/** 封面页渲染器 */
import { addVisualSlot } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  const layout = s.layout?.cover || {};
  sl.background = { color: layout.backgroundColor || C.dark };

  addVisualSlot(
    sl,
    pres,
    s.backgroundImage,
    {
      x: layout.backgroundImageX ?? 0,
      y: layout.backgroundImageY ?? 0,
      w: layout.backgroundImageW ?? 10,
      h: layout.backgroundImageH ?? 5.625,
    },
    C,
    font,
    {
      fit: layout.backgroundImageFit || "cover",
      placeholderLabel: "BACKGROUND IMAGE",
      placeholderTone: "muted",
      unsupportedText: "Remote background image URLs are not supported directly",
    }
  );

  // 右侧大尺寸半透明装饰圆（视觉层次）
  sl.addShape(pres.shapes.OVAL, {
    x: layout.decoX ?? 6.8,
    y: layout.decoY ?? -1.5,
    w: layout.decoW ?? 5.0,
    h: layout.decoH ?? 7.5,
    fill: { color: C.accent, transparency: layout.decoTransparency ?? 88 },
  });

  // 左下小装饰圆
  sl.addShape(pres.shapes.OVAL, {
    x: layout.deco2X ?? -0.8,
    y: layout.deco2Y ?? 3.6,
    w: layout.deco2W ?? 2.0,
    h: layout.deco2H ?? 2.0,
    fill: { color: C.accent, transparency: layout.deco2Transparency ?? 92 },
  });

  // 顶部装饰条
  sl.addShape(pres.shapes.RECTANGLE, {
    x: layout.lineX ?? 1.0,
    y: layout.lineY ?? 0.0,
    w: layout.lineW ?? 8.0,
    h: layout.lineH ?? 0.05,
    fill: { color: layout.lineColor || C.accent },
  });

  addVisualSlot(
    sl,
    pres,
    s.heroImage,
    {
      x: layout.heroImageX ?? 6.15,
      y: layout.heroImageY ?? 0.9,
      w: layout.heroImageW ?? 2.75,
      h: layout.heroImageH ?? 3.5,
    },
    C,
    font,
    {
      placeholderLabel: "HERO IMAGE",
      fillColor: layout.heroPlaceholderFill || C.light,
      lineColor: layout.heroPlaceholderLine || C.secondary,
      labelColor: layout.heroPlaceholderLabelColor || C.gray,
      textColor: layout.heroPlaceholderTextColor || C.dark,
    }
  );

  sl.addText(s.title, {
    x: layout.titleX ?? 1.2,
    y: layout.titleY ?? 1.2,
    w: layout.titleW ?? 7.5,
    h: layout.titleH ?? 1.6,
    fontSize: layout.titleFontSize ?? 44,
    fontFace: font.title || "Arial",
    color: layout.titleColor || C.white,
    bold: layout.titleBold ?? true,
    align: layout.titleAlign || "left",
    valign: layout.titleValign || "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: layout.subtitleX ?? 1.2,
      y: layout.subtitleY ?? 2.9,
      w: layout.subtitleW ?? 7.5,
      h: layout.subtitleH ?? 0.7,
      fontSize: layout.subtitleFontSize ?? 18,
      fontFace: font.body || "Arial",
      color: layout.subtitleColor || C.secondary,
      align: layout.subtitleAlign || "left",
      valign: layout.subtitleValign || "middle",
    });
  }

  sl.addShape(pres.shapes.LINE, {
    x: layout.dividerX ?? 1.2,
    y: layout.dividerY ?? 3.9,
    w: layout.dividerW ?? 4.0,
    h: layout.dividerH ?? 0,
    line: { color: layout.dividerColor || C.accent, width: layout.dividerWidth ?? 4 },
  });

  if (s.footer) {
    sl.addText(s.footer, {
      x: layout.footerX ?? 1.2,
      y: layout.footerY ?? 4.4,
      w: layout.footerW ?? 7.5,
      h: layout.footerH ?? 0.5,
      fontSize: layout.footerFontSize ?? 12,
      fontFace: font.body || "Arial",
      color: layout.footerColor || C.gray,
      align: layout.footerAlign || "left",
    });
  }
}

export const type = "cover";
export { render };
