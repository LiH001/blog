# Personal Tech Blog | LiH 的个人技术笔记

[![Astro](https://img.shields.io/badge/Astro-v6.x-ff5a03?style=flat-square&logo=astro)](https://astro.build/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4.x-38bdf8?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-latest-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

这是一个基于 **Astro**、**Tailwind CSS v4** 和 **TypeScript** 搭建的响应式个人技术笔记博客。视觉布局参考 [hugo-theme-stack](https://github.com/CaiJimmy/hugo-theme-stack) 的经典三栏卡片结构，结合清透的**液态玻璃（Liquid Glass）**表面、日/夜自适应背景壁纸，以及由 **Three.js** 驱动的 1:1 正方形 `LiH` 晃动着色器小组件。

**项目地址**：[https://github.com/LiH001/blog](https://github.com/LiH001/blog)

---

## 核心特性

- **Stack 三栏布局 + 液态玻璃质感**：左侧固定个人信息与导航栏，中间为文章卡片与阅读主栏，右侧集成小组件、归档、标签云与文章目录；采用低遮罩高透玻璃渐变、内外高光描边与细微文字投影，兼顾背景通透度与阅读清晰度。
- **日/夜双壁纸联动切换**：内置「卡提希娅」与「茜特菈莉」两套日/夜成对壁纸，随浅色 / 深色模式自动切换昼夜画面，并支持在侧边栏一键切换。
- **三态主题切换与防闪烁**：支持跟随系统 (System)、浅色 (Light) 与深色 (Dark) 三种模式，通过 `<head>` 同步内联脚本恢复主题与壁纸状态，防止页面加载闪烁 (FOUC)。
- **主题自适应 Three.js 着色器小组件**：右侧栏内置 1:1 正方形 `LiH` 晃动 WebGL 画布，在深色模式下呈现夜空霓虹波纹，在浅色模式下自动切换为冰蓝棱镜色散波纹与深海蓝字体。
- **原生轻量交互**：使用浏览器原生 `IntersectionObserver` 实现阅读目录（TOC）自动高亮，配合代码块一键复制按钮与移动端汉堡折叠菜单，无需重型动画库即可流畅交互。
- **Markdown / MDX 与静态笔记直链**：集成 Shiki 代码高亮（`github-dark`）与 MathJax 数学公式渲染，并支持通过 `redirectUrl` 直接链接 `public/` 下的静态 HTML 或 PDF 课程复习笔记。

---

## 技术栈

| 模块 | 选型 | 说明 |
| :--- | :--- | :--- |
| **基础框架** | **Astro 6.x** | 静态站点生成（SSG）与 Content Collections 内容管理 |
| **编程语言** | **TypeScript** | 类型安全的内容处理与前端交互脚本 |
| **样式系统** | **Tailwind CSS v4** + CSS Variables | 液态玻璃 Design Tokens、响应式三栏网格与深浅色主题变量 |
| **3D 着色器** | **Three.js** | 驱动右侧栏 1:1 正方形 `LiH` 晃动着色器小组件，支持日/夜平滑渐变 |
| **内容解析** | **@astrojs/mdx** + **Shiki** + **MathJax** | Markdown/MDX 渲染、代码高亮与 LaTeX 数学公式支持 |
| **交互实现** | 原生 Web API | `IntersectionObserver` 目录高亮、剪贴板复制与响应式菜单控制 |
| **部署托管** | **Vercel** | 关联 GitHub `main` 分支自动触发构建与发布 |

---

## 项目结构

```bash
blog/
├── src/
│   ├── components/
│   │   ├── ArticleCard.astro       # 文章卡片（含哈希标签色块与直链格式徽章）
│   │   ├── LeftSidebar.astro       # 左侧栏（头像、导航、社交链接、壁纸与主题切换）
│   │   ├── RightSidebar.astro      # 右侧栏（LiH 小组件、年份归档、标签云、文章目录）
│   │   ├── ShaderAnimation.astro   # Three.js 日/夜自适应 LiH 着色器小组件
│   │   ├── ThemeToggle.astro       # 三态主题切换按钮
│   │   └── WallpaperToggle.astro   # 背景壁纸切换按钮
│   ├── content/blog/               # Markdown / MDX 博客文章
│   ├── layouts/                    # BaseLayout.astro / BlogPostLayout.astro
│   ├── pages/                      # 静态路由页面（首页、归档、标签、项目、关于、RSS）
│   ├── scripts/ui.ts               # 菜单折叠、代码复制与目录滚动高亮
│   ├── styles/
│   │   ├── global.css              # 全局样式入口
│   │   ├── tokens.css              # 液态玻璃主题变量与壁纸背景层
│   │   ├── layout.css              # 三栏布局、侧边栏、小组件与页脚
│   │   └── article.css             # 文章卡片与正文排版样式
│   └── utils/content.ts            # 文章排序、年份分组、阅读时长与标签哈希配色
├── public/
│   ├── wallpapers/                 # 日/夜自适应背景壁纸
│   ├── notes/                      # 后续新增的静态 HTML / PDF 笔记目录
│   └── ...                         # 既有静态笔记、头像与文章插图
├── drafts/                         # 原始稿件与文档备份（不参与构建）
├── astro.config.mjs                # Astro 配置文件
├── tsconfig.json                   # TypeScript 配置文件
└── package.json                    # 项目依赖与运行脚本
```

---

## 快速开始

### 1. 克隆并进入仓库

```bash
git clone https://github.com/LiH001/blog.git
cd blog
```

### 2. 安装依赖

```bash
npm install
```

### 3. 本地开发与预览

```bash
npm run dev
```

### 4. 生产环境打包与预览

```bash
npm run build
npm run preview
```

---

## 内容写作与维护指南

### 1. 新增 Markdown / MDX 文章

在 `src/content/blog/` 下新建 `<slug>.md`（或 `.mdx`），Frontmatter 需符合 `src/content.config.ts` 的校验规则：

```yaml
---
title: "文章标题"
description: "简短摘要，会显示在首页卡片与文章页头部"
pubDate: 2026-11-29
updatedDate: 2026-11-30 # 可选
tags: ["主标签", "次标签"] # tags[0] 会作为卡片顶部彩色徽章
cover: "/covers/example.png" # 可选，建议放于 public/covers/
coverAlt: "封面描述" # 可选
draft: false # 设为 true 时不会发布到线上
---
```

- 正文支持 `$ ... $` 与 `$$ ... $$`（由 `BlogPostLayout.astro` 自动加载 MathJax v3 渲染）。
- 文章插图建议放于 `public/images/<slug>/`，正文中使用 `/images/<slug>/xxx.png` 引用。

### 2. 新增静态 HTML / PDF 笔记直链

对于公式密集的 HTML 笔记或 PDF 讲义：

1. 将文件放入 `public/notes/<filename>`（切勿移动根目录已有文件以免旧链接失效）。
2. 在 `src/content/blog/` 下新建对应的 `.md` 文件，填写基本元信息并设置 `redirectUrl`：

```yaml
---
title: "某课程复习笔记"
description: "笔记简介..."
pubDate: 2026-11-29
tags: ["数学", "复习笔记"]
redirectUrl: "/notes/example.pdf"
draft: false
---
```

### 3. 修改项目页与站点信息

- 新增或编辑开源项目卡片：修改 `src/pages/projects.astro` 中的 `projects` 数组。
- 修改作者名、简介、头像或社交链接：修改 `src/site.config.ts` 与 `src/components/LeftSidebar.astro`。
- 维护约定：保持 `ShaderAnimation.astro`（右侧 `LiH` 晃动小组件）与 `src/styles/` 模块化液态玻璃样式；草稿备份文档放在 `drafts/`，不要放入 `src/content/blog/`。

---

## 部署与自动化

本项目适配 **Vercel** 自动化静态页面托管。向 GitHub 仓库的 `main` 分支推送代码（`git push`）后，Vercel 会自动执行 `npm run build` 并发布最新静态页面。

---

## 许可证

本项目基于 [MIT License](./LICENSE) 许可发布。
