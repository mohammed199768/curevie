// Reads every page in the sitemap the way a search engine does (HTML only, no JavaScript) and fails on what
// would hurt search. Usage: npm run seo:check -- http://localhost:3002   (default: the live site)
const PUBLIC_ORIGIN = "https://www.curevie.net";
const base = (process.argv[2] ?? PUBLIC_ORIGIN).replace(/\/$/, "");
const problems = [];
const fail = (path, message) => problems.push(`${path}: ${message}`);
const load = async (path) => {
  const response = await fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
  return { status: response.status, headers: response.headers, body: await response.text() };
};
const decode = (text) =>
  text.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const attribute = (tag, name) => decode(tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1] ?? "");
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? [];

const sitemap = (await load("/sitemap.xml")).body;
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(decode(url)).pathname);
if (paths.length < 60) fail("/sitemap.xml", `only ${paths.length} addresses`);
if (!/^sitemap:/im.test((await load("/robots.txt")).body)) fail("/robots.txt", "does not name the sitemap");

const titles = new Map();
const linked = new Set();
async function checkPage(path) {
  const { status, headers, body } = await load(path);
  if (status !== 200) return fail(path, `answers ${status}`);
  if (/no-store/.test(headers.get("cache-control") ?? "")) fail(path, "built again on every visit instead of kept");
  const html = body.replace(/<(script|style|template)\b(?![^>]*ld\+json)[\s\S]*?<\/\1>/gi, "");
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  const metas = tags(html, "meta");
  const meta = (name) => metas.filter((tag) => attribute(tag, "name") === name).map((tag) => attribute(tag, "content"));
  const links = tags(html, "link");

  if (!title) fail(path, "no title");
  else if (titles.has(title)) fail(path, `same title as ${titles.get(title)}`);
  titles.set(title, path);
  if (meta("description").length !== 1 || !meta("description")[0]) fail(path, "needs exactly one description");
  if (/noindex/i.test(`${meta("robots")} ${headers.get("x-robots-tag") ?? ""}`)) fail(path, "in the sitemap but noindex");
  const canonical = links.filter((tag) => attribute(tag, "rel") === "canonical").map((tag) => attribute(tag, "href"));
  if (canonical.length !== 1 || canonical[0] !== PUBLIC_ORIGIN + path) fail(path, `canonical is ${canonical.join(", ") || "missing"}`);
  const languages = links.filter((tag) => attribute(tag, "rel") === "alternate").map((tag) => attribute(tag, "hrefLang")).filter(Boolean);
  for (const language of ["ar", "en", "x-default"]) if (!languages.includes(language)) fail(path, `no hreflang ${language}`);
  const locale = path.split("/")[1];
  if (attribute(tags(html, "html")[0] ?? "", "lang") !== locale) fail(path, "wrong html lang");
  const headings = tags(html, "h1").length;
  if (headings !== 1) fail(path, `${headings} h1 headings`);
  for (const image of tags(html, "img")) if (!/\salt=/.test(image)) fail(path, "image without alt");
  for (const [, json] of body.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch {
      fail(path, "broken structured data");
    }
  }
  for (const tag of tags(html, "a")) {
    const href = attribute(tag, "href");
    if (href.startsWith("/")) linked.add(href.split(/[?#]/)[0]);
  }
}

const queue = [...paths];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await checkPage(queue.pop()); }));
for (const path of paths) if (!linked.has(path)) fail(path, "no other page links to it");

const others = [...linked].filter((path) => !paths.includes(path));
await Promise.all(others.map(async (path) => {
  const { status } = await load(path);
  if (status >= 400) fail(path, `linked but answers ${status}`);
}));
for (const path of ["/ar/no-such-page", "/ar/services/no-such-service", "/ar/services/home-nursing/no-such-topic", "/ar/health-library/no-such-article"]) {
  const { status } = await load(path);
  if (status !== 404) fail(path, `should answer 404, answers ${status}`);
}

for (const problem of problems) console.error(`FAIL ${problem}`);
console.log(`${paths.length} sitemap pages and ${others.length} other links read from ${base}: ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
