---
title: "Hello World：博客初始化与排版测试"
author: "Wangji Zhao"
pubDatetime: 2026-12-30T12:00:00+08:00
featured: true
draft: false
tags:
  - blog
  - notes
description: "基于 Astro 与 AstroPaper 搭建个人博客，验证中文排版、目录、代码高亮、KaTeX 公式与 Giscus 评论区。"
---

这是本站的第一篇文章，用于验证站点核心功能与后续写作工作流。

## 站点配置概览

本站采用 **Astro + AstroPaper** 构建，托管于 GitHub Pages（`zhaowangji.github.io`），具备以下能力：

- **中正文 + 英文导航**：正文与站内搜索原生面向中文（`zh-CN`），顶部导航保留英文（Posts / Tags / Archives / About / Search）。
- **静态全文搜索**：构建期由 Pagefind 生成索引，支持中文分词检索。
- **暗黑 / 亮色主题**：支持跟随系统偏好与手动切换，并实时同步至文末评论区。
- **自动化发布**：本地推送至 `main` 分支后，由 GitHub Actions 自动构建并部署。

## 数学公式测试（KaTeX）

行内公式示例：刚体位姿可表示为李群元素 $T \in SE(3)$，其速度旋量位于对应的李代数 $\mathfrak{se}(3)$。

块级公式示例（拉格朗日动力学方程）：

$$
\mathbf{M}(\mathbf{q})\ddot{\mathbf{q}} + \mathbf{C}(\mathbf{q}, \dot{\mathbf{q}})\dot{\mathbf{q}} + \mathbf{g}(\mathbf{q}) = \boldsymbol{\tau} + \mathbf{J}^\top(\mathbf{q})\mathbf{f}_{\text{ext}}
$$

## 代码高亮测试

```python
import numpy as np

def skew(v: np.ndarray) -> np.ndarray:
    """将三维向量映射为 3x3 反对称矩阵 so(3)."""
    return np.array([
        [0.0, -v[2], v[1]],
        [v[2], 0.0, -v[0]],
        [-v[1], v[0], 0.0],
    ])
```

## 后续写作方式

在本地 `src/content/posts/` 目录下新建 `.md` 文件并填写顶部 Frontmatter，执行 `git push` 即可在约 1 分钟内自动更新上线。欢迎在下方评论区留言测试。
