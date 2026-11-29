---
title: "基于 Astro + Three.js + Vercel 搭建个人技术笔记博客"
description: "记录如何使用 Astro 框架，参考 Stack 三栏博客布局与液态玻璃设计语言，融合自适应 WebGL 着色器、日夜双壁纸系统与静态笔记直链机制，打造个人技术博客。"
pubDate: 2026-06-25
updatedDate: 2026-11-29
tags: ["Astro", "博客搭建", "建站日记"]
draft: false
---

# 从零搭建与视觉重构：我的技术笔记本

为了能随时记录日常学习中觉得有用的知识（如 LaTeX 排版、音频盲源分离、概率统计笔记和各种小工具教程），我搭建了这个个人技术博客。

在完成初版后，为了去掉早期模板化的炫光和重度动效，我参考 [hugo-theme-stack](https://github.com/CaiJimmy/hugo-theme-stack) 的三栏卡片架构对全站视觉进行了重构：保留核心内容与晃动的 `LiH` WebGL 小组件，引入清透的**液态玻璃（Liquid Glass）**质感与**日/夜自动适配壁纸**。

以下是当前版本的项目构成、技术选型、关键实现与自动部署流程总结。

---

## 项目目录与构成解析

本博客基于 Astro 框架搭建，采用组件化与数据驱动的设计方式。核心项目结构如下：

```text
blog/
├── astro.config.mjs                 # Astro 配置文件，集成 MDX、Shiki 与 Vite 缓存设置
├── package.json                     # 依赖包声明（astro, three, tailwindcss, @astrojs/mdx 等）
├── drafts/                          # 原始稿件备份（不参与站点构建）
├── public/
│   ├── wallpapers/                  # 日/夜成对壁纸（cartethyia / citlali）
│   ├── notes/                       # 后续新增的静态 HTML/PDF 笔记目录
│   └── ...                          # 既有静态笔记、PDF 讲义与文章配图
├── src/
│   ├── components/                  # 页面公共组件
│   │   ├── LeftSidebar.astro        # 左侧边栏：头像、导航菜单、壁纸与主题切换
│   │   ├── RightSidebar.astro       # 右侧边栏：LiH 着色器卡片、归档、标签云与文章目录
│   │   ├── ArticleCard.astro        # Stack 风格文章卡片与哈希标签色块
│   │   ├── ShaderAnimation.astro    # 1:1 正方形 Three.js 晃动 LiH 着色器小组件
│   │   ├── ThemeToggle.astro        # 跟随系统 / 浅色 / 深色三态切换按钮
│   │   └── WallpaperToggle.astro    # 卡提希娅 / 茜特菈莉背景切换按钮
│   ├── content/blog/                # Markdown/MDX 文章数据源
│   ├── content.config.ts            # Content Collections 的 Schema 校验文件
│   ├── layouts/
│   │   ├── BaseLayout.astro         # 三栏容器、固定壁纸层与防闪烁初始化脚本
│   │   └── BlogPostLayout.astro     # 文章详情页布局（含 MathJax 与桌面/移动端目录）
│   ├── pages/                       # 基于文件的静态路由（首页、归档、标签、项目、关于、RSS）
│   ├── scripts/
│   │   └── ui.ts                    # 移动端汉堡菜单、代码块复制按钮与目录高亮
│   ├── styles/
│   │   ├── global.css               # 全局样式入口
│   │   ├── tokens.css               # 液态玻璃 Design Tokens 与固定壁纸背景
│   │   ├── layout.css               # 响应式三栏布局、侧边栏与右侧小组件
│   │   └── article.css              # 文章列表卡片与正文排版样式
│   ├── utils/
│   │   └── content.ts               # 文章排序、年份归档分组、阅读时长与标签哈希配色
│   └── site.config.ts               # 站点与作者信息全局配置
```

---

## 技术选型与路线调整

相比初版，重构后的技术路线更加轻量、克制，重心放在排版可读性与视觉层次上：

1. **Astro（SSG 静态生成）**：默认输出纯静态 HTML，仅在交互组件（WebGL 画布、主题/壁纸切换、目录高亮）上按需执行少量客户端脚本。
2. **Tailwind CSS v4 + 原生 CSS Variables**：用原生 CSS 自定义属性统一管理浅色/深色两套液态玻璃参数（`--glass-bg`、`--glass-blur`、`--glass-border`、`--glass-highlight`），比堆砌工具类更易全局调优。
3. **Three.js（自定义片元/顶点着色器）**：在右侧栏保留 1:1 正方形的 `LiH` 晃动着色器小组件，并通过 `darkMix` Uniform 与 `MutationObserver` 实现浅色冰蓝棱镜波纹与深色夜空光环的平滑自适应切换。
4. **零外部动画库交互（移除 GSAP 运行时依赖）**：去掉了早期的模糊入场、悬浮芯片与 3D 倾斜动效，改用原生 `IntersectionObserver` 实现文章目录滚动高亮，结合 `navigator.clipboard` 与纯 CSS 过渡，渲染更快也更耐看。

---

## 关键技术点与代码实现

### 1. 液态玻璃质感与日/夜成对壁纸

在 `tokens.css` 中，整站采用固定视口背景层 `.site-backdrop` 搭配低遮罩、低模糊半径的液态玻璃表面，确保背景画面能清晰地透过卡片呈现，同时利用内高光描边与细微文字投影维持对比度（由 `global.css` 统一引入 `tokens.css`、`layout.css` 与 `article.css`）：

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

:root {
  --glass-bg: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.24) 0%,
    rgba(255, 255, 255, 0.08) 55%,
    rgba(255, 255, 255, 0.16) 100%
  );
  --glass-border: rgba(255, 255, 255, 0.56);
  --glass-blur: blur(6px) saturate(155%);
  --glass-text-shadow: 0 1px 3px rgba(255, 255, 255, 0.78);
}

.dark {
  --glass-bg: linear-gradient(
    135deg,
    rgba(16, 22, 34, 0.26) 0%,
    rgba(12, 17, 28, 0.12) 55%,
    rgba(18, 25, 40, 0.20) 100%
  );
  --glass-border: rgba(255, 255, 255, 0.24);
  --glass-blur: blur(6px) saturate(150%);
  --glass-text-shadow: 0 1px 3px rgba(0, 0, 0, 0.68);
}
```

两套壁纸均按“日间图 / 夜间图”成对配置，通过 `html.dark` 与 `html[data-wallpaper]` 自动匹配切换，无需手动分别选图。

### 2. 阻断闪烁的同步主题与壁纸脚本

为了防止刷新页面瞬间出现白屏闪烁或壁纸跳变（FOUC），在 `BaseLayout.astro` 的 `<head>` 顶端通过同步内联脚本同时恢复主题与壁纸状态：

```html
<head>
  <meta charset="UTF-8" />
  <script is:inline>
    const getTheme = () => {
      const saved = localStorage.getItem('theme');
      if (saved && saved !== 'system') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };
    const isDark = getTheme() === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.dataset.theme = localStorage.getItem('theme') || 'system';
    const savedWallpaper = localStorage.getItem('wallpaper');
    document.documentElement.dataset.wallpaper =
      savedWallpaper === 'citlali' ? 'citlali' : 'cartethyia';
  </script>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
```

### 3. 静态 HTML / PDF 笔记直链与重定向机制

数学类笔记（如概率统计）中含有大量复杂公式或既有 PDF 讲义。直接转成 Markdown 排版繁琐且容易出现公式解析差异，因此我将渲染好的静态 `概率统计.html` 与 `概统期中复习.pdf` 放入 `public/` 目录，并在文章 Frontmatter 中声明 `redirectUrl`。

在列表卡片中会直接链接至目标文件并显示 `HTML 笔记` / `PDF 笔记` 徽章；如果用户直接访问 `/blog/[slug]/`，则由动态路由 `[slug].astro` 执行自动跳转：

```astro
---
const { post } = Astro.props;

let Content = null;
let headings = [];
if (!post.data.redirectUrl) {
  const rendered = await render(post);
  Content = rendered.Content;
  headings = rendered.headings;
}
---

{
  post.data.redirectUrl ? (
    <html>
      <head>
        <meta http-equiv="refresh" content={`0;url=${post.data.redirectUrl}`} />
        <script is:inline define:vars={{ url: post.data.redirectUrl }}>
          window.location.replace(url);
        </script>
      </head>
      <body>
        <p>正在跳转到 <a href={post.data.redirectUrl}>{post.data.title}</a>...</p>
      </body>
    </html>
  ) : (
    <BlogPostLayout post={post} headings={headings}>
      <Content />
    </BlogPostLayout>
  )
}
```

---

## 托管与持续集成

项目目前部署在 Vercel 平台上，整个发布流程为自动持续集成：

1. 本地新撰写文章，或调整样式与组件代码。
2. 运行 `npm run build` 校验静态构建无误后，执行 `git push` 推送至 GitHub 仓库的 `main` 分支。
3. Vercel 接收 GitHub 推送钩子，自动在云端执行构建与部署。
4. 构建完成后即可通过绑定的 Vercel 域名查看最新页面。
