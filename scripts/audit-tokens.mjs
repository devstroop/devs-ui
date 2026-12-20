import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, "..");
const repoRoot = pkgRoot;
const tokensPath = join(pkgRoot, "src/styles/_tokens-default.scss");
const componentsRoot = join(pkgRoot, "src/components");

function walk(dir, exts, out = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry === "node_modules" || entry === "dist" || entry.startsWith(".")) continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, exts, out);
    } else if (exts.some((e) => full.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

const tokensCss = readFileSync(tokensPath, "utf8");
const definedTokens = new Set(
  Array.from(tokensCss.matchAll(/(--ui-[a-z0-9-]+)\s*:/g), (m) => m[1]),
);

const errors = [];

// 1. Check all var(--ui-*) across src and preview
const scanRoots = [
  join(pkgRoot, "src"),
  join(pkgRoot, "preview"),
];
const allSourceFiles = scanRoots.flatMap((d) => walk(d, [".ts", ".tsx", ".css", ".scss"]));

function findVarCalls(line) {
  const calls = [];
  const re = /var\(\s*(--ui-[a-z0-9-]+)\s*(?=[,)])/g;
  let m;
  while ((m = re.exec(line)) !== null) {
    let depth = 1;
    let i = m.index + 4;
    while (i < line.length && depth > 0) {
      if (line[i] === "(") depth++;
      else if (line[i] === ")") depth--;
      i++;
    }
    if (depth !== 0) continue;
    const inner = line.slice(m.index + 4, i - 1);
    const commaIdx = inner.indexOf(",");
    const fallback = commaIdx === -1 ? "" : inner.slice(commaIdx + 1).trim();
    calls.push({ token: m[1], fallback });
  }
  return calls;
}

for (const file of allSourceFiles) {
  const rel = relative(repoRoot, file);
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, idx) => {
    for (const { token, fallback } of findVarCalls(line)) {
      if (!definedTokens.has(token)) {
        errors.push(`${rel}:${idx + 1}: undefined token ${token}`);
      }
      if (fallback && file.startsWith(componentsRoot)) {
        errors.push(`${rel}:${idx + 1}: unnecessary var() fallback for ${token} (${fallback})`);
      }
    }
  });
}

// 2. Validate --ui-* declarations (LHS) in theme stylesheets against _tokens-default.scss
//    and enforce a required-token contract (both light & dark) on every full theme.
const themesRoot = join(pkgRoot, "src/styles/themes");
const themeFiles = walk(themesRoot, [".scss"]);

const NON_FULL_THEMES = new Set(["default.scss", "wcag.scss"]);
const REQUIRED_THEME_TOKENS = [
  "--ui-surface-page",
  "--ui-surface-subtle",
  "--ui-surface-band",
  "--ui-surface-card",
  "--ui-ink-primary",
  "--ui-ink-secondary",
  "--ui-ink-muted",
  "--ui-border-hairline",
  "--ui-border-strong",
  "--ui-brand",
  "--ui-brand-hover",
  "--ui-brand-soft",
  "--ui-brand-text",
  "--ui-on-brand",
  "--ui-info-bg",
  "--ui-info-text",
  "--ui-info-dot",
  "--ui-ok-bg",
  "--ui-ok-text",
  "--ui-ok-dot",
  "--ui-warn-bg",
  "--ui-warn-text",
  "--ui-warn-dot",
  "--ui-err-bg",
  "--ui-err-text",
  "--ui-err-dot",
  "--ui-series-1",
  "--ui-series-2",
  "--ui-series-3",
  "--ui-series-4",
  "--ui-series-5",
  "--ui-series-6",
  "--ui-series-7",
  "--ui-series-8",
  "--ui-series-9",
  "--ui-series-10",
  "--ui-series-11",
  "--ui-series-12",
];

function findMatchingClose(content, startIndex, openChar, closeChar) {
  let depth = 0;
  let i = startIndex;
  let state = "code";
  let quoteChar = null;
  while (i < content.length) {
    const ch = content[i];
    const next = content[i + 1];
    if (state === "code") {
      if (ch === "/" && next === "/") {
        state = "lineComment";
        i += 2;
        continue;
      }
      if (ch === "/" && next === "*") {
        state = "blockComment";
        i += 2;
        continue;
      }
      if (ch === "'" || ch === "\"") {
        state = "string";
        quoteChar = ch;
        i++;
        continue;
      }
      if (ch === openChar) depth++;
      else if (ch === closeChar) {
        depth--;
        if (depth === 0) return i;
      }
      i++;
    } else if (state === "lineComment") {
      if (ch === "\n") state = "code";
      i++;
    } else if (state === "blockComment") {
      if (ch === "*" && next === "/") {
        state = "code";
        i += 2;
        continue;
      }
      i++;
    } else if (state === "string") {
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === quoteChar) {
        state = "code";
        quoteChar = null;
      }
      i++;
    }
  }
  return -1;
}

function skipWhitespaceAndComments(content, i) {
  while (i < content.length) {
    const ch = content[i];
    const next = content[i + 1];
    if (/\s/.test(ch)) {
      i++;
    } else if (ch === "/" && next === "/") {
      while (i < content.length && content[i] !== "\n") i++;
    } else if (ch === "/" && next === "*") {
      i += 2;
      while (i < content.length && !(content[i] === "*" && content[i + 1] === "/")) i++;
      i += 2;
    } else {
      break;
    }
  }
  return i;
}

function extractMixinBlock(content, mixinName) {
  const results = [];
  const escaped = mixinName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const prefixRe = new RegExp(`@include\\s+theme\\.${escaped}\\b`, "g");
  let m;
  while ((m = prefixRe.exec(content)) !== null) {
    let i = skipWhitespaceAndComments(content, m.index + m[0].length);
    if (content[i] !== "(") continue;
    const closeParen = findMatchingClose(content, i, "(", ")");
    if (closeParen === -1) continue;
    i = skipWhitespaceAndComments(content, closeParen + 1);
    if (content[i] !== "{") continue;
    const closeBrace = findMatchingClose(content, i, "{", "}");
    if (closeBrace === -1) continue;
    results.push(content.slice(i + 1, closeBrace));
  }
  return results.join("\n");
}

for (const file of themeFiles) {
  const rel = relative(repoRoot, file);
  const fileName = basename(file);
  const content = readFileSync(file, "utf8");
  const lines = content.split("\n");
  const counts = new Map();

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) return;
    for (const m of trimmed.matchAll(/(--ui-[a-z0-9-]+)\s*:/g)) {
      const token = m[1];
      if (!definedTokens.has(token)) {
        errors.push(`${rel}:${idx + 1}: unknown theme token declaration ${token} (not in _tokens-default.scss)`);
      }
      counts.set(token, (counts.get(token) ?? 0) + 1);
    }
  });

  if (!NON_FULL_THEMES.has(fileName)) {
    const lightBlock = extractMixinBlock(content, "light");
    const darkBlock = extractMixinBlock(content, "dark");
    for (const reqToken of REQUIRED_THEME_TOKENS) {
      const esc = reqToken.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const lightCount = (lightBlock.match(new RegExp(esc + "\\s*:", "g")) || []).length;
      const darkCount = (darkBlock.match(new RegExp(esc + "\\s*:", "g")) || []).length;
      const intentionallyEmpty =
      lightBlock.trim() === "" ||
      /\/\*\s*inherit(?:\s+base(?:\s+tokens)?)?\s*\*\//i.test(lightBlock);
    const lightRequired = !intentionallyEmpty;
      if ((lightRequired && lightCount === 0) || darkCount === 0) {
        errors.push(
          `${rel}: missing required theme token ${reqToken} in light and/or dark block (light: ${lightCount}, dark: ${darkCount})`,
        );
      }
    }
  }
}

// 3. Component SCSS partial guardrails (no hardcoded colors or raw numeric z-index)
const componentScssRoot = join(pkgRoot, "src/styles/components");
const componentScssFiles = walk(componentScssRoot, [".scss"]);

for (const file of componentScssFiles) {
  const rel = relative(repoRoot, file);
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) return;

    const hexMatch = trimmed.match(/#[0-9a-fA-F]{3,8}\b/);
    if (hexMatch) {
      errors.push(`${rel}:${idx + 1}: hardcoded hex color ${hexMatch[0]} in component SCSS (use --ui-* token)`);
    }

    const rgbaMatch = trimmed.match(/\brgba?\([^)]+\)/);
    if (rgbaMatch) {
      errors.push(`${rel}:${idx + 1}: hardcoded ${rgbaMatch[0]} in component SCSS (use --ui-* token)`);
    }

    const zMatch = trimmed.match(/\bz-index\s*:\s*(-?\d+)\b/);
    if (zMatch) {
      errors.push(`${rel}:${idx + 1}: raw numeric z-index ${zMatch[1]} in component SCSS (use var(--ui-z-*))`);
    }
  });
}

// 4. Component-level design-system guardrails (.tsx)
const componentFiles = walk(componentsRoot, [".tsx"]);
const HEX_ALLOWLIST = new Set(["forms/ColorPicker.tsx"]);

for (const file of componentFiles) {
  const rel = relative(componentsRoot, file);
  const fullRel = relative(repoRoot, file);
  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");

  // Mixed border shorthand + side border in same style block
  if (/border\s*:\s*[^,\n]+,[\s\S]{0,160}border(?:Left|Right|Top|Bottom)\s*:/.test(text)) {
    errors.push(`${fullRel}: mixed border shorthand and borderLeft/Right/Top/Bottom in style object`);
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

    if (!HEX_ALLOWLIST.has(rel)) {
      const hexMatch = trimmed.match(/#[0-9a-fA-F]{3,8}\b/);
      if (hexMatch) {
        errors.push(`${fullRel}:${idx + 1}: hardcoded hex color ${hexMatch[0]} (use --ui-* token)`);
      }
    }

    const rgbaMatch = trimmed.match(/rgba?\([^)]+\)/);
    if (rgbaMatch) {
      errors.push(`${fullRel}:${idx + 1}: hardcoded ${rgbaMatch[0]} (use --ui-* token)`);
    }

    const shadowMatch = trimmed.match(/boxShadow\s*:\s*["']([^"']+)["']/);
    if (
      shadowMatch &&
      !/^(?:none|inherit|initial|unset|var\(--ui-shadow-[a-z0-9-]+\)(?:\s*,\s*var\(--ui-shadow-[a-z0-9-]+\))*)$/.test(
        shadowMatch[1].trim(),
      )
    ) {
      errors.push(`${fullRel}:${idx + 1}: hardcoded boxShadow "${shadowMatch[1]}" (use --ui-shadow-*)`);
    }

    const zMatch = trimmed.match(/zIndex\s*:\s*(?:["']\s*)?(-?\d+)(?:\s*["'])?/);
    if (zMatch) {
      errors.push(`${fullRel}:${idx + 1}: raw numeric zIndex ${zMatch[1]} (use var(--ui-z-*))`);
    }
  });
}

if (errors.length > 0) {
  console.error(`Token audit failed with ${errors.length} issue(s):\n`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `Token audit passed: ${definedTokens.size} tokens in _tokens-default.scss, ${themeFiles.length} themes, ${componentScssFiles.length} component SCSS partials, ${componentFiles.length} components and ${allSourceFiles.length} workspace files verified with 0 violations.`,
);
