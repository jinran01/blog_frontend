# Fiee's Blog Portal

基于 **Nuxt 4 + Vue 3 + Tailwind CSS** 构建的现代化全栈个人技术博客前台门户，与后端 Spring Boot 3 + Sa-Token 网关深度协同，兼顾 SSR 搜索引擎收录、极客视觉体验与全端响应式交互。

- **线上站点**：[https://www.aifiee.cn](https://www.aifiee.cn)
- **后端配套**：Spring Boot 3 + MyBatis-Plus + Redis + Sa-Token + WebSocket

---

## 核心特性

### 1. 内容阅读与 SEO 基建
- **SSR 服务端渲染与动态 Sitemap**：内置 Nitro 路由 `/sitemap.xml` 动态拉取已发布文章列表，配合 `robots.txt`、`htmlAttrs (lang="zh-CN")` 与动态 `useSeoMeta` 提升搜索引擎收录质量。
- **沉浸式文章阅读**：基于 `md-editor-v3` 渲染 Markdown 正文，支持桌面端/移动端目录导航（`ArticleToc`）、阅读进度百分比、上次阅读位置自动恢复、点赞/收藏与分享链接复制。
- **多级评论系统**：支持主评论无限滚动、二级回复分页、Emoji 表情面板、审核模式提示以及基于后端 `isAuthor` 字段的精准「作者」标识。
- **全文检索**：支持导航栏快捷搜索与 `Ctrl + K` / `⌘K` 全局弹窗检索（带关键词安全高亮与 `ESC` 关闭）。

### 2. 社区互动与多媒体体验
- **时间轴归档（`/public`）**：按年份/月份分组，支持年份与分类双维度筛选及 `IntersectionObserver` 无限滚动加载。
- **友情链接（`/friends`）**：支持友链列表展示、站长信息一键复制、在线申请表单校验与实时预览卡片。
- **弹幕留言板（`/message/board`）**：支持后台动态配置背景图（`messageBackgroundImage`）、防重叠动态轨道、页面切后台自动暂停、暂停/恢复控制、快捷 Emoji 与全部留言抽屉。
- **WebSocket 实时聊天室（`ChatWidget`）**：支持在线文字/语音/Emoji 交流，以及基于主键游标的历史消息向上滚动懒加载。
- **首页音乐播放器（`MusicPlayer`）**：通过 Nitro 服务端代理拉取歌单（`/music-api/playlist`）与 LRC 歌词（`/music-api/lyric`），实现实时同步滚动歌词。

### 3. 账号体系与安全体验
- **多元登录方式**：支持账号密码登录/注册，以及 **GitHub / QQ** 第三方 OAuth 快捷登录（采用后端签发 `state` 统一校验，兼容移动端跨容器跳转）。
- **个人资料与账号安全（`UserProfileModal`）**：双标签管理基本资料、头像上传、邮箱验证码换绑、第三方账号首次设置密码及修改密码。
- **角色权限视图**：导航栏自动识别管理员权限，普通用户默认隐藏「控制台」入口，桌面端与移动端抽屉一致适配。

### 4. 全站视觉与工程细节
- **暗黑模式防闪白（FOUC）**：`<head>` 同步脚本提前注入 `dark` 类，刷新无白屏闪烁。
- **顶部路由进度条与自定义滚动条**：挂载 `<NuxtLoadingIndicator />`，全站替换 `6px` 细窄圆角主题滚动条。
- **维护模式与统一错误页**：支持后台下发 `siteStatus`、`maintenanceStartTime` 与 `maintenanceEndTime` 驱动维护页真实倒计时与进度条（服务端返回 `HTTP 503`）；新增 `app/error.vue` 与 `[...slug].vue` 兜底所有 404/500 异常。
- **全局 Toast 与统一时间格式**：统一由 `GlobalToast.vue` 渲染状态图标（支持点击关闭）；通过 `formatDateTime` / `formatDate` 统一输出 `YYYY-MM-DD HH:mm:ss`（无 ISO `T` 分隔符）。

---

## 技术栈

| 类别 | 技术选型 |
| :--- | :--- |
| 框架 | [Nuxt 4.4](https://nuxt.com/) / [Vue 3.5](https://vuejs.org/) / [Vue Router 5](https://router.vuejs.org/) |
| 样式 | [Tailwind CSS](https://tailwindcss.com/) (`@nuxtjs/tailwindcss`) |
| Markdown 渲染 | [md-editor-v3](https://imzbf.github.io/md-editor-v3/) |
| 服务端引擎 | Nitro (`node-server` preset) |
| 包管理器 | pnpm |

---

## 目录结构

```text
blog-portal/
├── app/
│   ├── app.vue                        # 根组件（进度条、全局弹窗、维护态监听、全局滚动条）
│   ├── error.vue                      # 全局 404 / 500 统一错误页
│   ├── components/
│   │   ├── AppHeader.vue              # 公共导航栏（含移动端抽屉、全文搜索、权限入口）
│   │   ├── ArticleComments.vue        # 文章评论与二级回复组件
│   │   ├── ArticleToc.vue             # 文章目录（桌面卡片 + 移动端抽屉）
│   │   ├── ChatWidget.vue             # WebSocket 实时聊天室（游标分页历史记录）
│   │   ├── GlobalAuthModal.vue        # 登录 / 注册 / OAuth 授权弹窗
│   │   ├── GlobalToast.vue            # 全局统一状态提示框
│   │   ├── MusicPlayer.vue            # 音乐播放器与同步歌词组件
│   │   ├── ScrollToTop.vue            # 悬浮返回顶部按钮
│   │   └── UserProfileModal.vue       # 个人资料与账号安全弹窗
│   ├── composables/
│   │   ├── blogConfig.js              # 全站动态配置与 OSS 域名同步
│   │   ├── useApi.js                  # 统一 API 请求封装与 SSR 守卫
│   │   ├── useAssetUrl.js             # OSS / 静态资源绝对路径解析
│   │   ├── userAuth.js                # 登录态复水、权限判断、登出与弹窗控制
│   │   ├── useTheme.js                # 浅色 / 深色主题状态管理
│   │   └── useTost.js                 # 全局 Toast 触发器与前缀清洗
│   ├── pages/
│   │   ├── index.vue                  # 首页（Hero、文章流、分类/标签筛选、侧边栏）
│   │   ├── public.vue                 # 文章归档时间轴
│   │   ├── friends.vue                # 友情链接与在线申请
│   │   ├── maintenance.vue            # 系统维护页（真实倒计时与进度条）
│   │   ├── [...slug].vue              # 404 路由兜底页
│   │   ├── article/[id].vue           # 文章详情页
│   │   ├── message/board.vue          # 弹幕留言板
│   │   └── auth/
│   │       ├── callback.vue           # GitHub OAuth 回调页
│   │       └── qq-callback.vue        # QQ OAuth 回调页
│   └── utils/
│       ├── formatTime.js              # 全站统一时间格式化工具
│       └── sanitize.js                # 搜索高亮 HTML 安全过滤
├── server/
│   └── routes/
│       ├── sitemap.xml.js             # 动态站点地图生成
│       └── music-api/
│           ├── playlist.get.js        # 歌单代理接口
│           └── lyric.get.js           # 歌词代理接口（含 SSRF 校验）
├── assets/
│   └── emojis.js                      # 评论/聊天室/留言板表情库
├── public/
│   ├── robots.txt                     # 爬虫规则与 Sitemap 声明
│   └── *.png / favicon.ico            # 站点静态图标资源
├── docs/                              # 接口联调与版本更新文档
├── nuxt.config.js                     # Nuxt 运行时配置与全局 Head 设置
└── tailwind.config.js                 # Tailwind CSS 配置
```

---

## 环境配置

在项目根目录创建 `.env` 文件（参考 `nuxt.config.js` 中的 `runtimeConfig.public`）：

| 变量名 | 必填 | 默认值 | 说明 |
| :--- | :---: | :--- | :--- |
| `NUXT_PUBLIC_SITE_URL` | 否 | `https://www.aifiee.cn` | 站点对外域名（用于 Sitemap 与 SEO 元信息） |
| `NUXT_PUBLIC_API_BASE` | 否 | `''`（空） | 后端 API 根地址；**生产环境通过 Nginx 反代 `/api/*` 时保持为空即可**，本地直连后端时可填 `http://localhost:8080` |
| `NUXT_PUBLIC_WSS_URL` | 否 | `''` | WebSocket 聊天室连接地址（如 `wss://www.aifiee.cn/ws/chat`） |
| `NUXT_PUBLIC_GITHUB_ID` | 否 | `''` | GitHub OAuth App Client ID |
| `NUXT_PUBLIC_GITHUB_REDIRECT_URI` | 否 | `''` | GitHub OAuth 回调地址（如 `https://www.aifiee.cn/auth/callback`） |
| `NUXT_PUBLIC_QQ_ID` | 否 | `''` | QQ 互联 App ID |
| `NUXT_PUBLIC_QQ_REDIRECT_URI` | 否 | `''` | QQ 互联回调地址（如 `https://www.aifiee.cn/auth/qq-callback`） |
| `NUXT_PUBLIC_MUSIC_SERVER` | 否 | `netease` | 音乐平台标识 |
| `NUXT_PUBLIC_MUSIC_PLAYLIST_ID` | 否 | `3778678` | 首页音乐播放器默认歌单 ID |
| `NUXT_PUBLIC_METING_API` | 否 | `''` | 自定义 Meting API 地址（留空使用内置默认源） |

---

## 快速开始

### 环境要求
- Node.js `>= 20`
- pnpm `>= 9`

### 安装依赖与本地开发

```bash
# 安装依赖
pnpm install

# 启动本地开发服务器（默认 http://localhost:3000）
pnpm dev
```

### 生产构建与运行

```bash
# 构建生产产物（输出到 .output/）
pnpm build

# 启动生产服务
node .output/server/index.mjs
```

> **Windows PowerShell 提示**：如果本地执行策略限制了 `pnpm.ps1`，可使用 `pnpm.cmd install` / `pnpm.cmd build`。

### Nginx 生产部署参考

生产环境推荐通过 Nginx 统一承接 HTTPS，将 `/api/` 与 `/ws/` 转发至 Spring Boot 后端，其余页面与 `/sitemap.xml`、`/music-api/` 转发至 Nuxt Nitro 服务（默认 `3000` 端口）：

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8080;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}

location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

---

## 近期版本演进

- **`v1.0.9`**：归档/友链/留言板/维护页/404/OAuth 回调页全面优化；新增全局 `error.vue` 与 `formatTime.js` 全站时间去 `T`；导航栏按钮重构并对普通用户隐藏控制台；暗黑模式防闪白、顶部进度条与全站自定义滚动条；全局 Toast 去重。
- **`v1.0.8`**：首页与移动端适配、公共导航栏、文章详情页及评论区全面优化。
- **`v1.0.7`**：聊天室游标分页懒加载、个人中心首次设密、OAuth 服务端 `state` 统一校验。
- **`v1.0.6`**：安全加固、全站中文化、组件拆分重构及聊天室 WebSocket 鉴权对接。
- **`v1.0.5`**：接入首页音乐歌单与实时同步 LRC 歌词。
- **`v1.0.4`**：安全加固、SSR 自调用防递归守卫、动态 Sitemap 与前端性能优化。

---

## License

MIT
