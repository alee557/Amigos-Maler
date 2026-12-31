import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { parse } from "@babel/parser";
import { translateMessage } from "../src/lib/i18n.js";
import { translateAdminText } from "../src/lib/adminTranslations.js";

const root = new URL("../src/", import.meta.url).pathname;
const files = [];
function visit(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) visit(path);
    else if (/\.[cm]?[jt]sx?$/.test(entry.name)) files.push(path);
  }
}
visit(root);

const missing = new Map();
const includeStatic = process.argv.includes("--static");
for (const file of files) {
  let ast;
  try {
    ast = parse(readFileSync(file, "utf8"), { sourceType: "unambiguous", plugins: ["jsx", "typescript"] });
  } catch {
    continue;
  }
  const stack = [ast];
  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node !== "object") continue;
    let value;
    if (node.type === "CallExpression" && node.callee?.name === "t" && node.arguments?.[0]?.type === "StringLiteral") value = node.arguments[0].value;
    if (includeStatic && !relative(root, file).startsWith("app/api/") && node.type === "JSXText") value = node.value.trim();
    if (includeStatic && !relative(root, file).startsWith("app/api/") && node.type === "JSXAttribute" && ["aria-label", "title", "placeholder", "alt"].includes(node.name?.name) && node.value?.type === "StringLiteral") value = node.value.value;
    const isAdmin = /^(app\/admin\/|components\/admin\/)/.test(relative(root, file));
    const translate = isAdmin ? translateAdminText : translateMessage;
    if (value && /\b[a-z]{3,}\b/i.test(value) && translate(value, "de") === value && (isAdmin || translate(value, "es") === value) && !/[äöüß]/i.test(value)) {
      const source = `${relative(root, file)}:${node.loc.start.line}`;
      if (!missing.has(value)) missing.set(value, []);
      missing.get(value).push(source);
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) stack.push(...value);
      else if (value && typeof value === "object") stack.push(value);
    }
  }
}
for (const [text, locations] of missing) console.log(`${locations[0]}\t${text}`);
console.log(`Untranslated strings: ${missing.size}`);
