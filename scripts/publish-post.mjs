import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import {
  POSTS_DIR,
  ensurePostFrontmatter,
  parseCliArgs,
  resolvePostPath,
} from "./post-utils.mjs";

function resolveGitBin() {
  const winDefault = "C:\\Program Files\\Git\\cmd\\git.exe";
  if (process.platform === "win32" && fs.existsSync(winDefault)) {
    return winDefault;
  }
  return "git";
}

function runGit(args) {
  const git = resolveGitBin();
  execFileSync(git, args, { stdio: "inherit", cwd: process.cwd() });
}

const { target, tags: cliTags } = parseCliArgs(process.argv.slice(2));

if (!target) {
  console.error("用法: npm.cmd run publish -- <文章文件名或路径> [--tags tag1,tag2]");
  console.error("示例: npm.cmd run publish -- 随笔.md");
  process.exit(1);
}

const filePath = resolvePostPath(target);
if (!fs.existsSync(filePath)) {
  console.error(`未找到文件: ${filePath}`);
  process.exit(1);
}

const relToPosts = path.relative(POSTS_DIR, filePath);
if (relToPosts.startsWith("..") || path.isAbsolute(relToPosts)) {
  console.error(`请先将文章放到 src/content/posts/ 目录下再发布: ${filePath}`);
  process.exit(1);
}

const result = await ensurePostFrontmatter(filePath, cliTags);
const relPath = path.relative(process.cwd(), filePath).replace(/\\/g, "/");
console.log(
  result.updated
    ? `已补全 Frontmatter: ${relPath}`
    : `Frontmatter 已完整: ${relPath}`
);

runGit(["add", "--", relPath]);

const status = execFileSync(
  resolveGitBin(),
  ["diff", "--cached", "--name-only", "--", relPath],
  { encoding: "utf8", cwd: process.cwd() }
).trim();

if (!status) {
  console.log("该文件相对上次提交没有变更，跳过 commit 与 push。");
  process.exit(0);
}

runGit(["commit", "-m", `post: publish ${result.title}`]);
runGit(["push"]);
console.log(`\n推送完成！GitHub Actions 约 40 秒后自动更新至 https://zhaowangji.github.io/`);
