import { describe, it, expect } from "bun:test";
import { mkdtempSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { resolveTheme, PALETTES } from "../src/theme/index.js";

describe("resolveTheme", () => {
  it("无 theme 配置时返回默认 preset", () => {
    const C = resolveTheme(undefined);
    expect(C.primary).toBe(PALETTES["midnight-executive"].primary);
  });

  it("preset 名称正确时返回对应配色", () => {
    const C = resolveTheme({ preset: "forest-moss" });
    expect(C.primary).toBe(PALETTES["forest-moss"].primary);
  });

  it("preset + colors 覆盖：手写颜色优先", () => {
    const C = resolveTheme({ preset: "midnight-executive", colors: { primary: "FF0000" } });
    expect(C.primary).toBe("FF0000");
    // 未覆盖字段继承 preset
    expect(C.white).toBe("FFFFFF");
  });

  it("仅 colors 时：返回手写配色", () => {
    const C = resolveTheme({ colors: { primary: "AABBCC" } });
    expect(C.primary).toBe("AABBCC");
  });

  it("未知 preset 时 fallback 到默认", () => {
    const C = resolveTheme({ preset: "non-existent-theme" });
    expect(C.primary).toBe(PALETTES["midnight-executive"].primary);
  });

  it("显式 themeFile 优先于 preset", () => {
    const dir = mkdtempSync(join(tmpdir(), "ppt-engine-theme-"));
    const themeFile = join(dir, "my-theme.yaml");
    writeFileSync(
      themeFile,
      [
        'primary: "112233"',
        'secondary: "445566"',
        'accent: "778899"',
        'white: "FFFFFF"',
        'dark: "000000"',
        'gray: "999999"',
        'light: "EEEEEE"',
        'muted: "DDDDDD"',
      ].join("\n")
    );

    const C = resolveTheme({ preset: "forest-moss" }, process.cwd(), themeFile);
    expect(C.primary).toBe("112233");
  });
});
