/** 封面页渲染器 */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  const layout = s.layout?.cover || {};
  sl.background = { color: layout.backgroundColor || C.dark };

  // 顶部装饰条
  sl.addShape(pres.shapes.RECTANGLE, {
    x: layout.lineX ?? 0,
    y: layout.lineY ?? 0,
    w: layout.lineW ?? 10,
    h: layout.lineH ?? 0.06,
    fill: { color: layout.lineColor || C.accent },
  });

  sl.addText(s.title, {
    x: layout.titleX ?? 1,
    y: layout.titleY ?? 1.2,
    w: layout.titleW ?? 8,
    h: layout.titleH ?? 1.5,
    fontSize: layout.titleFontSize ?? 40,
    fontFace: font.title || "Arial",
    color: layout.titleColor || C.white,
    bold: layout.titleBold ?? true,
    align: layout.titleAlign || "left",
    valign: layout.titleValign || "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: layout.subtitleX ?? 1,
      y: layout.subtitleY ?? 2.8,
      w: layout.subtitleW ?? 8,
      h: layout.subtitleH ?? 0.8,
      fontSize: layout.subtitleFontSize ?? 18,
      fontFace: font.body || "Arial",
      color: layout.subtitleColor || C.secondary,
      align: layout.subtitleAlign || "left",
      valign: layout.subtitleValign || "middle",
    });
  }

  sl.addShape(pres.shapes.LINE, {
    x: layout.dividerX ?? 1,
    y: layout.dividerY ?? 3.8,
    w: layout.dividerW ?? 3,
    h: layout.dividerH ?? 0,
    line: { color: layout.dividerColor || C.accent, width: layout.dividerWidth ?? 3 },
  });

  if (s.footer) {
    sl.addText(s.footer, {
      x: layout.footerX ?? 1,
      y: layout.footerY ?? 4.5,
      w: layout.footerW ?? 8,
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
