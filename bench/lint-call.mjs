import { noModuleMockingRule } from "../tools/oxlint/anti-slop/rules/no-module-mocking.ts";
import { noReflectGetRule } from "../tools/oxlint/anti-slop/rules/no-reflect-get.ts";
import { noReflectApplyRule } from "../tools/oxlint/anti-slop/rules/no-reflect-apply.ts";

// Supply just the ESTree and scope fields consumed by the three call visitors.
export function reports(method, syntax, global) {
  const rule =
    method === "get"
      ? noReflectGetRule
      : method === "apply"
        ? noReflectApplyRule
        : noModuleMockingRule;
  const name =
    method === "get" || method === "apply"
      ? "Reflect"
      : method === "unstable_mockModule"
        ? "jest"
        : "vi";
  const key = syntax === "unrelated" ? "other" : method;
  const dynamic = syntax === "dynamic";
  const property =
    syntax === "dot"
      ? { type: "Identifier", name: key }
      : syntax === "quoted"
        ? { type: "Literal", value: key }
        : {
            type: "TemplateLiteral",
            expressions: dynamic ? [{ type: "Identifier", name: "suffix" }] : [],
            quasis: (dynamic ? [key, ""] : [key]).map((value) => ({
              type: "TemplateElement",
              value: { cooked: value, raw: value },
            })),
          };
  let reported = false;
  const visitor = rule.createOnce({
    sourceCode: {
      isGlobalReference: () => global,
      getScope: () => ({ set: new Map([[name, { defs: [{ type: "Variable" }] }]]), upper: null }),
    },
    report: () => {
      reported = true;
    },
  });
  visitor.CallExpression({
    type: "CallExpression",
    callee: {
      type: "MemberExpression",
      object: { type: "Identifier", name },
      computed: syntax !== "dot",
      property,
    },
  });
  return reported;
}
