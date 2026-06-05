# 今日热搜 · 技术设计

## 文档信息

| 项 | 内容 |
| --- | --- |
| 文档版本 | v1.1 |
| 编写日期 | 2026-06-01 |
| 依据文档 | `PRD.md` v1.6.3、`RESEARCH.md`、`index.html` 当前定稿原型 |
| 状态 | **已定稿**（2026-06-01 用户确认；Claude Code / Codex / Cursor Agent 互审一致，可用于开发） |

本文档说明「今日热搜 · AI/科技学习版」MVP 1.0 的技术实现方案。目标是把 PRD 中确认的产品边界落到可开发、可联调、可部署的技术方案中。

---

## 1. 技术栈

- 前端：React + TypeScript + Vite + CSS
- 后端：Node.js + Express
- 数据：审核后的 `hot.json`，由后端读取并通过 HTTP API 返回
- 缓存：Express 进程内内存缓存，TTL 300～600 秒
- 存储：MVP 不使用数据库；自定义看板使用浏览器 `localStorage`
- 部署：前端 Vercel（或等价静态托管）/ 后端 Railway（或 Render、同机 Node）
- 仓库：GitHub；可采用单仓 monorepo，前后端分目录维护

明确不做：

- 不做平台爬虫
- 不接平台官方热榜 API
- 不做登录、收藏、推荐算法
- 不做数据库、Redis、多实例缓存
- 不在前端生产环境直接读取静态 JSON 文件

---

## 2. 总体架构

MVP 采用前后端分离架构：

```text
用户浏览器
  ↓
React 前端（Vite 构建）
  ↓ fetch /api/hot
Express API
  ↓ 读取缓存
内存缓存 Map（TTL 300～600 秒）
  ↓ 缓存未命中
server/data/hot.json
```

架构原则：

- 前端只关心 API 返回的数据，不直接访问 `server/data/hot.json`。
- 后端只读取人工审核后的 JSON，不负责抓取平台数据。
- 缓存用于减少重复读盘，不用于解决实时数据问题。
- 数据异常隔离发生在 API 和前端展示层：单个 `source` 异常不拖垮其他来源。
- UI / 交互以仓库根目录 `index.html` 当前定稿原型为准。

---

## 3. 项目结构

建议目录结构：

```text
/
├── server/
│   ├── data/
│   │   └── hot.json              # 审核后的榜单数据
│   ├── index.ts                  # Express 入口
│   ├── routes/
│   │   └── hot.ts                # /api/hot 路由
│   ├── services/
│   │   └── hot-data.ts           # 读取、解析、校验 hot.json
│   ├── utils/
│   │   └── cache.ts              # 内存 TTL 缓存
│   └── types/
│       └── hot.ts                # 后端数据类型
├── src/
│   ├── components/
│   │   ├── AppShell.tsx
│   │   ├── Hero.tsx
│   │   ├── SourceTabs.tsx
│   │   ├── BoardPicker.tsx
│   │   ├── RankList.tsx
│   │   ├── RankCard.tsx
│   │   └── FooterNotice.tsx
│   ├── hooks/
│   │   ├── useHotData.ts
│   │   ├── useSelectedSources.ts
│   │   └── useHeroRotation.ts
│   ├── lib/
│   │   ├── api.ts
│   │   └── stars.ts
│   ├── types/
│   │   └── hot.ts
│   ├── styles/
│   │   └── app.css
│   └── App.tsx
├── index.html                    # 当前定稿原型，迁移参考
├── PRD.md
├── RESEARCH.md
└── TECH_DESIGN.md
```

说明：

- `index.html` 是原型参考，不作为最终 React 入口结构。
- `src/lib/stars.ts` 需要和 PRD F2.1 / 原型 `stars()` 保持一致。
- `server/services/hot-data.ts` 负责数据读取与校验，避免路由里堆业务逻辑。

---

## 4. 数据模型

### 4.1 HotPayload

```typescript
export interface HotPayload {
  updatedAt: string;
  sources: HotSource[];
}
```

- `updatedAt`：ISO 8601 字符串，用于页面顶部「更新于」。
- `sources`：所有可用来源列表，MVP 默认包含抖音、B站、YouTube。

### 4.2 HotSource

```typescript
export interface HotSource {
  id: 'douyin' | 'bilibili' | 'youtube' | string;
  name: string;
  type: SourceType;
  description: string;
  sourceUrl: string;
  items: HotItem[];
  error?: boolean;
  message?: string;
}
```

```typescript
export type SourceType =
  | 'video'
  | 'article'
  | 'repo'
  | 'paper'
  | 'podcast'
  | 'social'
  | 'search_trend';
```

MVP 首批来源：

- `douyin`
- `bilibili`
- `youtube`

实现备注：`id` 类型建议用 `type SourceId = 'douyin' | 'bilibili' | 'youtube'`，避免 `'…' | string` 退化为 `string`。

### 4.3 HotItem

```typescript
export interface HotItem {
  rank: number;
  title: string;
  url: string;
  image?: string;
  itemType: SourceType;
  score: number;
  scoreLabel?: string;
  scoreBreakdown: ScoreBreakdown;
  tags: string[];
  audiences: Audience[];
  summary: string;
}
```

约束：

- 每个 `source.items` 必须为 10 条。
- `rank` 为 1～10。
- `url` 上线前必须为真实可访问外链；开发阶段可暂填 `#待补充`。
- `image` 可选：**JSON 中的图片 URL**（须人工审核、可外链）；用于 Hero / poster 增强层。与原型 `index.html` 里脚本内 `fakeImages` **CSS 渐变字符串**不是同一概念——见 §8.6 优先级。
- `scoreLabel` 可选，MVP UI 不展示。
- 列表不展示 `score` 数字、`scoreBreakdown`、`audiences`、独立「为什么值得关注」段落。

### 4.4 ScoreBreakdown

```typescript
export interface ScoreBreakdown {
  impact: number;
  discussion: number;
  timeliness: number;
  sourceAuthority: number;
}
```

约束：

```text
score = impact + discussion + timeliness + sourceAuthority
```

权重上限：

- `impact`：30
- `discussion`：30
- `timeliness`：20
- `sourceAuthority`：20

### 4.5 Audience

```typescript
export type Audience = 'AI 学习者' | '独立开发者';
```

说明：

- `audiences` 是数据标签，MVP 不提供用户视角筛选 UI。
- 后续如果验证有必要，再做用户视角筛选。

### 4.6 localStorage 数据

自定义看板保存已选来源：

```typescript
const STORAGE_KEY = 'ai-hot-board-selected-sources-v2';

type SelectedSourceIds = string[];
```

规则：

- 默认值：`['douyin', 'bilibili', 'youtube']`
- 至少保留 1 个来源
- 存储异常或数据非法时恢复默认值
- 未选来源不出现在 Hero、Tab、榜单中

---

## 5. 星级推荐算法

星级算法必须与 PRD F2.1 和 `index.html` 当前原型一致。

```typescript
/** 算法与 PRD F2.1、index.html stars() 一致；文件头注释互指 PRD */
export function getFilledStars(score: number): number {
  return Math.max(1, Math.min(5, Math.round(score / 20)));
}
```

显示规则：

| score | `Math.round(score / 20)` | 显示星级 |
| --- | --- | --- |
| 0～29 | 0 或 1 | 1 |
| 30～49 | 2 | 2 |
| 50～69 | 3 | 3 |
| 70～89 | 4 | 4 |
| 90～100 | 5 | 5 |

注意：

- UI 只显示星级，不显示 `score` 数字。
- `aria-label` 使用 `推荐 N 星`。
- 这个分数是维护者辅助判断，不应在 UI 中表现为客观统一排名。

---

## 6. API 设计

### 6.1 GET /api/hot

返回所有可用来源。

成功响应示例：

```json
{
  "updatedAt": "2026-05-29T08:00:00+08:00",
  "sources": [
    {
      "id": "douyin",
      "name": "抖音",
      "type": "video",
      "description": "string",
      "sourceUrl": "https://www.douyin.com",
      "items": []
    }
  ]
}
```

失败响应示例（全局 JSON 不可读）：

```json
{
  "error": true,
  "code": "HOT_DATA_UNAVAILABLE",
  "message": "榜单数据暂时不可用，请稍后重试"
}
```

错误响应：

| 情况 | 状态码 | 说明 |
| --- | --- | --- |
| `hot.json` 不存在 | 500 | 全局数据不可用 |
| `hot.json` 非法 JSON | 500 | 全局数据不可用 |
| 全部来源无效 | 503 | 无可展示来源 |

单个来源异常时，`GET /api/hot` 采用固定策略：**保留该 source，并附带 `error: true`、`message`，同时将 `items` 置为空数组**。

单来源异常示例：

```json
{
  "id": "douyin",
  "name": "抖音",
  "type": "video",
  "description": "string",
  "sourceUrl": "https://www.douyin.com",
  "error": true,
  "message": "该来源数据暂时不可用",
  "items": []
}
```

选择该策略的原因：

- 前端可以显示「该来源暂不可用」，而不是让来源突然消失。
- API 结构更稳定，方便调试。
- 用户能区分「我没选这个来源」和「这个来源暂时异常」。

### 6.2 GET /api/hot/:sourceId

返回单个来源。

成功响应：

```json
{
  "id": "youtube",
  "name": "YouTube",
  "type": "video",
  "description": "string",
  "sourceUrl": "https://www.youtube.com",
  "items": []
}
```

错误响应：

| 情况 | 状态码 | 说明 |
| --- | --- | --- |
| `sourceId` 不存在 | 404 | 无该来源 |
| 来源存在但数据无效 | 503 | 该来源不可用 |
| 全局 JSON 不可读 | 500 | 服务端数据错误 |

### 6.3 API 响应头

建议：

```text
Content-Type: application/json; charset=utf-8
Cache-Control: public, max-age=300
```

生产环境需要配置 CORS：

```text
Access-Control-Allow-Origin: <FRONTEND_ORIGIN>
```

`<FRONTEND_ORIGIN>` 必须填写完整 origin，例如 `https://myapp.vercel.app`。CORS 详细配置见 §11.3。

---

## 7. 核心流程

### 7.1 首页加载流程

1. 用户打开首页。
2. React 初始化应用。
3. 前端读取 `localStorage`，得到已选来源。
4. 前端请求 `GET /api/hot`。
5. 后端检查内存缓存。
6. 缓存命中：直接返回缓存数据。
7. 缓存未命中：读取 `server/data/hot.json`。
8. 后端解析并校验数据，写入缓存。
9. 前端渲染顶栏、Hero、来源 Tab、当前来源 Top 10。

### 7.2 Tab 切换流程

1. 用户点击来源 Tab。
2. 前端更新 `activeSourceId`。
3. 从已加载的 `HotPayload.sources` 中找到对应来源。
4. 渲染该来源 Top 10。
5. 不重新请求 API，除非页面刷新或数据加载失败。

### 7.3 Hero 轮播流程

1. 从已选来源中取每个来源 Top 3。
2. 合并为最多 9 个 Hero poster。
3. 每约 5 秒自动切换 `heroIndex`。
4. 用户点击 poster 时更新 `heroIndex`。
5. 自定义看板变更后重新计算 Hero poster。
6. 如果当前 Hero 已不在视口内，轮播不得触发整页滚动到底部。

推荐实现：

- 使用 `IntersectionObserver` 维护 `isHeroInView` 状态。
- poster 点击时只在 `isHeroInView === true` 时执行 Hero 内部对齐。
- 如需兜底，可用 `heroRef.current.getBoundingClientRect()` 判断 Hero 是否仍与视口相交。
- 禁止在自动轮播定时器里调用页面级 `scrollIntoView()`。

### 7.4 自定义看板流程

1. 用户打开「自定义看板」弹层。
2. 勾选或取消来源。
3. 如果取消到 0 个来源，提示至少保留 1 个或恢复默认值。
4. 保存来源 ID 到 `localStorage`。
5. Tab、Hero、榜单同步过滤。

### 7.5 source 异常隔离流程

1. `hot.json` 可读且整体合法。
2. 某个 `source` 缺少必要字段或 `items` 无效。
3. 后端**保留**该 source，设置 `error: true`、`message`，`items` 置为 `[]`（与 §6.1 一致；**不**从全量响应中省略该 source）。
4. 前端对该来源 Tab 显示空态或错误态。
5. 其他来源继续正常展示。

---

## 8. 前端设计

### 8.1 页面结构

前端页面对齐 `index.html` 当前定稿原型：

- 顶栏：品牌、更新时间、自定义看板入口
- Hero：全屏视觉区、标题、摘要、poster 条
- 榜单工具栏：当前来源标题、meta、来源 Tab
- 榜单列表：当前来源 Top 10
- 页脚：学习项目、AI 辅助整理、人工审核、非官方声明

### 8.2 组件拆分

| 组件 | 职责 |
| --- | --- |
| `AppShell` | 页面整体布局 |
| `Hero` | Hero 背景、标题、摘要、poster 轮播 |
| `SourceTabs` | 来源 Tab 切换 |
| `BoardPicker` | 自定义看板弹层与来源勾选 |
| `RankList` | 当前来源 Top 10 列表 |
| `RankCard` | 单条榜单项；调用 `src/lib/stars.ts` 的 `getFilledStars()`（算法与 PRD F2.1 / 原型 `stars()` 一致） |
| `FooterNotice` | 学习项目与非官方声明 |

### 8.3 Hook 拆分

| Hook | 职责 |
| --- | --- |
| `useHotData` | 请求 `/api/hot`，管理 loading / error / data |
| `useSelectedSources` | 管理 `localStorage` 中的来源选择 |
| `useHeroRotation` | 管理 Hero 自动轮播和点击切换 |

### 8.4 前端状态

```typescript
interface AppState {
  data: HotPayload | null;
  loading: boolean;
  error: string | null;
  selectedSourceIds: string[];
  activeSourceId: string;
  heroIndex: number;
}
```

状态规则：

- `activeSourceId` 必须属于 `selectedSourceIds`。
- 如果当前来源被取消选择，切换到剩余来源的第一个。
- 如果 API 加载失败，显示全局错误。
- 如果某来源无有效 `items`，显示来源空态。

### 8.5 样式与动效

- 迁移 `index.html` 的视觉风格和交互节奏。
- 使用 CSS 实现，不强制引入 UI 库。
- 支持响应式断点。
- 支持 `prefers-reduced-motion: reduce`，关闭非必要动画。
- 不追加发布会级动画，不改变 PRD 已确认的信息架构。

### 8.6 Hero / poster 视觉资产策略

MVP 不自动抓取平台原视频封面，但不等于放弃视觉冲击力。

**渲染优先级（与定稿 `index.html` 对齐）：**

1. **默认层（MVP 必做）：客户端风格化渐变**
   - 与原型 `fakeImages` 同类：按来源、排名或标签生成稳定 CSS 渐变（如 `getPosterBackground(item, sourceId)`），写入 `--poster-bg` 或等价样式。
   - 不依赖 JSON 每条都有图；保证 Hero 开箱即有视觉。

2. **增强层：JSON `HotItem.image` URL**
   - 须为人工审核后的自有、授权或确认可使用的图片 URL。
   - 仅用于 Hero / poster 背景，非榜单列表必填。
   - URL 存在且加载成功时覆盖默认渐变。

3. **回退：** 无 URL、加载失败或跨域错误 → 使用默认渐变。

4. **风格统一层：前端遮罩**
   - 对图片 URL 叠加深色蒙层、品牌色渐变、轻微模糊或降低饱和度。
   - 文本区域必须有足够对比度；`object-fit: cover`，避免拉伸。

不推荐自动抓取原视频封面，原因：

- 平台封面可能涉及授权与合规风险。
- 封面风格不可控，容易破坏页面整体视觉。
- 外部图片稳定性不可控，可能失效、跨域或加载慢。

如果后续确认某个平台封面可合法使用，也应进入人工审核流程，而不是由前端或后端自动抓取。

---

## 9. 后端设计

### 9.1 Express 入口

后端职责：

- 启动 Express 服务
- 注册 `/api/hot` 路由
- 配置 CORS
- 返回 JSON
- 暴露健康检查接口（可选）

示例端口：

```text
3001
```

### 9.2 数据读取

读取路径：

```text
server/data/hot.json
```

读取流程：

1. 检查缓存。
2. 缓存命中则返回。
3. 缓存未命中则读取文件。
4. `JSON.parse`。
5. 校验 `updatedAt`、`sources`、每个 `source.items`。
6. 写入缓存。
7. 返回给路由。

### 9.3 数据校验

MVP 可先使用手写校验函数，不强制引入 schema 库。

必须校验：

- `updatedAt` 为字符串
- `sources` 为数组
- `source.id`、`source.name`、`source.items` 存在
- `items` 长度为 10
- `item.rank`、`item.title`、`item.url`、`item.itemType`、`item.score`、`item.scoreBreakdown` 存在
- `item.summary` 为字符串
- `item.tags` 为字符串数组，长度 1～3
- `item.audiences` 为数组，值只能为 `AI 学习者` 或 `独立开发者`
- `item.itemType` 必须属于 `SourceType`
- `item.image` 如果存在，必须为字符串
- `scoreBreakdown` 四项之和等于 `score`

后续如果校验逻辑变复杂，可引入 Zod。

### 9.4 缓存设计

```typescript
// server/utils/cache.ts
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}
```

缓存规则：

- TTL：300～600 秒
- 缓存键：`hot:all`
- 单源查询可复用全量缓存，再按 `sourceId` 查找
- 更新 `hot.json` 后，缓存最长 TTL 时间内自动刷新
- MVP 不做手动刷新接口

### 9.5 错误处理

| 错误 | 后端处理 |
| --- | --- |
| 文件不存在 | 返回 500 |
| JSON 非法 | 返回 500 |
| 全部来源无效 | 返回 503 |
| 单个来源无效 | 全量接口隔离，单源接口返回 503 |
| sourceId 不存在 | 返回 404 |

---

## 10. 开发环境代理

### 10.1 本地端口

建议：

```text
前端：http://localhost:5173
后端：http://localhost:3001
```

### 10.2 Vite proxy

开发环境将 `/api` 转发到 Express：

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
});
```

### 10.3 前端 API Base

```typescript
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
```

开发环境：

```text
VITE_API_BASE_URL 可为空，走 Vite proxy
```

生产环境：

```text
VITE_API_BASE_URL=<BACKEND_ORIGIN>
```

`<BACKEND_ORIGIN>` 必须是完整后端 origin，例如：

```text
https://myapi.railway.app
```

---

## 11. 部署设计

### 11.1 前端部署

示例：Vercel。

要求：

- 构建命令：`npm run build`
- 输出目录：`dist`
- 配置 `VITE_API_BASE_URL`
- HTTPS 可访问

### 11.2 后端部署

示例：Railway / Render / 同机 Node。

要求：

- 启动 Express
- 能读取 `server/data/hot.json`
- 配置生产 CORS
- HTTPS 可访问
- API 可被前端域名访问

### 11.3 CORS

生产环境只允许前端域名：

```text
Access-Control-Allow-Origin: <FRONTEND_ORIGIN>
```

`<FRONTEND_ORIGIN>` 必须是完整 origin，例如：

```text
https://myapp.vercel.app
```

开发环境允许：

```text
http://localhost:5173
```

### 11.4 上线验收

部署完成后必须验证：

- 前端公网 URL 可访问
- 后端 `/api/hot` 可访问
- 前端能成功加载 API 数据
- 自定义看板刷新后仍保留
- Hero、Tab、Top 10 榜单正常
- CORS 无报错
- 页脚声明存在

---

## 12. 数据方案备注

### 12.1 主路线

```text
维护者收集线索
  → AI 生成 hot.json 初稿
  → 人工审核标题、外链、标签、分数、摘要
  → Git 提交
  → 后端读取 JSON
  → 前端通过 API 展示
```

主路线优势：

- 实现成本低
- 合规风险低
- 适合学习项目
- 数据质量可人工把关

### 12.2 救急方案

如果后端部署临时受阻，可短期使用前端 mock 数据完成 UI 联调。  
但这不算 MVP 完成，最终仍必须回到 Express API。

### 12.3 不推荐方案

- HTML 爬虫：合规与稳定性风险高
- 平台 OAuth：复杂度过高，不符合 MVP
- 官方热榜 API：当前未作为已确认可用数据源
- 前端直接抓第三方页面：跨域、合规、稳定性都不适合
- 自动抓取平台原视频封面：授权、风格一致性和稳定性都不可控；如需使用图片，走 `image` 字段和人工审核

### 12.4 后续演进

后续可以评估：

- 飞书多维表格 / CMS 同步 JSON
- 新增资讯、论文、开源项目、播客、社交讨论来源
- 数据库存储
- Redis 缓存
- 管理后台
- 合规评估后的第三方数据接入

---

## 13. MVP 不做项与扩展边界

开发时不得提前实现：

- 登录、注册、收藏、浏览历史
- 个性化推荐算法
- 平台爬虫、定时抓取、平台官方 API
- 用户视角筛选 UI
- 列表内展开四维评分
- 综合分数字主展示
- 默认 5 条 + 展开至 10 条
- 搜索、分类 Tab
- 数据库、Redis、多实例部署

保留但不展示：

- `scoreBreakdown`
- `audiences`
- `scoreLabel`

---

## 14. 开发与验证清单

### 14.1 本地开发

- [ ] 前端 Vite 项目可启动
- [ ] 后端 Express 可启动
- [ ] `/api/hot` 返回数据
- [ ] `/api/hot/:sourceId` 返回单源数据
- [ ] Vite proxy 可用
- [ ] 前端从 API 渲染页面

### 14.2 数据验证

- [ ] `sources` 顶层字段存在
- [ ] 三个默认来源存在
- [ ] 每个来源 10 条
- [ ] 每条有 `rank`、`title`、`url`、`itemType`、`score`、`scoreBreakdown`、`tags`、`audiences`、`summary`
- [ ] `scoreBreakdown` 四项之和等于 `score`
- [ ] 上线前外链真实可访问

### 14.3 前端验收

- [ ] Hero 展示已选来源 Top 3
- [ ] Tab 切换展示对应 Top 10
- [ ] 星级算法与 F2.1 一致
- [ ] 自定义看板写入 `localStorage`
- [ ] 至少保留一个来源
- [ ] 单 source 异常不影响其他来源
- [ ] `prefers-reduced-motion` 生效

### 14.4 部署验收

- [ ] 前端 HTTPS 可访问
- [ ] 后端 HTTPS 可访问
- [ ] `VITE_API_BASE_URL` 配置正确
- [ ] CORS 配置正确
- [ ] 页脚包含学习项目、AI 辅助整理、人工审核、非官方声明

---

## 修订记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| v1.0 | 2026-06-01 | 初稿；Claude Code 审核 + Codex 复核吸收 |
| **v1.1** | **2026-06-01** | **P0：§7.5 与 §6.1 单源异常一致；P1：§4.3 / §8.6 Hero 渐变 vs JSON URL 优先级；§8.2 / §5 stars 互指；§4.2 SourceId 备注；用户确认定稿** |
