// Has f1-stories.gr changed since Ghost Car copied its nav, palette and logo? Ghost Car is hosted separately and
// copies these (see docs/race-desk.md), so this is how drift gets noticed. Needs network.
// Usage: npm run check:site   (exit code 1 when something changed)
import { createHash } from "node:crypto";
import { manifest, validateTokens } from "./design-tokens.mjs";
import { readFile } from "node:fs/promises";
import { NAV_LINKS, RACE_DESK_LINKS, SITE } from "../src/app/siteNav.js";

const RAW = "https://raw.githubusercontent.com/georgiosbalatzis/f1StoriesPage/main";

// Offline local UI validation precedes the separate upstream drift check.
validateTokens();
const PALETTE = manifest.themes;

const text = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
};
const problems = [];

// 1. Canonical nav links (desktop list).
const nav = await text(`${RAW}/partials/nav.html`);
const desktop = nav.slice(nav.indexOf('id="nav-links"'), nav.indexOf("blog-nav-right"));
const siteLinks = [...desktop.matchAll(/<a href="([^"]+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?\s*([^<]+)<\/a>/g)].map(
  ([, href, label]) => ({ href: href.startsWith("/") ? `${SITE}${href}` : href, label: label.trim() })
);
const ours = NAV_LINKS.map(({ href, label }) => ({ href, label }));
if (JSON.stringify(siteLinks) !== JSON.stringify(ours)) {
  problems.push(
    `Nav links differ (update src/app/siteNav.js):\n    site: ${siteLinks.map((l) => `${l.label} ${l.href}`).join("\n          ")}\n    ours: ${ours.map((l) => `${l.label} ${l.href}`).join("\n          ")}`
  );
}

// 2. Race Desk switcher (THE GRID is the reference). Same labels in the same order; links to the other products match.
const standings = await text(`${RAW}/standings/index.html`);
const switcher = standings.slice(
  standings.indexOf('class="race-desk-nav"'),
  standings.indexOf("</nav>", standings.indexOf('class="race-desk-nav"'))
);
const siteDesk = [...switcher.matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/g)].map(([, href, attrs, label]) => ({
  href: href.startsWith("/") ? `${SITE}${href}` : href,
  current: attrs.includes("aria-current"),
  label: label.trim(),
}));
const deskDiffers =
  siteDesk.map((l) => l.label).join() !== RACE_DESK_LINKS.map((l) => l.label).join() ||
  RACE_DESK_LINKS.some((ours, i) => !ours.current && !siteDesk[i]?.current && ours.href !== siteDesk[i]?.href);
if (deskDiffers) {
  problems.push(
    `Race Desk switcher differs (update RACE_DESK_LINKS in src/app/siteNav.js):\n    site: ${siteDesk.map((l) => `${l.label} ${l.href}`).join("\n          ")}`
  );
}

// 3. Editorial palette: the dark block, then the light override.
const css = await text(`${RAW}/styles/editorial.css`);
const block = (selector) => {
  const start = css.indexOf(selector);
  return start < 0 ? "" : css.slice(css.indexOf("{", start), css.indexOf("}", start));
};
const blocks = {
  dark: block("body.editorial-page,\n.editorial-preview {"),
  light: block('[data-theme="light"] body.editorial-page,\n[data-theme="light"] .editorial-preview {'),
};
for (const [theme, expected] of Object.entries(PALETTE)) {
  if (!blocks[theme]) {
    problems.push(`Could not find the ${theme} editorial block in styles/editorial.css (selectors changed?)`);
    continue;
  }
  for (const [name, value] of Object.entries(expected)) {
    const declaration = (scope) =>
      scope
        .match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]
        .trim()
        .toLowerCase();
    const found = declaration(blocks[theme]) ?? (theme === "light" ? declaration(blocks.dark) : undefined);
    if (found !== value)
      problems.push(`${theme} ${name}: site ${found ?? "missing"}, copied ${value} (update src/styles/tokens.css)`);
  }
}

// 4. The nav logo.
const hash = (buffer) => createHash("sha256").update(buffer).digest("hex");
for (const theme of ["light", "dark"]) {
  const name = `f1s-header-${theme}.webp`;
  const response = await fetch(`${SITE}/images/brand/${name}`);
  if (!response.ok) throw new Error(`Failed to fetch ${name}: ${response.status}`);
  const liveLogo = Buffer.from(await response.arrayBuffer());
  const ourLogo = await readFile(new URL(`../public/brand/${name}`, import.meta.url));
  if (hash(liveLogo) !== hash(ourLogo))
    problems.push(`The nav logo changed: copy f1-stories.gr/images/brand/${name} to public/brand/.`);
}

if (problems.length) {
  console.error(`f1-stories.gr has changed since Ghost Car copied it:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `In step with f1-stories.gr: ${ours.length} nav links, ${RACE_DESK_LINKS.length} Race Desk products, ${Object.keys(PALETTE.dark).length + Object.keys(PALETTE.light).length} palette values, nav logo.`
);
