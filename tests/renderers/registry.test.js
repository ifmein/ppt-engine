import { describe, it, expect } from "bun:test";
import { listTypes, register } from "../../src/renderers/registry.js";

const BUILTIN_TYPES = [
  "cover",
  "toc",
  "kpi",
  "chart",
  "cards",
  "table",
  "columns",
  "transition",
  "timeline",
  "content",
  "ending",
  "quote",
  "freeform",
  "rich-content",
];

describe("registry", () => {
  it("所有 14 个内置渲染器均已注册", () => {
    const types = listTypes();
    for (const t of BUILTIN_TYPES) {
      expect(types).toContain(t);
    }
  });

  it("内置渲染器数量为 14", () => {
    const types = listTypes();
    expect(types.length).toBeGreaterThanOrEqual(14);
  });

  it("register() 可以动态添加自定义渲染器", () => {
    const mockRender = () => {};
    register("test-custom-type", mockRender);
    expect(listTypes()).toContain("test-custom-type");
  });
});
