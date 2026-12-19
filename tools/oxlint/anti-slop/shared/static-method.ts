import type { ESTree } from "@oxlint/plugins";

/** Only literal keys have a known value without evaluating an expression. */
export function staticMethodName(callee: ESTree.MemberExpression): string | null {
  const property = callee.property;
  if (!callee.computed) return property.type === "Identifier" ? property.name : null;
  if (property.type === "Literal" && typeof property.value === "string") return property.value;
  if (property.type === "TemplateLiteral" && property.expressions.length === 0) {
    return property.quasis[0].value.cooked;
  }
  return null;
}
