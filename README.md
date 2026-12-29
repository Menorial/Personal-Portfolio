# 祁玉 · 个人作品集

Vite 6 + React 18 + TypeScript + Tailwind 3。首屏动效使用 CSS 关键帧，滚动动效使用 CSS transition + IntersectionObserver
（见 `src/components/FadeUp.tsx`），不依赖动画库；Inter 字体从本地打包，只含 latin 子集的
400 / 600 两个字重。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:5173/
```

> 本项目没有 `start` 脚本，请用 `npm run dev`，不是 `npm start`。

## 构建

```bash
npm run build    # tsc 类型检查 + vite build → dist/
npm run preview  # 本地预览构建产物
```

## 首屏视频

桌面端播放 `src/assets/hero-1440-60fps.mp4`（2560×1440、60 FPS、19.96 MB）。
视频从原片中选取连续镜头，经过 Real-ESRGAN 增强与 RIFE 4.6 插帧，往返循环播放，采用 H.264 编码，播放索引放在文件开头。
`src/assets/hero-1080.mp4` 是保留的 24 FPS 原片，不会打包进网站。

更换视频时，请同时更新封面。以下命令只调整 MP4 封装，输入视频应已具备目标帧率和浏览器兼容的编码。

```bash
ffmpeg -i 你的视频.mp4 -map 0:v:0 -c:v copy -movflags +faststart src/assets/hero-1440-60fps.mp4
ffmpeg -i src/assets/hero-1440-60fps.mp4 -frames:v 1 -q:v 3 src/assets/hero-poster.jpg
```

移动端（≤ 768px）或系统开启「减少动态效果」时只加载封面图。首屏滚出视口或页面隐藏时自动暂停，手动暂停优先。
在首页地址后加 `?still=1` 可跳过视频加载，单独对比文字动画与滚动表现。
素材从 `src/assets` 引入而不是放 `public`，Vite 会加内容哈希，换素材后 URL 自动变化，
访客不会继续看浏览器里缓存的旧版。

## 自动部署到 Cloudflare Pages

推送到 `main` 后，两个工作流各自构建并发布。

- [Cloudflare Pages](https://menorial.pages.dev/) 使用 [cloudflare.yml](.github/workflows/cloudflare.yml) 以 `VITE_BASE=/` 构建。保留 Pages 自带的单页应用回退，无需复制 `404.html`。
- [GitHub Pages](https://menorial.github.io/Personal-Portfolio/) 继续使用 [deploy.yml](.github/workflows/deploy.yml) 及仓库子路径。

Cloudflare 的直接上传项目名为 `menorial`。仓库的 Actions Secrets 需要 `CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_API_TOKEN`，令牌限制在目标账户的 Cloudflare Pages 编辑权限。换令牌时仅在 GitHub 设置中更新，不写入源码。

需要单独重发时，在 GitHub Actions 的 **Deploy to Cloudflare Pages** 下选择 **Run workflow** 和 `main`。访问 [revision.txt](https://menorial.pages.dev/revision.txt) 可核对 Cloudflare 当前发布的提交号。

## 部署到 GitHub Pages

已内置自动化：[.github/workflows/deploy.yml](.github/workflows/deploy.yml)，push 到 `main` 即自动构建发布。

1. 在 GitHub 新建仓库（免费账号必须是 **Public**），不要初始化 README / .gitignore，保持空仓库。
2. 本地初始化并推送：

```bash
cd D:\Data\ai-automation-hero
git init
git add .
git commit -m "init: portfolio"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

3. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
4. 等 Actions 的 `Deploy to GitHub Pages` 变绿，访问 `https://<用户名>.github.io/<仓库名>/`。

### 为什么不用手改 base

`vite.config.ts` 从 Actions 注入的 `GITHUB_REPOSITORY` 自动推导 `base`（`/<仓库名>/`），
`src/main.tsx` 的 `BrowserRouter basename` 同步读取 `import.meta.env.BASE_URL`。
所以换仓库名、或改成 `<用户名>.github.io` 用户主页，都不需要改代码。

### 绑定自定义域名

自定义域名下站点挂在根路径，构建时覆盖即可：

```bash
VITE_BASE=/ npm run build
```

（在 Actions 里则给 build 步骤加 `env: VITE_BASE: /`）

### 子页面刷新 404

GitHub Pages 不支持 SPA rewrite。工作流会把 `dist/index.html` 复制成 `dist/404.html`，
深链接（如 `/work/w1`）被刷新时由 404 页接管，再由前端路由还原到正确页面。

## 内容维护（改内容只需要动这三个文件）

| 文件 | 内容 |
|---|---|
| `src/data/works.ts` | 作品列表：标题、简介、标签、角色、项目介绍、难点、截图、仓库/演示地址 |
| `src/data/about.ts` | 关于页：自我介绍段落、经历时间线、技能（熟练/了解） |
| `src/data/site.ts` | 联系方式：邮箱、GitHub |

作品详情页 `/work/:id` 完全由 `works.ts` 驱动，字段留空时对应区块自动不渲染。

## 上线前待办

- [x] 第一个真实作品：个人知识库（`id: knowledge-base`）
- [ ] 继续补充作品：在 `works.ts` 里追加对象即可
- [ ] `src/data/about.ts` 真实自我介绍、经历时间线、技能
- [x] 联系方式：`src/data/site.ts`（邮箱 `suqiyu0852@163.com`、GitHub `Menorial`），微信已移除
- [x] 作品详情页结构化：角色 / 项目介绍 / 关键点 / 图集 / 演示链接
- [x] 技术标签筛选、自定义 404、复制邮箱、Lightbox 焦点陷阱
- [x] `index.html` 社交分享图 `og.jpg`（1200×630，绝对地址）
- [x] 作品配图：`public/images/` + `imageHref`（卡片封面）/ `heroImageHref`（详情主图）
