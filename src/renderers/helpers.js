/**
 * 共享渲染辅助函数
 */

function normalizeVisualBox(visual = {}, fallbackBox = {}) {
  return {
    x: visual.x ?? fallbackBox.x ?? 0,
    y: visual.y ?? fallbackBox.y ?? 0,
    w: visual.w ?? fallbackBox.w ?? 1,
    h: visual.h ?? fallbackBox.h ?? 1,
  };
}

function resolvePlaceholderToneStyle(tone, C) {
  switch ((tone || "").toLowerCase()) {
    case "info":
      return {
        fillColor: C.light,
        lineColor: C.accent,
        labelColor: C.accent,
        textColor: C.dark,
      };
    case "success":
      return {
        fillColor: C.light,
        lineColor: "16A34A",
        labelColor: "15803D",
        textColor: C.dark,
      };
    case "warning":
      return {
        fillColor: "FEF3C7",
        lineColor: "F59E0B",
        labelColor: "B45309",
        textColor: "78350F",
      };
    case "danger":
      return {
        fillColor: "FEE2E2",
        lineColor: "EF4444",
        labelColor: "B91C1C",
        textColor: "7F1D1D",
      };
    case "muted":
      return {
        fillColor: C.light,
        lineColor: C.muted,
        labelColor: C.gray,
        textColor: C.dark,
      };
    default:
      return {
        fillColor: C.light,
        lineColor: C.muted,
        labelColor: C.gray,
        textColor: C.dark,
      };
  }
}

function renderVisualPlaceholder(sl, pres, visual, box, C, font, opts = {}) {
  const tone = visual.placeholderTone || visual.tone || opts.placeholderTone;
  const toneStyle = resolvePlaceholderToneStyle(tone, C);
  const label = visual.placeholderLabel || visual.label || opts.placeholderLabel || "IMAGE PLACEHOLDER";
  const icon = visual.placeholderIcon || visual.icon || opts.placeholderIcon || "";
  const labelText = icon ? `${icon} ${label}` : label;
  const description =
    (typeof visual.placeholder === "string" && visual.placeholder.trim()) || opts.fallbackText || "Image unavailable";

  sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    rectRadius: 0.05,
    fill: { color: opts.fillColor || toneStyle.fillColor },
    line: { color: opts.lineColor || toneStyle.lineColor, width: opts.lineWidth ?? 0.8 },
  });

  sl.addText(labelText, {
    x: box.x + 0.16,
    y: box.y + 0.12,
    w: Math.max(0.4, box.w - 0.32),
    h: 0.22,
    fontSize: visual.placeholderLabelFontSize ?? 8,
    fontFace: font.body || "Arial",
    color: opts.labelColor || toneStyle.labelColor,
    bold: true,
    align: "left",
    valign: "middle",
    margin: 0,
  });

  sl.addText(description, {
    x: box.x + 0.16,
    y: box.y + 0.44,
    w: Math.max(0.4, box.w - 0.32),
    h: Math.max(0.3, box.h - 0.56),
    fontSize: visual.placeholderFontSize ?? opts.fontSize ?? 10.5,
    fontFace: font.body || "Arial",
    color: opts.textColor || toneStyle.textColor,
    align: "left",
    valign: "mid",
    margin: 0,
    breakLine: false,
    fit: "shrink",
    lineSpacingMultiple: 1.2,
  });
}

function addVisualSlot(sl, pres, visual, fallbackBox, C, font = {}, opts = {}) {
  if (!visual || typeof visual !== "object" || Array.isArray(visual)) return null;

  const box = normalizeVisualBox(visual, fallbackBox);
  const src = visual.path || visual.src;
  const fitType = (visual.fit || opts.fit || "").toLowerCase();
  const hasFitType = ["contain", "cover", "crop"].includes(fitType);
  const hasPlaceholder = typeof visual.placeholder === "string" && visual.placeholder.trim();
  const hasRemoteSrc = typeof src === "string" && /^https?:\/\//i.test(src);

  if (src && !hasRemoteSrc) {
    const imageOptions = { path: src, x: box.x, y: box.y, w: box.w, h: box.h };
    if (hasFitType) {
      imageOptions.sizing = {
        type: fitType,
        w: box.w,
        h: box.h,
      };
      if (fitType === "crop") {
        if (typeof visual.cropX === "number") imageOptions.sizing.x = visual.cropX;
        if (typeof visual.cropY === "number") imageOptions.sizing.y = visual.cropY;
      }
    }
    sl.addImage(imageOptions);
    return "image";
  }

  if (hasPlaceholder || hasRemoteSrc) {
    const fallbackText = hasPlaceholder
      ? visual.placeholder.trim()
      : opts.unsupportedText || `Remote image URLs are not supported directly\n${src}`;
    renderVisualPlaceholder(sl, pres, { ...visual, placeholder: fallbackText }, box, C, font, opts);
    return "placeholder";
  }

  return null;
}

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
      x: numberCfg.x ?? 0.35,
      y: numberCfg.y ?? 0.28,
      w: numberCfg.w ?? 0.55,
      h: numberCfg.h ?? 0.55,
      fontSize: numberCfg.fontSize ?? 18,
      fontFace: font.title || "Arial",
      color: numberCfg.color || C.accent,
      bold: numberCfg.bold ?? true,
      align: numberCfg.align || "center",
      valign: numberCfg.valign || "middle",
    });
    sl.addShape(pres.shapes.LINE, {
      x: numberCfg.lineX ?? 0.45,
      y: numberCfg.lineY ?? 0.88,
      w: numberCfg.lineW ?? 0.35,
      h: numberCfg.lineH ?? 0,
      line: { color: numberCfg.lineColor || C.accent, width: numberCfg.lineWidth ?? 2.5 },
    });
  }

  // 顶部装饰线（更精致的双线设计）
  if (lineCfg.show !== false) {
    sl.addShape(pres.shapes.RECTANGLE, {
      x: lineCfg.x ?? 0.5,
      y: lineCfg.y ?? 0.0,
      w: lineCfg.w ?? 9.0,
      h: lineCfg.h ?? 0.025,
      fill: { color: lineCfg.color || C.muted },
    });
  }

  sl.addText(slideDef.title, {
    x: titleCfg.x ?? 1.2,
    y: titleCfg.y ?? 0.18,
    w: titleCfg.w ?? 7.0,
    h: titleCfg.h ?? 0.55,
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
      y: subtitleCfg.y ?? 0.72,
      w: subtitleCfg.w ?? 7.0,
      h: subtitleCfg.h ?? 0.28,
      fontSize: subtitleCfg.fontSize ?? 10,
      fontFace: subtitleCfg.fontFace || font.body || "Arial",
      color: subtitleCfg.color || C.gray,
      align: subtitleCfg.align || "left",
      valign: subtitleCfg.valign || "middle",
    });
  }

  // 标题下的强调色条
  if (lineCfg.accentBar !== false) {
    sl.addShape(pres.shapes.RECTANGLE, {
      x: lineCfg.accentBarX ?? 1.2,
      y: lineCfg.accentBarY ?? 1.05,
      w: lineCfg.accentBarW ?? 1.2,
      h: lineCfg.accentBarH ?? 0.04,
      fill: { color: lineCfg.accentBarColor || C.accent },
    });
  }
}

/**
 * 统一卡片容器：ROUNDED_RECTANGLE + 左强调色条 + 阴影
 * @returns {{ x: number, y: number, w: number, h: number }} 内容安全区坐标
 */
function addCard(sl, pres, opts) {
  const { x, y, w, h, fillColor, accentColor, shadow } = opts;

  // 卡片主体
  sl.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x,
    y,
    w,
    h,
    rectRadius: opts.rectRadius ?? 0.06,
    fill: { color: fillColor || "FFFFFF" },
    shadow: shadow || {
      type: "outer",
      color: "000000",
      blur: 8,
      offset: 3,
      angle: 135,
      opacity: 0.1,
    },
  });

  // 左侧强调色条
  if (accentColor) {
    sl.addShape(pres.shapes.RECTANGLE, {
      x,
      y: y + (opts.accentBarInsetY ?? 0.2),
      w: opts.accentBarW ?? 0.05,
      h: h - (opts.accentBarInsetY ?? 0.2) * 2,
      fill: { color: accentColor },
    });
  }

  return {
    x: x + (opts.contentInsetX ?? 0.25),
    y: y + (opts.contentInsetY ?? 0.18),
    w: w - (opts.contentInsetX ?? 0.25) * 2,
    h: h - (opts.contentInsetY ?? 0.18) * 2,
  };
}

/**
 * 精致的顶部装饰条
 */
function addAccentBar(sl, pres, C, x, y, w, h) {
  sl.addShape(pres.shapes.RECTANGLE, {
    x: x ?? 0,
    y: y ?? 0,
    w: w ?? 10,
    h: h ?? 0.05,
    fill: { color: C.accent },
  });
}

export { addSlideMeta, addCard, addAccentBar, addVisualSlot };
