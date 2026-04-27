/** 尾页渲染器 */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  const layout = s.layout?.ending || {};
  sl.background = { color: layout.backgroundColor || C.dark };

  sl.addShape(pres.shapes.RECTANGLE, {
    x: layout.lineX ?? 0,
    y: layout.lineY ?? 0,
    w: layout.lineW ?? 10,
    h: layout.lineH ?? 0.06,
    fill: { color: layout.lineColor || C.accent },
  });

  sl.addText(s.title, {
    x: layout.titleX ?? 1,
    y: layout.titleY ?? 1.5,
    w: layout.titleW ?? 8,
    h: layout.titleH ?? 1.5,
    fontSize: layout.titleFontSize ?? 44,
    fontFace: font.title || "Arial",
    color: layout.titleColor || C.white,
    bold: layout.titleBold ?? true,
    align: layout.titleAlign || "center",
    valign: layout.titleValign || "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: layout.subtitleX ?? 1,
      y: layout.subtitleY ?? 3.0,
      w: layout.subtitleW ?? 8,
      h: layout.subtitleH ?? 0.8,
      fontSize: layout.subtitleFontSize ?? 16,
      fontFace: font.body || "Arial",
      color: layout.subtitleColor || C.secondary,
      align: layout.subtitleAlign || "center",
      valign: layout.subtitleValign || "middle",
    });
  }

  sl.addShape(pres.shapes.LINE, {
    x: layout.dividerX ?? 4,
    y: layout.dividerY ?? 4.0,
    w: layout.dividerW ?? 2,
    h: layout.dividerH ?? 0,
    line: { color: layout.dividerColor || C.accent, width: layout.dividerWidth ?? 2 },
  });

  if (s.contact) {
    sl.addText(s.contact, {
      x: layout.contactX ?? 1,
      y: layout.contactY ?? 4.5,
      w: layout.contactW ?? 8,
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
