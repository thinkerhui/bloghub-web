# BLOGHUB Web 前端（PWA）项目计划书

> 状态：v0.5 · 部署脚本与 ETL 已落定（2026-06-08）
> 更新：2026-06-06
> 配套规范：[DESIGN_STYLE.md](./DESIGN_STYLE.md)

### ✅ 已确认的选型

| 维度 | 选择 |
| --- | --- |
| 前端框架 | **Vite + React 18 + TypeScript**（与 `facultyhub/web-vite` 同栈，部署一致） |
| 路由 | **React Router v6** |
| API 层 | **独立 Python FastAPI 服务**（放进 `bloghub/api/` 顶层包，与爬虫同仓） |
| 认证 | **邮箱 + 密码 + JWT (access + refresh, httpOnly cookie)** |
| 数据库 | **Postgres**（crawler 暂留 SQLite + 定时 ETL → Postgres；API 写 Postgres） |
| 字体 | **Self-host**（不依赖 Google Fonts，国内访问稳定） |
| 跨域 | **同域反代**（API 与前端同域，cookie 走 SameSite=Lax） |
| 部署 | **前端 → 腾讯云 CDN**；**后端 → 广州服务器**（uvicorn + Nginx 反代）；**域名 → `bloghub.thinkerhui.top`** |
| 交付范围 | **Phase 0 + 1 + 2**（基础 / 只读 / 用户与行为） |
| 样式 | **Tailwind CSS + CSS Variables (Design Tokens)** |
| 状态 | **TanStack Query + Zustand + React Hook Form + Zod** |
| 图标 | **Lucide React**（1.5px 描边）+ 蜜蜂图作为**唯一品牌 Mark**（见 DESIGN_STYLE §8.1） |
| 无障碍原语 | **Radix Primitives** |
| PWA | **vite-plugin-pwa**（Workbox 内核；本轮：Manifest + 安装提示） |
| **深色模式** | ✅ 需要（DESIGN_STYLE §2.2 已给配色） |
| **i18n** | ✅ 需要，**多语言架构**（不只中英，预留扩展位）；用 i18next + react-i18next |
| **推送通知** | ✅ 需要，进入 Phase 4（不在 0+1+2 内） |
| **反馈入口** | ✅ 需要；**"提交博客"是反馈的一个子类**（其他：报告问题 / 内容建议 / 其他） |

### 📝 选型变更记录

- v0.1 → v0.2：API 放 `bloghub/api/` 顶层包；DB 走 Postgres；Token 走 JWT。
- v0.2 → v0.3：前端从 **Next.js 15** 改为 **Vite + React**。
- **v0.3 → v0.4**：
  - 字体 self-host（Google Fonts 国内不稳）
  - 同域反代（`bloghub.thinkerhui.top` 下 `/api/*` 走 Nginx → uvicorn）
  - 部署目标明确：前端腾讯云 CDN + 后端广州服务器
  - 加入深色模式、推送通知、多语言 i18n
  - "提交博客"重定位为"反馈"入口的子类
  - 品牌 Mark = 蜜蜂图（来自 `~/下载/极简蜜蜂标志设计.png`），已压缩为 7 个 PWA 资源（`bloghub-web/assets/icons/`）
- **v0.4 → v0.5**：
  - 落定部署脚本 3 个：`scripts/deploy-web-cdn.sh`、`scripts/deploy-api.sh`、`scripts/etl-sqlite-to-postgres.py`
  - ETL 触发：**cron + Python 脚本**，每 15 分钟一次，失败推钉钉
  - 默认主题 `auto`
  - 目标用户群：全部（影响推荐冷启动）
  - API 版本前缀：`/api/v1/...`

---

## 〇、当前事实

| 现状 | 备注 |
| --- | --- |
| 后端（Python） | `/home/thinkerhui/workspace/bloghub/` —— 基于 `agentcrawler` 的爬虫流水线 |
| 数据库 | SQLite `bloghub.db`，已有 `blogs / posts / topics / blog_sources / blog_source_links / crawl_runs` 六张表 |
| 内容数据 | 仅**元数据**（标题、摘要、URL、标签、阅读时长等），**不存全文** —— 点击跳转到原文 |
| 用户 / 行为 | ❌ 不存在：没有 `users` / `likes` / `favorites` / `follows` / `read_history` 表，也没有 API 层 |
| 前端 | ❌ 不存在，本次要从零搭建 |
| 浏览器目标 | 桌面 + 手机，**PWA**（可安装、可离线、推送可选） |

> 因此本次前端工作不仅是 UI，还要**定义 + 搭建 API 层和用户/行为数据层**。下面所有方案都基于这个前提。

---

## 一、产品目标

| 目标 | 描述 | 优先级 |
| --- | --- | --- |
| 发现好博客 | 通过内容相似 + 协同过滤推荐文章 | P0 |
| 沉浸阅读入口 | 卡片预览 → 跳转原文，路径短、信息密度高 | P0 |
| 关注与收藏 | 关注博客 / 收藏文章，沉淀个人库 | P0 |
| 跨端一致 | 桌面 + 手机体验对等，断点优雅 | P0 |
| 离线可用 | 安装为 PWA 后核心流（浏览已缓存内容）可离线 | P1 |
| 个性化推荐 | 基于行为信号调权 | P1 |
| 推送通知 | 新文章/关注博客更新提醒 | P2 |

---

## 二、技术选型（已确认）

> 详细优劣在 [附录 A](#附录-a技术选型详评)。

### 2.1 前端框架

**Vite + React 18 + TypeScript**（✅ 已确认）

- 与 `facultyhub/web-vite` 部署链一致（build → CDN/OSS）
- React Router v6 处理路由
- `vite-plugin-pwa` 处理 PWA

### 2.2 样式方案

| 方案 | 说明 |
| --- | --- |
| **Tailwind CSS + CSS Variables (Design Tokens)** ✅ | 把 DESIGN_STYLE.md 里的所有 token 落到 `tailwind.config.ts` + `:root` 变量；组件用工具类组合 |

### 2.3 状态 / 数据层

| 用途 | 选型 |
| --- | --- |
| 服务端状态 / 缓存 / 重取 | **TanStack Query v5** |
| 客户端轻状态（点赞态、Tab 切换等） | **Zustand** |
| 表单 | **React Hook Form + Zod** |
| 图标 | **Lucide React**（线宽 1.5px，与指南一致） |
| 无障碍行为原语 | **Radix Primitives**（Dialog / Sheet / DropdownMenu） |

### 2.4 API / 后端层

**独立 Python FastAPI 服务**（✅ 已确认）

- 代码位置：`bloghub/api/`（顶层包，与 `bloghub/src/bloghub/` 爬虫并列）
- ORM：SQLAlchemy 2.x + asyncpg
- 数据库：Postgres
- 数据同步：crawler 暂留 SQLite，定期 ETL 同步到 Postgres（详见附录 B）

### 2.5 认证

**邮箱 + 密码 + JWT (access + refresh, httpOnly cookie)**（✅ 已确认）

- 密码：`bcrypt`
- access token：15 min，存 httpOnly cookie
- refresh token：30 天，存另一个 httpOnly cookie（同域 path 分开）
- CSRF：double-submit cookie 模式（前端在 `X-CSRF-Token` 头带上）

### 2.6 PWA

| 方案 | 说明 |
| --- | --- |
| **vite-plugin-pwa**（Workbox 内核）✅ | 本轮范围：**Manifest + 安装提示**；离线缓存 / 推送留到下一轮 |

---

## 三、信息架构 / 路由

```
/                            首页（个性化推荐流）
/explore                     探索首页（搜索 + 专题入口 + 热门博客）
/explore/search?q=           搜索结果
/explore/topic/:slug         专题页（如 "前端" / "AI" / "独立开发"）
/explore/category/:slug      分类页（按行业 / 按内容形式：长文 / 教程 / 随笔）
/blog/:id                    博客主页（简介 + 该博客文章列表 + 关注按钮）
/article/:id                 文章预览页（摘要 + 标签 + 估算阅读时长 + 跳原文 CTA）
/login                       登录
/register                    注册

/me                          个人中心（账号卡片 + 各入口）
/me/history                  浏览历史（按时间倒序）
/me/favorites                收藏夹
/me/following                关注博客列表
/me/settings                 设置（主题、推荐偏好、通知）
```

> **底部 Tab 栏**（手机，< 768px）：首页 / 探索 / 我的（+ 中间 "+" 不放按钮避免误触；按指南不放指示条）

---

## 四、页面设计要点

### 4.1 首页 `/`（推荐流）

- **桌面（≥1024px）**：12 列网格，左 2/3 主推荐区 + 右 1/3 边栏（本周热门 / 关注的博客更新）。
- **平板（768–1023px）**：双列等宽卡片。
- **手机（<768px）**：单列流式，卡片可用左文右图横向组合。
- 首屏：Hero（本周精选 1 篇大图卡片）+ 推荐流。
- **卡片动作栏固定在卡片底部**（指南要求），含点赞 / 收藏 / 分享 / 关注博客。
- 无限滚动，底部 `正在加载…` 细线提示。

### 4.2 文章预览页 `/article/:id`

- 上半：博客名（带关注按钮）+ 标题（衬线大号 32/28px）+ 作者 + 发布时间 + 估算阅读时长。
- 中间：摘要（≤500 字）、标签行（文字 + 下划线）。
- 下半：醒目的 `阅读原文 →` 链接（按钮 4px 圆角，琥珀棕描边或文字按钮），点击 `target="_blank" rel="noopener"`。
- 同时在打开原文时上报"开始阅读"事件（用于阅读时长统计）。

### 4.3 探索 `/explore`

- 顶部：搜索框（圆角 4px，1px 边框，placeholder 用衬线斜体）。
- 主体：专题卡片网格（按行业领域 / 内容形式），每项纯文字 + 下划线样式。
- 底部：热门博客排行（仅名字 + 一句话描述，朴素列表）。

### 4.4 博客主页 `/blog/:id`

- 顶部：博客名（衬线大字）+ 平台 / 语言徽标 + 关注按钮（`+ 关注` / `✓ 已关注`）。
- 简介 + 最近文章列表（卡片用 list-item 紧凑型）。
- 文章按时间倒序。

### 4.5 个人中心 `/me`

- 顶部账号卡（头像 + 邮箱 + 统计：关注数 / 收藏数 / 阅读数）。
- 列表项：左侧线性图标 + 文字、右侧 `>`（无圆角），高度 56px，分割线。
- 入口：浏览历史 / 收藏 / 关注 / 设置 / **反馈** / 退出登录。

### 4.6 反馈入口 `/me/feedback`

> **"提交博客"是反馈的一种类型**。把"提交博客"和"报告问题 / 内容建议"统一为反馈，避免把博客提交通道单独立项、也降低普通用户面对"提交博客"表单时的心理门槛。

入口：`/me` 列表项 `反馈`，点击进入分类选择页 `/me/feedback`。

```
/me/feedback
  ├─ 提交博客      → /me/feedback/submit-blog    （一个博客源）
  ├─ 报告问题      → /me/feedback/bug
  ├─ 内容建议      → /me/feedback/suggestion
  └─ 其他          → /me/feedback/other
```

每类表单字段：

| 类型 | 字段 | 备注 |
| --- | --- | --- |
| 提交博客 | 博客 URL *、博客名、可选说明、可选截图 | 后端只入库 + 标记待人工审核，不入主库 |
| 报告问题 | 问题描述 *、复现步骤、联系方式、可选截图 | |
| 内容建议 | 建议类型（专题 / 分类 / 排序）、描述、示例 URL | |
| 其他 | 描述 *、联系方式 | |

提交成功后：toast `已收到，感谢反馈`，无跳转。`feedbacks` 表存所有类型（用 `type` 字段区分）。后端可在后台导出 / 邮件通知（不属前端范围）。

### 4.7 通用

- 顶部导航：左 LOGO（衬线字标），右 搜索图标 + 头像菜单（桌面）。
- 页面切换：面板内容淡入淡出 `250ms`，不保留上一页元素。
- 加载态：骨架屏（与内容形状一致，**无脉冲**）。
- 空态：极简文字 + 重试按钮。

### 4.8 深色模式（Phase 5 落地，结构先到位）

- 三种状态：`light` / `dark` / `auto`（跟随系统）。
- 默认 `auto`；用户可在 `设置 → 主题` 切换。
- 切换方式：在 `<html>` 上加 `data-theme="dark"`，CSS 变量切换为指南 §2.2 的深色值。
- 不持久化到 localStorage 即跟系统；持久化即用户偏好优先。

### 4.9 i18n（Phase 5 落地，结构先到位）

- 库：**i18next + react-i18next**（按需懒加载语言包，避免初始 bundle 膨胀）
- 默认语言：`zh-CN`；预留 `en-US` / `ja-JP` / 其他扩展位
- key 命名空间按页面分（`feed.*` / `explore.*` / `me.*` / `common.*`）
- 日期 / 数字 / 相对时间：用 `Intl.*` API，**不引入** `moment` / `dayjs`（除非确实需要复杂相对格式）
- 缺失翻译时**不显示 key**，回退到默认语言 + 控制台 warn

---

## 五、组件清单

> 详细 props 会在 Phase 0 完成后单独写组件文档；此处只列名称与用途。

### 5.1 基础 (primitives)
- `Button`（primary / ghost / text 三种）
- `IconButton`
- `TextField` / `TextArea`
- `Tag`（文字 + 下划线）
- `Divider`
- `Avatar`（圆形，0/2/4px 圆角变体）
- `Skeleton`
- `Toast`（底部细文字，无圆角容器）
- `Sheet`（移动端抽屉）
- `Menu`（Radix DropdownMenu 包装）

### 5.2 业务
- `ArticleCard` — variants: `feed-large` / `feed-small` / `list-item` / `minimal`
- `BlogCard`
- `BlogHeader`（博客主页头部）
- `ActionBar`（组合点赞/收藏/分享/关注）
- `LikeButton` / `FavoriteButton` / `ShareButton` / `FollowButton`
- `SearchBar` / `SearchSuggestion`
- `TopicGrid` / `CategoryGrid`
- `AuthorMeta`
- `ReadTime`
- `TopicChip`（仅文字 + 下划线）
- `EmptyState`
- `OfflineBanner`
- `InstallPrompt`

### 5.3 布局
- `AppShell`（响应式）
- `TopBar`
- `BottomTabBar`（仅手机）
- `DesktopSideNav`（仅桌面）
- `PageHeader`
- `Container`（最大 1400px）
- `Grid` / `Stack`

### 5.4 反馈相关

- `FeedbackTypeCard`（类型选择：提交博客 / 报告问题 / 内容建议 / 其他）
- `FeedbackForm`（根据 type 动态渲染字段）
- `FeedbackSuccessToast`

### 5.5 i18n / 主题

- `LocaleSwitcher`（语言切换，桌面用下拉、手机用 Sheet）
- `ThemeSwitcher`（auto / light / dark）
- `I18nProvider`（react-i18next 包装）
- `ThemeProvider`（`data-theme` 属性切换）

---

## 六、数据 / API 契约（草案，需对齐）

> 前端**自己定义**这套接口并实现 / 文档化，与爬虫侧通过 DB 同步（Phase 0 写 mock，Phase 1 起对接真实数据）。

### 6.1 内容侧（只读，与现有 `bloghub.db` 对应）

```
GET    /api/feed?cursor=...          推荐流（首页）
GET    /api/posts/:id                文章详情（不返回全文）
GET    /api/posts/:id/related        相关推荐
GET    /api/blogs/:id                博客信息
GET    /api/blogs/:id/posts          博客文章列表
GET    /api/topics                   专题列表
GET    /api/topics/:slug             专题详情 + 文章列表
GET    /api/categories/:slug         分类详情 + 文章列表
GET    /api/search?q=&type=          全文 + 标签 + 博客
GET    /api/trending                 热门博客 / 热门文章
```

### 6.2 用户 / 行为（需新建表）

```
# 用户
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/me

# 行为
POST   /api/events                   上报行为（like / favorite / share / click / search / read_start / read_dwell）
GET    /api/me/history?cursor=       浏览历史
GET    /api/me/favorites?cursor=     收藏
GET    /api/me/following             关注博客
POST   /api/me/follow/:blogId        关注
DELETE /api/me/follow/:blogId        取消关注
POST   /api/me/favorite/:postId      收藏
DELETE /api/me/favorite/:postId      取消收藏

# 反馈（含"提交博客"作为子类型）
POST   /api/feedback                 提交反馈（body: { type, payload }）
GET    /api/feedback/types           获取反馈类型列表 + 各类型字段 schema
```

### 6.2.5 推送订阅（Phase 4）

```
POST   /api/me/push/subscribe        注册 push 订阅
DELETE /api/me/push/subscribe        注销 push 订阅
```

### 6.3 推荐（Phase 3）

```
GET    /api/recommendations?cursor=  个性化推荐
GET    /api/recommendations/explain  （可选）解释推荐理由
```

### 6.4 数据库新增表（待你确认后我会写 schema 草稿）

- `users`（id / email / password_hash / created_at / prefs_json / locale / theme）
- `user_follows`（user_id / blog_id / created_at）
- `user_favorites`（user_id / post_id / created_at）
- `user_likes`（user_id / post_id / created_at）
- `user_events`（id / user_id / anon_id / type / target_id / target_type / dwell_ms / ts / meta_json）
- `user_reads`（user_id / post_id / post_url / ts / dwell_ms）
- `user_push_subscriptions`（id / user_id / endpoint / p256dh / auth / created_at）—— Phase 4
- `feedbacks`（id / user_id / type / payload_json / status / created_at）—— 含 `submit_blog` / `bug` / `suggestion` / `other`

---

## 七、PWA 范围

| 能力 | Phase | 说明 |
| --- | --- | --- |
| Manifest + 图标 | 0 | name / short_name / theme_color `#FDF9F3` / background_color `#FDF9F3` / display `standalone` |
| 安装提示 | 0 | 自定义 Sheet，不弹全屏 |
| 离线 Shell | 1 | 缓存 AppShell + 字体；导航壳可离线 |
| 离线内容 | 1 | 缓存最近 50 篇访问过的文章元数据 |
| 启动屏 | 0 | 衬线 LOGO 居中，无进度条 |
| 推送通知 | 4 | 仅"关注的博客有新文章" |
| 后台同步 | 4 | 离线行为事件入队，恢复后批量上报 |

---

## 七.5、部署架构

### 七.5.1 拓扑

```
                        ┌──────────────────────────┐
                        │  bloghub.thinkerhui.top  │  ← Nginx (CDN 入口)
                        └──────────┬───────────────┘
                                   │
                  ┌────────────────┼────────────────┐
                  │                                  │
          静态资源路径                          /api/* 路径
       /  /assets/*  /icons/*                （同域反代）
       /sw.js  /manifest.webmanifest              │
                  │                                  │
                  ▼                                  ▼
       ┌────────────────────┐               ┌────────────────────┐
       │ 腾讯云 CDN          │               │ 广州服务器           │
       │ (静态 SPA + 资源)   │               │ Nginx → uvicorn    │
       │ 缓存 index.html    │               │ FastAPI :8000      │
       │ 缓存 /assets/*     │               └─────────┬──────────┘
       └────────────────────┘                         │
                                                      ▼
                                          ┌────────────────────┐
                                          │ Postgres 16        │
                                          │ bloghub_content    │
                                          │ bloghub_user       │
                                          │ bloghub_event      │
                                          └────────────────────┘
                                                  ▲
                                                  │ ETL 定时
                                                  │
                                          ┌────────────────────┐
                                          │ bloghub (crawler)  │
                                          │ SQLite bloghub.db  │
                                          └────────────────────┘
```

### 七.5.2 域名与路径

| 路径 | 目标 | 说明 |
| --- | --- | --- |
| `https://bloghub.thinkerhui.top/` | 腾讯云 CDN → `dist/index.html` | 入口页 |
| `https://bloghub.thinkerhui.top/assets/*` | 腾讯云 CDN → `dist/assets/*` | Vite 产物（带 hash） |
| `https://bloghub.thinkerhui.top/icons/*` | 腾讯云 CDN → `dist/icons/*` | PWA 图标 |
| `https://bloghub.thinkerhui.top/manifest.webmanifest` | 腾讯云 CDN | |
| `https://bloghub.thinkerhui.top/sw.js` | 腾讯云 CDN | Service Worker |
| `https://bloghub.thinkerhui.top/api/*` | 广州 Nginx → `127.0.0.1:8000`（uvicorn） | 同域反代，无 CORS 烦恼 |
| `https://bloghub.thinkerhui.top/health` | 同上 | 健康检查 |

### 七.5.3 Cookie 策略

- 同域后 cookie `SameSite=Lax` 即可（无需 `None; Secure` 跨域配置）
- `__Secure-access-token` / `__Secure-refresh-token` 两个 httpOnly cookie
- `Secure` flag 必开（HTTPS 必备）
- CSRF：double-submit cookie（前端在 `X-CSRF-Token` 头带上从 `csrf_token` cookie 读出的值）

### 七.5.4 CDN 缓存策略

| 资源 | 缓存策略 | 说明 |
| --- | --- | --- |
| `index.html` | `no-cache, must-revalidate` | 永远回源，避免新版本被锁 |
| `/assets/*`（带 hash） | `public, max-age=31536000, immutable` | 一年内永不过期 |
| `/icons/*` | `public, max-age=2592000` | 30 天 |
| `/manifest.webmanifest` | `public, max-age=3600` | 1 小时 |
| `/sw.js` | `no-cache, must-revalidate` | Service Worker 必须每次校验 |
| `/api/*` | `no-store` | 永远不缓存 |

### 七.5.5 数据流

1. **内容写入**：crawler 写 `bloghub.db` (SQLite) → **ETL 任务（cron + Python 脚本，每 15 分钟）** → Postgres
2. **用户行为**：前端直写 Postgres
3. **推荐 / 统计**：从 Postgres 物化视图 / 聚合表读
4. **推送**：用户订阅表在 Postgres；推送发送走独立 worker

ETL 任务脚本：`bloghub-web/scripts/etl-sqlite-to-postgres.py`（draft 阶段，明天整合到 `bloghub/api/` 仓库）。
增量同步策略：用 `updated_at` 作游标，只同步上次同步之后变更的行；upsert 写入（`INSERT ... ON CONFLICT (id) DO UPDATE`）。
失败告警：可选推钉钉（`BLOGHUB_ETL_DINGTALK_URL` 环境变量）。

### 七.5.6 环境

| 环境 | 前端 | 后端 | DB |
| --- | --- | --- | --- |
| 本地 dev | `vite dev :5173` | `uvicorn --reload :8000` | docker-compose 起 Postgres |
| 预发布 | 腾讯云 CDN 单独子路径 / `pre.bloghub.thinkerhui.top` | 广州服务器另一端口（`:8001`）+ Nginx | 同一 Postgres 不同库 |
| 生产 | 腾讯云 CDN | 广州服务器 `:8000` | 同一 Postgres |

### 七.5.7 字体 self-host 落地方案

- 字体文件来源：[Fontsource](https://fontsource.org/)（npm 包，自动子集化）
- 选用字体：
  - 标题：**Cormorant Garamond**（@fontsource/cormorant-garamond）
  - 正文：**Inter**（@fontsource-variable/inter）
  - 衬线中文兜底：Source Han Serif / Noto Serif SC（@fontsource/noto-serif-sc，仅标题）
- 子集化策略：英文 + 拉丁扩展用 Cormorant / Inter；中文按字符按需懒加载
- 落地：Vite 字体子集化插件（vite-plugin-subset-font 或 `fontmin`）
- 字重限制：标题只引 600/700，正文只引 400/500，**不引 100/200/300/800/900**

### 七.5.8 部署脚本

三个脚本（`bloghub-web/scripts/`，与 facultyhub 部署脚本同模式）：

| 脚本 | 触发位置 | 内容 | 失败行为 |
| --- | --- | --- | --- |
| `deploy-web-cdn.sh` | 本地 | `npm run build` → `coscli sync` 或 COS API fallback → `tccli cdn PurgePathCache` 或 TC3 API fallback | 中断并打印 |
| `deploy-api.sh` | 本地 | 推送 → ssh 远端（备份、git pull、uv sync、pytest、alembic upgrade、重启 uvicorn、健康检查 10 次重试） | 中断并打印 |
| `etl-sqlite-to-postgres.py` | 广州服务器 cron | 增量 upsert 5 张内容表 + 写 `etl_runs` 日志 + 失败时推钉钉 | 单行失败不中断；批次失败回滚整批 |

详细使用见 `bloghub-web/scripts/README.md`。

---

## 八、分阶段交付

## 八、分阶段交付

> 每个 Phase 结束都跑一遍 Lighthouse + 设计规范对照（颜色 / 间距 / 字体 / 动效），不达 90+ 不进入下个 Phase。

### Phase 0 · 基础（约 3–5 天）
- 项目脚手架（Vite + React 18 + TS + Tailwind + Design Tokens）
- 设计 token → CSS 变量 → Tailwind theme（**含深色模式变量骨架**）
- 字体 self-host 接入（Cormorant Garamond + Inter + Noto Serif SC，仅 600/700 与 400/500）
- 蜜蜂图品牌 Mark 接入（splash、about、avatar 兜底位；UI 不混用）
- AppShell + 响应式断点
- 基础组件（Button / IconButton / Tag / Divider / Skeleton / Avatar）
- 业务组件雏形（ArticleCard / ActionBar / SearchBar）
- i18n Provider + Theme Provider 骨架（**先 zh-CN + auto 主题**，先打地基）
- Mock 数据 + 路由骨架
- PWA Manifest + 图标（蜜蜂图 7 个尺寸）
- `bloghub-web/` + `bloghub/api/` 仓库脚手架
- docker-compose 起本地 Postgres + 初始 Alembic migration（用户/行为/反馈表）

### Phase 1 · 只读体验（约 5–7 天）
- 首页推荐流（含 Hero）
- 文章预览页 + 跳转原文
- 博客主页
- 探索首页（搜索 + 专题网格 + 热门）
- 搜索结果（debounce + 最近搜索）
- 无限滚动 + 骨架屏
- 真实 API 对接（`/api/feed` `/api/posts/:id` `/api/blogs/:id` `/api/search` 等）

### Phase 2 · 用户与行为（约 5–7 天）
- Auth（注册 / 登录 / 退出 / session）
- JWT 双 cookie + CSRF
- 行为事件 SDK（埋点 + 队列 + 重试）
- 点赞 / 收藏 / 分享 / 关注 全部接 API
- 个人中心 + 浏览历史 + 收藏 + 关注列表
- 设置页基础项
- 反馈入口（4 个子类型：提交博客 / 报告问题 / 内容建议 / 其他）

### Phase 2 · 用户与行为（约 5–7 天）
- Auth（注册 / 登录 / 退出 / session）
- 行为事件 SDK（埋点 + 队列 + 重试）
- 点赞 / 收藏 / 分享 / 关注 全部接 API
- 个人中心 + 浏览历史 + 收藏 + 关注列表
- 设置页基础项

### Phase 3 · 推荐 + 性能（约 4–6 天）
- 推荐 API + 首页接入
- 行为聚合任务（夜间）
- 图片懒加载、路由预取、字体子集
- Lighthouse / Core Web Vitals 优化

### Phase 4 · PWA + 推送（约 3–5 天）
- Service Worker 完善
- 离线策略（StaleWhileRevalidate + CacheFirst）
- 推送订阅 + 服务端（关注的博客有新文章）
- 安装提示 UI 打磨

### Phase 5 · 体验完善（约 3–5 天）
- 深色模式（按指南 §2.2 配色；`prefers-color-scheme` + 手动切换）
- i18n（架构先行：`zh-CN` 默认，可平滑加 `en-US` / `ja-JP` …）
- 渐进式 Web 指标上报（Web Vitals → 行为事件）
- 单元测试 / E2E（Playwright）

---

## 九、风险与待办

| 风险 | 缓解 |
| --- | --- |
| 没有现成后端 API，全栈工作量被低估 | Phase 0 同步搭最小 FastAPI 骨架（`bloghub/api/`），并与爬虫解耦 |
| 推荐冷启动（无用户行为时怎么推） | 默认用编辑精选 + 内容相似度做"基础流"，行为上来后再加权 |
| PWA 推送在 iOS Safari 上受限 | iOS 16.4+ 才支持；UI 上做能力检测降级 |
| 文章跳转外链后用户回不来 | 跳转前埋点击事件，回流时可基于历史推荐"还没读完"的文章 |
| 设计 token 分散到 Tailwind + CSS 变量两处易漂移 | 集中放到 `src/design/tokens.ts`，由脚本生成 Tailwind theme + CSS 变量 |

---

## 十、决策记录与待确认

### ✅ 已确认

1. 前端框架：**Vite + React 18 + TS**（与 facultyhub 部署链一致）
2. API 层：**独立 Python FastAPI 服务**，放 `bloghub/api/`
3. 认证：**邮箱 + 密码 + JWT**
4. 数据库：**Postgres**（API 直接写 Postgres；crawler 暂留 SQLite + ETL 同步）
5. 交付范围：**Phase 0 + 1 + 2**
6. PWA 范围：**Manifest + 安装提示**（不做离线）
7. 字体：**self-host**（Cormorant Garamond + Inter + Noto Serif SC）
8. 跨域：**同域反代**（`bloghub.thinkerhui.top` 下 `/api/*` 走 Nginx → uvicorn）
9. 部署：**前端 → 腾讯云 CDN**；**后端 → 广州服务器**；**域名 → `bloghub.thinkerhui.top`**
10. 深色模式：**需要**（Phase 5 落地，结构先到位）
11. i18n：**需要**，多语言架构（i18next + react-i18next，Phase 5 落地）
12. 推送通知：**需要**（Phase 4 落地）
13. 反馈入口：**需要**；"提交博客"为子类（与报告问题/内容建议/其他并列）
14. 品牌 Mark：**蜜蜂图**（已生成 7 个 PWA 资源，使用边界见 DESIGN_STYLE §8.1）

### ⏳ 待你确认（不阻塞 Phase 0 起手，可在 Phase 1 期间定）

- ✅ **默认主题**：`auto`（跟随系统）
- ✅ **目标用户群**：全部（技术 / 大众 / 自媒体，影响推荐冷启动）
- ✅ **API 版本前缀**：`/api/v1/...`
- ✅ **CI/CD**：不用 GitHub Actions，写本地脚本（已完成：`scripts/deploy-web-cdn.sh` / `deploy-api.sh`）
- ✅ **ETL 触发**：cron + Python 脚本，每 15 分钟一次（已完成：`scripts/etl-sqlite-to-postgres.py`）

### 📋 当前 open（剩余，待 Phase 1 期间定）

- **首页推荐冷启动策略**：无用户行为时怎么排？（编辑精选 / 关注博客更新 / 热门排序）
- **CDN 缓存刷新的具体范围**：现在脚本只刷 `/`，要不要每次也刷 `/assets/`？
- **后端进程管理**：systemd / pm2 / nohup？facultyhub 用 pm2，bloghub 跟齐还是换 systemd？

---

## 附录 A：技术选型详评

### A.1 Vite + React vs Next.js 15

| 维度 | Vite + React | Next.js 15 |
| --- | --- | --- |
| 部署 | 纯静态产物，build → CDN/OSS 即可 | 需 Node 进程（Vercel / 自托管 Node） |
| Bundle | 小、构建快 | 较大、构建慢 |
| 路由 | 选 React Router / TanStack Router | 内建文件路由 |
| SSR / RSC | 不支持 | 支持 |
| API Routes | 不支持 | 支持（与 RSC 配对使用） |
| PWA | `vite-plugin-pwa`（Workbox 内核） | `@ducanh2912/next-pwa` / `Serwist` |
| 适合场景 | 客户端为主、可静态托管 | 强 SSR 需求 / 全栈一仓 |
| **本项目（CDN 静态部署）** | ✅ **完美** | ❌ 静态导出会阉割价值 |

**最终选择 Vite + React**：部署链与 `facultyhub/web-vite` 一致，技术栈统一，运维成本最低。

### A.2 Tailwind + CSS Variables 模式

```
: root { --bg-paper: #FDF9F3; }
tailwind.config.ts: colors.paper = 'var(--bg-paper)'
```

- 改 token 不用动组件代码
- 深色模式只需覆盖变量
- 适合本项目多 token 的状况

### A.3 TanStack Query 关键配置

- `staleTime: 60s`（推荐流不必实时）
- `placeholderData: keepPrevious`（切换 tab 体验顺滑）
- 乐观更新（点赞 / 收藏）
- 失败重试：网络错 3 次，业务错 0 次

---

## 附录 B：开放问题清单（持续更新）

- [ ] 推荐算法是放在前端聚合调用，还是后端独立服务？**倾向后端独立服务**，前端只消费
- [ ] 文章摘要来源是后端生成（爬取时同步）还是前端按需截取？**已确认后端生成**（schema 已有 summary 字段）
- [ ] 是否需要"夜间模式自动切换"？**待你确认**
- [ ] 关注博客的更新通知，是 push 还是仅站内消息？**待你确认**
- [ ] 内容语言：是否需要 en / ja 切换？**待你确认**

---

## 附录 C：明天开干的 Phase 0 任务清单（草案）

> 明天会话开始时，我会按这个顺序推进，每完成一项跟你确认一次。

### C.1 仓库脚手架

```
bloghub-web/                    前端 (Vite + React + TS)
  ├─ docs/                      ← DESIGN_STYLE.md, PROJECT_PLAN.md 已在
  ├─ src/
  │   ├─ app/                   ← 路由 + 页面组件
  │   ├─ components/            ← 业务组件
  │   ├─ design/                ← tokens.ts → 生成 tailwind theme + CSS vars
  │   ├─ lib/                   ← fetch 封装、analytics、auth
  │   ├─ stores/                ← zustand stores
  │   └─ main.tsx
  ├─ public/
  │   ├─ icons/                 ← PWA 图标
  │   └─ manifest.webmanifest
  ├─ tailwind.config.ts
  ├─ vite.config.ts             ← vite-plugin-pwa 配置
  └─ package.json

bloghub/api/                    FastAPI 服务（与 src/bloghub/ 并列）
  ├─ bloghub_api/
  │   ├─ main.py                ← FastAPI app
  │   ├─ deps.py                ← 依赖注入（DB / 当前用户）
  │   ├─ models/                ← SQLAlchemy models
  │   ├─ schemas/               ← Pydantic schemas
  │   ├─ routers/               ← 路由模块
  │   │   ├─ auth.py
  │   │   ├─ feed.py
  │   │   ├─ posts.py
  │   │   ├─ blogs.py
  │   │   ├─ topics.py
  │   │   ├─ search.py
  │   │   ├─ me.py
  │   │   └─ events.py
  │   ├─ core/                  ← config / security / db
  │   ├─ etl/                   ← SQLite → Postgres 同步任务
  │   └─ tests/
  ├─ alembic/                   ← 数据库迁移
  ├─ pyproject.toml
  └─ docker-compose.yml         ← 本地 Postgres
```

### C.2 Phase 0 详细动作

1. `bloghub-web` 初始化：`npm create vite@latest` + TS 模板
2. 装依赖：Tailwind、PostCSS、autoprefixer、Lucide、TanStack Query、Zustand、RHF、Zod、Radix、React Router、vite-plugin-pwa
3. 把 `DESIGN_STYLE.md` 的 token 落到：
   - `src/design/tokens.ts`（TS 单一来源）
   - 脚本生成 `tailwind.config.ts` 的 theme
   - `src/design/index.css` 的 `:root` 变量
4. 字体接入：Cormorant Garamond + Inter（用 Google Fonts 或 self-host，看部署）
5. 搭 AppShell + 响应式断点（手机 BottomTab / 桌面 SideNav 切换）
6. 实现基础组件：`Button` / `IconButton` / `Tag` / `Divider` / `Avatar` / `Skeleton` / `EmptyState`
7. 业务组件雏形：`ArticleCard`（variants）/ `ActionBar` / `SearchBar` / `TopicChip`
8. Mock 数据（前端硬编码 20 篇假文章 + 5 个假博客）打通首页骨架
9. `bloghub/api/` 初始化：FastAPI 最小骨架 + `/health` + `/api/v1/feed`（返回 mock）
10. docker-compose 起 Postgres + 跑初始 migration（用户/行为表）
11. PWA Manifest + 图标（暂时占位）+ 安装提示 Sheet

### C.3 明天第一步要问你的

> 用户已提前回答，下面是结论 + 还需要确认的。

- ✅ 字体：**self-host**（Cormorant Garamond + Inter + Noto Serif SC via Fontsource）
- ✅ API 跨域：**同域反代**（Nginx 在 `bloghub.thinkerhui.top` 把 `/api/*` 反到 `127.0.0.1:8000`）
- ✅ 品牌 Mark：**蜜蜂图**（已生成 7 个 PWA 尺寸，使用边界见 DESIGN_STYLE §8.1）
- ⏳ 仍要问（已与之前的"待确认"合并到 第十节）
  - 默认主题：`auto` / `light`？
  - 反馈类别的优先级排序
  - 推荐冷启动策略（编辑精选 / 内容相似度 / 关注博客更新）

---

## 附录 D：变更记录

| 版本 | 日期 | 变更 |
| --- | --- | --- |
| v0.1 | 2026-06-06 | 初稿 |
| v0.2 | 2026-06-06 | API 放 `bloghub/api/` 顶层包；DB 走 Postgres；Token 走 JWT |
| v0.3 | 2026-06-06 | 前端从 Next.js 15 改为 Vite + React（与 facultyhub 部署链一致） |
| v0.4 | 2026-06-06 | 字体 self-host；同域反代；部署到广州后端+腾讯云 CDN+`bloghub.thinkerhui.top`；加入深色模式 / i18n / 推送 / 反馈；"提交博客"重定位为反馈子类；接入蜜蜂图作为品牌 Mark |
| v0.5 | 2026-06-08 | 落定 3 个部署脚本（CDN / API / ETL）；ETL 用 cron + Python；API 用 `/api/v1`；主题默认 auto；用户群=全部 |
