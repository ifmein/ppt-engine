/** 数据表格渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.table || {};
  const text = layout.text || {};

  const headerOpts = {
    fill: { color: C.primary },
    color: C.white,
    bold: true,
    fontSize: text.headerFontSize ?? 12,
    fontFace: font.title || "Arial",
    align: "center",
    valign: "middle",
  };

  const cellOpts = {
    fontSize: text.cellFontSize ?? 11,
    fontFace: font.body || "Arial",
    color: C.dark,
    align: "center",
    valign: "middle",
    border: { pt: 0.4, color: C.muted },
  };

  const altFill = { fill: { color: C.light } };

  // 表头行
  const headerRow = (s.headers || []).map((h) => ({ text: h, options: { ...headerOpts } }));

  // 数据行（斑马纹 — 交替行颜色差异更柔和）
  const dataRows = (s.rows || []).map((row, i) => {
    const isAlt = i % 2 === 1;
    return row.map((cell, j) => ({
      text: String(cell),
      options: {
        ...cellOpts,
        ...(isAlt ? altFill : { fill: { color: C.white } }),
        ...(j === 0 ? { bold: true, align: "left" } : {}),
      },
    }));
  });

  // 合计行 — 浅色 primaryLight 背景 + 加粗
  const allRows = [headerRow, ...dataRows];
  if (s.footer) {
    const footerRow = s.footer.map((cell, j) => ({
      text: String(cell),
      options: {
        ...cellOpts,
        bold: true,
        color: C.primary,
        fill: { color: C.primaryLight },
        border: { pt: 0.6, color: C.accent },
        ...(j === 0 ? { align: "left" } : {}),
      },
    }));
    allRows.push(footerRow);
  }

  const totalCols = (s.headers || []).length || 4;
  const tableW = layout.w ?? 8.8;
  const defaultColW = tableW / totalCols;
  const colW = s.col_widths ? s.col_widths : Array(totalCols).fill(defaultColW);
  const rowH = [
    layout.headerRowH ?? 0.48,
    ...Array(dataRows.length).fill(layout.dataRowH ?? 0.42),
    ...(s.footer ? [layout.footerRowH ?? 0.48] : []),
  ];

  sl.addTable(allRows, {
    x: layout.x ?? 0.6,
    y: layout.y ?? (s.hideMeta ? 0.8 : 1.75),
    w: tableW,
    colW,
    rowH,
    border: { pt: 0.4, color: C.muted },
  });
}

export const type = "table";
export { render };
