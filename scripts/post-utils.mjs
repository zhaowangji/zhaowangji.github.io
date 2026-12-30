import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

export const POSTS_DIR = path.resolve(process.cwd(), "src/content/posts");
export const DEFAULT_AUTHOR = "zhaowangji";

export function formatBeijingISO(date = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .formatToParts(date)
    .reduce((acc, p) => {
      acc[p.type] = p.value;
      return acc;
    }, {});
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}+08:00`;
}

export function resolvePostPath(rawInput) {
  if (!rawInput) return null;
  const cleaned = rawInput.trim();
  const withExt = /\.(md|mdx)$/i.test(cleaned) ? cleaned : `${cleaned}.md`;

  const candidate = path.isAbsolute(withExt)
    ? withExt
    : fs.existsSync(path.resolve(process.cwd(), withExt))
      ? path.resolve(process.cwd(), withExt)
      : path.join(POSTS_DIR, withExt);

  return fs.existsSync(candidate) ? fs.realpathSync(candidate) : candidate;
}

export function getTitleFromPath(filePath) {
  return path.basename(filePath, path.extname(filePath));
}

function walkMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(full));
    } else if (/\.(md|mdx)$/i.test(entry.name) && !entry.name.startsWith("_")) {
      results.push(full);
    }
  }
  return results;
}

export function parseFrontmatterBlock(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { hasFrontmatter: false, rawFm: "", body: content };
  return {
    hasFrontmatter: true,
    rawFm: match[1],
    body: content.slice(match[0].length),
  };
}

function extractTagsFromRawFm(rawFm) {
  const tags = [];
  const inlineMatch = rawFm.match(/^tags:\s*\[([^\]]*)\]/m);
  if (inlineMatch) {
    for (const item of inlineMatch[1].split(",")) {
      const t = item.trim().replace(/^["']|["']$/g, "");
      if (t) tags.push(t);
    }
    return tags;
  }
  const lines = rawFm.split(/\r?\n/);
  let inTags = false;
  for (const line of lines) {
    if (/^tags:\s*$/.test(line)) {
      inTags = true;
      continue;
    }
    if (inTags) {
      const itemMatch = line.match(/^\s+-\s+(.+)$/);
      if (itemMatch) {
        const t = itemMatch[1].trim().replace(/^["']|["']$/g, "");
        if (t) tags.push(t);
      } else if (/^\S/.test(line)) {
        break;
      }
    }
  }
  return tags;
}

export function collectExistingTags() {
  const tagSet = new Set();
  for (const file of walkMarkdownFiles(POSTS_DIR)) {
    const content = fs.readFileSync(file, "utf8");
    const { hasFrontmatter, rawFm } = parseFrontmatterBlock(content);
    if (!hasFrontmatter) continue;
    for (const t of extractTagsFromRawFm(rawFm)) {
      tagSet.add(t);
    }
  }
  return [...tagSet].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

export function parseCliArgs(argv) {
  const positional = [];
  let tagsArg = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--tags" && i + 1 < argv.length) {
      tagsArg = argv[++i];
    } else if (arg.startsWith("--tags=")) {
      tagsArg = arg.slice("--tags=".length);
    } else {
      positional.push(arg);
    }
  }
  return {
    target: positional[0] ?? null,
    tags: tagsArg
      ? tagsArg
          .split(/[,，]/)
          .map(s => s.trim())
          .filter(Boolean)
      : null,
  };
}

export async function promptTags(cliTags = null) {
  if (cliTags && cliTags.length > 0) {
    return [...new Set(cliTags)];
  }
  const existing = collectExistingTags();
  const rl = readline.createInterface({ input, output });
  try {
    console.log("\n可选已有标签：");
    if (existing.length === 0) {
      console.log("  （暂无已有标签）");
    } else {
      existing.forEach((tag, idx) => {
        console.log(`  [${idx + 1}] ${tag}`);
      });
    }
    const answer = await rl.question(
      "输入编号选择已有标签，或直接输入新标签（逗号分隔，可混用如 1,robotics；直接回车默认 notes）: "
    );
    const trimmed = answer.trim();
    if (!trimmed) return ["notes"];

    const chosen = [];
    for (const token of trimmed.split(/[,，]/)) {
      const part = token.trim();
      if (!part) continue;
      if (/^\d+$/.test(part)) {
        const idx = Number(part) - 1;
        if (idx >= 0 && idx < existing.length) {
          chosen.push(existing[idx]);
          continue;
        }
      }
      chosen.push(part);
    }
    return chosen.length > 0 ? [...new Set(chosen)] : ["notes"];
  } finally {
    rl.close();
  }
}

export function buildFrontmatter({ title, author = DEFAULT_AUTHOR, pubDatetime, tags }) {
  const safeTitle = title.replace(/"/g, '\\"');
  const tagLines = tags.map(t => `  - ${t}`).join("\n");
  return `---\ntitle: "${safeTitle}"\nauthor: "${author}"\npubDatetime: ${pubDatetime}\ntags:\n${tagLines}\n---\n`;
}

export async function ensurePostFrontmatter(filePath, cliTags = null) {
  const content = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const { hasFrontmatter, rawFm, body } = parseFrontmatterBlock(content);
  const title = getTitleFromPath(filePath);

  if (!hasFrontmatter) {
    const tags = await promptTags(cliTags);
    const fm = buildFrontmatter({
      title,
      author: DEFAULT_AUTHOR,
      pubDatetime: formatBeijingISO(),
      tags,
    });
    const normalizedBody = body.replace(/^\r?\n+/, "");
    fs.writeFileSync(filePath, `${fm}\n${normalizedBody}`, "utf8");
    return { updated: true, title, tags };
  }

  let updatedRaw = rawFm;
  let changed = false;

  if (!/^title:/m.test(updatedRaw)) {
    updatedRaw = `title: "${title.replace(/"/g, '\\"')}"\n${updatedRaw}`;
    changed = true;
  }
  if (!/^author:/m.test(updatedRaw)) {
    updatedRaw += `\nauthor: "${DEFAULT_AUTHOR}"`;
    changed = true;
  }
  if (!/^pubDatetime:/m.test(updatedRaw)) {
    updatedRaw += `\npubDatetime: ${formatBeijingISO()}`;
    changed = true;
  }

  let tags = extractTagsFromRawFm(updatedRaw);
  if (!/^tags:/m.test(updatedRaw) || tags.length === 0) {
    tags = await promptTags(cliTags);
    const tagLines = tags.map(t => `  - ${t}`).join("\n");
    updatedRaw = updatedRaw.replace(/^tags:.*$/m, "").trimEnd();
    updatedRaw += `\ntags:\n${tagLines}`;
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, `---\n${updatedRaw.trim()}\n---\n${body}`, "utf8");
  }
  return { updated: changed, title, tags };
}
