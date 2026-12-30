// Public pages ship only the translations they use (lib/public-messages.ts). This walks the imports of every
// public page and of the site-wide widgets and fails if one of them reads a namespace that is left out, because
// the visitor would then see the key instead of the text. Run: npm run seo:messages
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");
const listFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : /\.tsx?$/.test(name) ? [path] : [];
  });

function resolveImport(from, request) {
  const base = request.startsWith("@/") ? join(ROOT, request.slice(2)) : request.startsWith(".") ? join(dirname(from), request) : null;
  if (!base) return null;
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")].find(
    (path) => existsSync(path) && statSync(path).isFile() && /\.tsx?$/.test(path),
  );
}

const queue = [
  ...listFiles(join(ROOT, "app/[locale]/(public)")),
  join(ROOT, "components/providers/AppProviders.tsx"),
];
const seen = new Set();
const used = new Map();
while (queue.length) {
  const file = queue.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  const source = readFileSync(file, "utf8");
  for (const [, request] of source.matchAll(/(?:from\s+|import\(\s*|import\s+)["']([^"']+)["']/g)) {
    const target = resolveImport(file, request);
    if (target) queue.push(target);
  }
  for (const [, namespace] of source.matchAll(/(?:useTranslations|getTranslations)\(\s*["']([\w]+)/g)) {
    if (!used.has(namespace)) used.set(namespace, file.slice(ROOT.length + 1));
  }
}

const config = readFileSync(join(ROOT, "lib/public-messages.ts"), "utf8");
const excluded = [...config.slice(config.indexOf("= ["), config.indexOf("] as const")).matchAll(/"([^"]+)"/g)].map((match) => match[1]);
const all = Object.keys(JSON.parse(readFileSync(join(ROOT, "messages/ar.json"), "utf8")));
const broken = excluded.filter((name) => used.has(name));

console.log(`${seen.size} files, ${used.size} namespaces used on public pages, ${excluded.length} left out`);
console.log("could also be left out:", all.filter((name) => !used.has(name) && !excluded.includes(name)).join(", ") || "none");
for (const name of broken) console.error(`FAIL ${name} is left out but used by ${used.get(name)}`);
process.exit(broken.length ? 1 : 0);
