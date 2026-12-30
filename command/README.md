# zhaowangji.github.io 博客使用与指令手册

## 一、 核心地址与目录速查

| 项目 | 路径 / 地址 |
| :--- | :--- |
| 在线博客 | https://zhaowangji.github.io/ |
| GitHub 仓库 | https://github.com/zhaowangji/zhaowangji.github.io |
| GitHub Actions 部署状态 | https://github.com/zhaowangji/zhaowangji.github.io/actions |
| Giscus 评论区管理（Discussions） | https://github.com/zhaowangji/zhaowangji.github.io/discussions |
| 本地仓库根目录 | `D:\github\zhaowangji.github.io` |
| 文章快捷入口（本地软链接） | `D:\github\zhaowangji.github.io\posts`（指向 `src\content\posts`） |
| 站点全局配置 | `astro-paper.config.ts` / `astro.config.ts` |
| About 页面 | `src\content\pages\about.md` |
| 自动化脚本目录 | `scripts\` |

---

## 二、 日常发文流程

> 所有命令均在 `D:\github\zhaowangji.github.io` 目录下执行（PowerShell 中需使用 `npm.cmd`）。

### 流程 A：先用 Zettlr / Obsidian 写好纯 Markdown，再一键发布（推荐）

1. 将写好的 `.md` 文件直接放进根目录的 `posts\` 文件夹（文件名即为文章标题，支持中文）。
2. 执行一键发布命令：

```powershell
npm.cmd run publish -- 你的文章名.md
```

3. 终端会列出全站已有标签供交互选择：
   - 输入编号选择已有标签（如 `1` 或 `1,2`）；
   - 直接输入新标签名（如 `随笔` 或 `robotics`）；
   - 混合使用（如 `1,空间机器人`）；
   - 直接回车默认使用 `notes`。
4. 脚本会自动完成：**补全 Frontmatter → 仅暂存该文件 → `git commit` → `git push`**。约 40 秒后 GitHub Actions 自动构建上线。

### 流程 B：从零新建空白文章

1. 创建带 Frontmatter 的新文章：

```powershell
npm.cmd run new -- 你的文章名
```

2. 在 `posts\你的文章名.md` 中编写正文。
3. 写完后执行发布：

```powershell
npm.cmd run publish -- 你的文章名.md
```

### 流程 C：修改已发布的文章或标签

直接打开 `posts\你的文章名.md` 修改正文或顶部 `tags`，保存后再执行一次：

```powershell
npm.cmd run publish -- 你的文章名.md
```

### 流程 D：删除某篇文章

```powershell
Remove-Item "posts\要删除的文章.md"
git add -A
git commit -m "post: remove 要删除的文章"
git push
```

---

## 三、 常用指令清单

### 1. 发文与 Frontmatter 脚本

| 用途 | `npm.cmd` 写法 | 等价 `node` 写法（免写 `--`） |
| :--- | :--- | :--- |
| 一键补全并推送指定文章 | `npm.cmd run publish -- 文章名.md` | `node scripts/publish-post.mjs 文章名.md` |
| 一键发布并直接指定标签 | `npm.cmd run publish -- 文章名.md --tags 随笔,notes` | `node scripts/publish-post.mjs 文章名.md --tags 随笔,notes` |
| 仅补全 Frontmatter（不推送） | `npm.cmd run fix-fm -- 文章名.md` | `node scripts/fix-frontmatter.mjs 文章名.md` |
| 新建空白文章脚手架 | `npm.cmd run new -- 文章名` | `node scripts/new-post.mjs 文章名` |

**传参格式说明**：
- `--` 前后各留一个英文半角空格，用于把后续参数透传给脚本。
- 文件名可带 `.md` 也可省略，也可写成 `posts\文章名.md`。
- 若文件名包含空格，使用英文双引号包裹：`npm.cmd run publish -- "我的 随笔.md"`。
- 文章名、文件名与 `tags` 均原生支持中文。

### 2. 本地预览与构建校验

| 用途 | 命令 |
| :--- | :--- |
| 启动本地实时预览（默认 `http://localhost:4321`） | `npm.cmd run dev` |
| 全量类型检查 + 静态构建 + Pagefind 搜索索引 | `npm.cmd run build` |
| 预览构建后的 `dist/` 静态产物 | `npm.cmd run preview` |

### 3. 基础 Git 指令（修改配置、About 页或批量改动时使用）

```powershell
git status                   # 查看当前改动状态
git add -A                   # 暂存全部新增/修改/删除文件（-A 即 --all）
git commit -m "说明信息"     # 提交到本地仓库
git push                     # 推送到 GitHub 并触发自动部署
```

---

## 四、 Frontmatter 与排版规范

脚本自动生成的精简 Frontmatter 如下（已取消 `description` 必填要求）：

```yaml
---
title: "你的文章名"
author: "zhaowangji"
pubDatetime: 2026-12-30T12:30:00+08:00
tags:
  - notes
---
```

常用可选扩展字段（按需手动加入 Frontmatter）：
- `featured: true`：置顶到首页 Featured 区域。
- `draft: true`：标记为草稿，构建时不会发布到线上。
- `modDatetime: 2026-12-31T10:00:00+08:00`：显示文章更新时间。
- `hideToc: true`：隐藏该篇文章的目录。

**数学公式（KaTeX）**：
- 行内公式使用 `$...$`，块级公式使用顶格独占行的 `$$` 包裹，与本地 Zettlr / Pandoc 写法保持一致。

---

## 五、 常见维护备注

1. **GitHub Actions 未更新或失败**：访问 [Actions 页面](https://github.com/zhaowangji/zhaowangji.github.io/actions) 查看最新一次运行日志；本地可先跑 `npm.cmd run build` 排查 Markdown 或 Frontmatter 语法错误。
2. **评论区管理**：所有文章评论以 GitHub Discussions 形式保存在仓库的 `Announcements` 分类下，可直接在该页面置顶、回复或删除评论。
3. **换电脑克隆仓库后重建 `posts` 快捷目录**：因为 `/posts` 在 `.gitignore` 中被忽略，新机器 `git clone` 后只需在仓库根目录执行一次：

```cmd
mklink /J posts src\content\posts
```
