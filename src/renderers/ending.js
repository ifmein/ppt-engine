/** 尾页渲染器 */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  const layout = s.layout?.ending || {};
  sl.background = { color: layout.backgroundColor || C.dark };

  // 大尺寸半透明装饰圆
  sl.addShape(pres.shapes.OVAL, {
    x: layout.decoX ?? 7.5,
    y: layout.decoY ?? -2.0,
    w: layout.decoW ?? 5.5,
    h: layout.decoH ?? 8.0,
    fill: { color: C.accent, transparency: layout.decoTransparency ?? 90 },
  });

  sl.addShape(pres.shapes.RECTANGLE, {
    x: layout.lineX ?? 2.5,
    y: layout.lineY ?? 0,
    w: layout.lineW ?? 5.0,
    h: layout.lineH ?? 0.05,
    fill: { color: layout.lineColor || C.accent },
  });

  sl.addText(s.title, {
    x: layout.titleX ?? 1.0,
    y: layout.titleY ?? 1.5,
    w: layout.titleW ?? 8.0,
    h: layout.titleH ?? 1.5,
    fontSize: layout.titleFontSize ?? 46,
    fontFace: font.title || "Arial",
    color: layout.titleColor || C.white,
    bold: layout.titleBold ?? true,
    align: layout.titleAlign || "center",
    valign: layout.titleValign || "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: layout.subtitleX ?? 1.0,
      y: layout.subtitleY ?? 3.1,
      w: layout.subtitleW ?? 8.0,
      h: layout.subtitleH ?? 0.7,
      fontSize: layout.subtitleFontSize ?? 16,
      fontFace: font.body || "Arial",
      color: layout.subtitleColor || C.secondary,
      align: layout.subtitleAlign || "center",
      valign: layout.subtitleValign || "middle",
    });
  }

  sl.addShape(pres.shapes.LINE, {
    x: layout.dividerX ?? 4.0,
    y: layout.dividerY ?? 4.1,
    w: layout.dividerW ?? 2.0,
    h: layout.dividerH ?? 0,
    line: { color: layout.dividerColor || C.accent, width: layout.dividerWidth ?? 3 },
  });

  if (s.contact) {
    sl.addText(s.contact, {
      x: layout.contactX ?? 1.0,
      y: layout.contactY ?? 4.5,
      w: layout.contactW ?? 8.0,
      h: layout.contactH ?? 0.5,
      fontSize: layout.contactFontSize ?? 11,
      fontFace: font.body || "Arial",
      color: layout.contactColor || C.gray,
      align: layout.contactAlign || "center",
    });
  }
}

export const type = "ending";
export { render };
