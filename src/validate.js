/**
 * YAML 内容校验模块
 * 校验 meta / slides 必填字段，提供友好报错
 */

const REQUIRED_META_FIELDS = ["title"];
const VALID_LAYOUTS = ["LAYOUT_16x9", "LAYOUT_4x3", "LAYOUT_WIDE"];

function validateVisualField(slide, idx, fieldName, errors) {
  const value = slide[fieldName];
  if (value === undefined) return;

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(`slides[${idx}]: ${fieldName} 必须是对象`);
    return;
  }

  const hasPath = typeof value.path === "string" && value.path.trim();
  const hasSrc = typeof value.src === "string" && value.src.trim();
  const hasPlaceholder = typeof value.placeholder === "string" && value.placeholder.trim();

  if (!hasPath && !hasSrc && !hasPlaceholder) {
    errors.push(`slides[${idx}]: ${fieldName} 至少需要 path、src、placeholder 之一`);
  }

  if (value.path !== undefined && typeof value.path !== "string") {
    errors.push(`slides[${idx}]: ${fieldName}.path 必须是字符串`);
  }

  if (value.src !== undefined && typeof value.src !== "string") {
    errors.push(`slides[${idx}]: ${fieldName}.src 必须是字符串`);
  }

  if (value.placeholder !== undefined) {
    if (typeof value.placeholder !== "string" || !value.placeholder.trim()) {
      errors.push(`slides[${idx}]: ${fieldName}.placeholder 必须是非空字符串`);
    }
  }

  for (const key of ["x", "y", "w", "h"]) {
    if (value[key] !== undefined && typeof value[key] !== "number") {
      errors.push(`slides[${idx}]: ${fieldName}.${key} 必须是数值`);
    }
  }

  if (value.fit !== undefined) {
    if (typeof value.fit !== "string" || !["contain", "cover", "crop"].includes(value.fit)) {
      errors.push(`slides[${idx}]: ${fieldName}.fit 仅支持 contain/cover/crop`);
    }
  }

  if (value.cropX !== undefined && typeof value.cropX !== "number") {
    errors.push(`slides[${idx}]: ${fieldName}.cropX 必须是数值`);
  }
  if (value.cropY !== undefined && typeof value.cropY !== "number") {
    errors.push(`slides[${idx}]: ${fieldName}.cropY 必须是数值`);
  }

  for (const key of ["placeholderLabel", "placeholderTone", "placeholderIcon", "label", "tone", "icon"]) {
    if (value[key] !== undefined && typeof value[key] !== "string") {
      errors.push(`slides[${idx}]: ${fieldName}.${key} 必须是字符串`);
    }
  }
}

/**
 * 校验文档结构
 * @param {object} doc - 解析后的 YAML 对象
 * @param {string[]} registeredTypes - 已注册的 slide 类型列表
 * @param {object} opts
 * @param {boolean} [opts.strict=false] - strict 模式下校验失败抛出错误，否则仅 warn
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
function validate(doc, registeredTypes = [], _opts = {}) {
  const errors = [];
  const warnings = [];

  // 1. 顶层字段
  if (!doc || typeof doc !== "object") {
    errors.push("YAML 根节点必须是一个对象");
    return { valid: false, errors, warnings };
  }

  if (!doc.meta) {
    errors.push("缺少必填字段: meta");
  } else {
    for (const field of REQUIRED_META_FIELDS) {
      if (!doc.meta[field]) {
        errors.push(`meta.${field} 不能为空`);
      }
    }
    if (doc.meta.layout && !VALID_LAYOUTS.includes(doc.meta.layout)) {
      warnings.push(`meta.layout "${doc.meta.layout}" 不在支持列表中，有效值: ${VALID_LAYOUTS.join(", ")}`);
    }
  }

  if (!doc.slides) {
    errors.push("缺少必填字段: slides");
  } else if (!Array.isArray(doc.slides)) {
    errors.push("slides 必须是数组");
  } else if (doc.slides.length === 0) {
    warnings.push("slides 数组为空，不会生成任何幻灯片");
  } else {
    // 2. 逐页校验
    doc.slides.forEach((slide, i) => {
      const idx = i + 1;
      if (!slide || typeof slide !== "object") {
        errors.push(`slides[${idx}]: 必须是对象`);
        return;
      }
      if (!slide.type) {
        errors.push(`slides[${idx}]: 缺少必填字段 type`);
        return;
      }
      if (registeredTypes.length > 0 && !registeredTypes.includes(slide.type)) {
        errors.push(`slides[${idx}]: 未知 type "${slide.type}"，已注册类型: ${registeredTypes.join(", ")}`);
      }

      if (slide.hideMeta !== undefined && typeof slide.hideMeta !== "boolean") {
        errors.push(`slides[${idx}]: hideMeta 必须是布尔值`);
      }

      if (
        slide.layout !== undefined &&
        (typeof slide.layout !== "object" || slide.layout === null || Array.isArray(slide.layout))
      ) {
        errors.push(`slides[${idx}]: layout 必须是对象`);
      }

      validateVisualField(slide, idx, "heroImage", errors);
      validateVisualField(slide, idx, "backgroundImage", errors);
      validateVisualField(slide, idx, "image", errors);
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export { validate };
