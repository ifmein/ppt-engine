import { describe, it, expect } from "bun:test";
import { validate } from "../src/validate.js";

const ALL_TYPES = ["cover", "toc", "kpi", "chart", "cards", "table", "columns", "transition", "timeline", "content", "ending"];

describe("validate", () => {
  it("有效文档通过校验", () => {
    const doc = { meta: { title: "测试" }, slides: [{ type: "cover", title: "封面" }] };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(true);
    expect(errors).toHaveLength(0);
  });

  it("缺少 meta 报错", () => {
    const doc = { slides: [{ type: "cover", title: "封面" }] };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes("meta"))).toBe(true);
  });

  it("缺少 slides 报错", () => {
    const doc = { meta: { title: "测试" } };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes("slides"))).toBe(true);
  });

  it("未知 type 报错并列出可用类型", () => {
    const doc = { meta: { title: "测试" }, slides: [{ type: "unknown-xyz", title: "X" }] };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    const err = errors.find((e) => e.includes("unknown-xyz"));
    expect(err).toBeDefined();
    expect(err).toContain("cover"); // 提示包含可用类型
  });

  it("空 slides 数组产生警告而不是错误", () => {
    const doc = { meta: { title: "测试" }, slides: [] };
    const { valid, warnings } = validate(doc, ALL_TYPES);
    expect(valid).toBe(true);
    expect(warnings.some((w) => w.includes("空"))).toBe(true);
  });

  it("hideMeta 必须是布尔值", () => {
    const doc = {
      meta: { title: "测试" },
      slides: [{ type: "content", title: "T", hideMeta: "yes" }],
    };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes("hideMeta"))).toBe(true);
  });

  it("layout 必须是对象", () => {
    const doc = {
      meta: { title: "测试" },
      slides: [{ type: "content", title: "T", layout: "invalid" }],
    };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes("layout"))).toBe(true);
  });

  it("content.image 支持 placeholder 作为图片替代", () => {
    const doc = {
      meta: { title: "测试" },
      slides: [
        {
          type: "content",
          title: "T",
          image: { placeholder: "此处预期是一张架构图" },
        },
      ],
    };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(true);
    expect(errors).toHaveLength(0);
  });

  it("heroImage 至少需要 path src placeholder 之一", () => {
    const doc = {
      meta: { title: "测试" },
      slides: [{ type: "cover", title: "封面", heroImage: {} }],
    };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes("heroImage") && e.includes("placeholder"))).toBe(true);
  });

  it("image.placeholder 必须是非空字符串", () => {
    const doc = {
      meta: { title: "测试" },
      slides: [{ type: "content", title: "T", image: { placeholder: "" } }],
    };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes("image.placeholder"))).toBe(true);
  });

  it("cover.backgroundImage 支持 placeholder", () => {
    const doc = {
      meta: { title: "测试" },
      slides: [{ type: "cover", title: "封面", backgroundImage: { placeholder: "背景图待补" } }],
    };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(true);
    expect(errors).toHaveLength(0);
  });

  it("image.fit 仅支持 contain/cover/crop", () => {
    const doc = {
      meta: { title: "测试" },
      slides: [{ type: "content", title: "T", image: { path: "./a.png", fit: "stretch" } }],
    };
    const { valid, errors } = validate(doc, ALL_TYPES);
    expect(valid).toBe(false);
    expect(errors.some((e) => e.includes("image.fit"))).toBe(true);
  });
});
