import fs from "node:fs";
import path from "node:path";
import {
  ensurePostFrontmatter,
  parseCliArgs,
  resolvePostPath,
} from "./post-utils.mjs";

const { target, tags: cliTags } = parseCliArgs(process.argv.slice(2));

if (!target) {
  console.error("用法: npm.cmd run fix-fm -- <文章文件名或路径> [--tags tag1,tag2]");
  console.error("示例: npm.cmd run fix-fm -- 随笔.md");
  process.exit(1);
}

const filePath = resolvePostPath(target);
if (!fs.existsSync(filePath)) {
  console.error(`未找到文件: ${filePath}`);
  process.exit(1);
}

const result = await ensurePostFrontmatter(filePath, cliTags);
const rel = path.relative(process.cwd(), filePath);
if (result.updated) {
  console.log(`已自动补全 Frontmatter: ${rel}`);
  console.log(`  title: ${result.title}`);
  console.log(`  tags: ${result.tags.join(", ")}`);
} else {
  console.log(`Frontmatter 已完整，无需修改: ${rel}`);
}
