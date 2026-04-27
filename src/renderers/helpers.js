/**
 * 在幻灯片顶部添加标题、副标题、装饰条
 */
function addSlideMeta(sl, pres, slideDef, C, font) {
  if (slideDef.hideMeta === true) return;

  const header = slideDef.layout?.meta || slideDef.layout?.header || slideDef.layout || {};
  const lineCfg = header.line || {};
  const titleCfg = header.title || {};
  const subtitleCfg = header.subtitle || {};
  const numberCfg = header.number || {};

  const num = slideDef._num || "";
  if (num && numberCfg.show !== false) {
    sl.addText(num, {
      x: numberCfg.x ?? 0.3,
      y: numberCfg.y ?? 0.3,
      w: numberCfg.w ?? 0.6,
      h: numberCfg.h ?? 0.6,
      fontSize: numberCfg.fontSize ?? 20,
      fontFace: font.title || "Arial",
      color: numberCfg.color || C.primary,
      bold: numberCfg.bold ?? true,
      align: numberCfg.align || "center",
      valign: numberCfg.valign || "middle",
    });
    sl.addShape(pres.shapes.LINE, {
      x: numberCfg.lineX ?? 0.4,
      y: numberCfg.lineY ?? 0.9,
      w: numberCfg.lineW ?? 0.4,
      h: numberCfg.lineH ?? 0,
      line: { color: numberCfg.lineColor || C.accent, width: numberCfg.lineWidth ?? 2 },
    });
  }

  // 顶部装饰线
  if (lineCfg.show !== false) {
    sl.addShape(pres.shapes.RECTANGLE, {
      x: lineCfg.x ?? 0,
      y: lineCfg.y ?? 0,
      w: lineCfg.w ?? 10,
      h: lineCfg.h ?? 0.04,
      fill: { color: lineCfg.color || C.primary },
    });
  }

  sl.addText(slideDef.title, {
    x: titleCfg.x ?? 1.2,
    y: titleCfg.y ?? 0.2,
    w: titleCfg.w ?? 7,
    h: titleCfg.h ?? 0.6,
    fontSize: titleCfg.fontSize ?? 22,
    fontFace: titleCfg.fontFace || font.title || "Arial",
    color: titleCfg.color || C.primary,
    bold: titleCfg.bold ?? true,
    align: titleCfg.align || "left",
    valign: titleCfg.valign || "middle",
  });

  if (slideDef.subtitle) {
    sl.addText(slideDef.subtitle, {
      x: subtitleCfg.x ?? 1.2,
      y: subtitleCfg.y ?? 0.75,
      w: subtitleCfg.w ?? 7,
      h: subtitleCfg.h ?? 0.3,
      fontSize: subtitleCfg.fontSize ?? 11,
      fontFace: subtitleCfg.fontFace || font.body || "Arial",
      color: subtitleCfg.color || C.gray,
      align: subtitleCfg.align || "left",
      valign: subtitleCfg.valign || "middle",
    });
  }
}

export { addSlideMeta };
