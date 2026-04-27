/** 数据表格渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const headerOpts = {
    fill: { color: C.primary },
    color: C.white,
    bold: true,
    fontSize: 12,
    fontFace: font.title || "Arial",
    align: "center",
    valign: "middle",
  };

  const cellOpts = {
    fontSize: 11,
    fontFace: font.body || "Arial",
    color: "333333",
    align: "center",
    valign: "middle",
    border: { pt: 0.5, color: C.muted },
  };

  const altFill = { fill: { color: C.light } };

  // 表头行
  const headerRow = (s.headers || []).map((h) => ({ text: h, options: { ...headerOpts } }));

  // 数据行（斑马纹）
  const dataRows = (s.rows || []).map((row, i) => {
    const isAlt = i % 2 === 1;
    return row.map((cell, j) => ({
      text: String(cell),
      options: {
        ...cellOpts,
        ...(isAlt ? altFill : {}),
        ...(j === 0 ? { bold: true, align: "left" } : {}),
      },
    }));
  });

  // 合计行
  let allRows = [headerRow, ...dataRows];
  if (s.footer) {
    const footerRow = s.footer.map((cell, j) => ({
      text: String(cell),
      options: {
        ...cellOpts,
        bold: true,
        color: C.primary,
        fill: { color: "DFE6F0" },
        ...(j === 0 ? { align: "left" } : {}),
      },
    }));
    allRows.push(footerRow);
  }

  const totalCols = (s.headers || []).length || 4;
  const tableW = 8.4;
  const defaultColW = tableW / totalCols;
  const colW = s.col_widths ? s.col_widths : Array(totalCols).fill(defaultColW);

  sl.addTable(allRows, {
    x: 0.8,
    y: 1.8,
    w: tableW,
    colW,
    rowH: [0.45, ...Array(dataRows.length).fill(0.45), ...(s.footer ? [0.5] : [])],
    border: { pt: 0.5, color: C.muted },
  });
}

export const type = "table";
export { render };
