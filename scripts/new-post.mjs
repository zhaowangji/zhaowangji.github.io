import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_AUTHOR,
  buildFrontmatter,
  formatBeijingISO,
  getTitleFromPath,
  parseCliArgs,
  promptTags,
  resolvePostPath,
} from "./post-utils.mjs";

const { target, tags: cliTags } = parseCliArgs(process.argv.slice(2));

if (!target) {
  console.error("用法: npm.cmd run new -- <文章文件名> [--tags tag1,tag2]");
  console.error("示例: npm.cmd run new -- 在轨装配动力学笔记");
  process.exit(1);
}

const filePath = resolvePostPath(target);
if (fs.existsSync(filePath)) {
  console.error(`文件已存在: ${filePath}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(filePath), { recursive: true });
const title = getTitleFromPath(filePath);
const tags = await promptTags(cliTags);
const content = `${buildFrontmatter({
  title,
  author: DEFAULT_AUTHOR,
  pubDatetime: formatBeijingISO(),
  tags,
})}\n在这里开始正文...\n`;

fs.writeFileSync(filePath, content, "utf8");
console.log(`已创建文章: ${path.relative(process.cwd(), filePath)}`);
console.log(`  title: ${title}`);
console.log(`  tags: ${tags.join(", ")}`);
