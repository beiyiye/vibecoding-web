# 今日热搜 · AI/科技学习版 PRD

## 文档信息

| 项 | 内容 |
| --- | --- |
| 文档版本 | v1.6.3 |
| 编写日期 | 2026-05-29 |
| 需求依据 | `RESEARCH.md`（用户已审核，2026-05-29） |
| 原型参考 | 仓库根目录 **`index.html`**（**当前定稿原型**；UI / 交互 / 星级算法以该文件为准；动效见 `RESEARCH.md` §5.3） |
| 状态 | **已定稿**（用户确认 2026-05-30；可用于开发，作为实现类 Prompt 总纲） |

### 交付定义（MVP 1.0）

本项目 **只有一个交付标准**：可公网访问的完整产品——React 前端对齐定稿原型、Express 提供榜单 API、审核后的 `hot.json`、前后端 HTTPS 部署（示例 Vercel + Railway）。**§7 验收清单全部勾选后，视为 MVP 完成。**

§10 里程碑仅描述 **建议开发顺序**（先本地联调、再部署上线），**不**表示分档交付或降低最终要求；未部署上线、未通过 §7，不算开发完成。

**产品定位一句话：** 以抖音、B站、YouTube 为首批内容源，构建可扩展到资讯、论文、开源项目、播客与社交讨论的 AI/科技热点学习看板，帮助用户判断「今天哪些信息值得关注」。

### Prompt 总纲（后续开发 / AI 协作入口）

> 复制本节作为所有实现类 Prompt 的固定前缀。

**做什么：** 深色主题的多来源 AI/科技热点学习看板。顶栏 + 全屏 Hero 轮播 + 来源 Tab + 单来源 Top 10 列表 + 自定义看板（`localStorage`）。

**MVP 边界：** 3 个视频来源（抖音 / B站 / YouTube）；**Node.js + Express API** 提供榜单数据；内容仍为 AI 辅助生成 + 人工审核的 JSON（**不做爬虫**）；无登录、无用户视角筛选 UI；列表星级按 **F2.1**（与 `index.html` `stars()` 一致）；`scoreBreakdown` 仅在 JSON 中维护，列表不展开；Hero 承担摘要展示。

**不做：** 平台爬虫、平台官方热榜 API、综合分数字主展示、默认 5 条再展开、用户视角筛选、今日推荐先看、登录收藏。

**后端（必做）：** `GET /api/hot`、`GET /api/hot/:sourceId`；读 `hot.json` + 缓存 + 数据级异常隔离（F8）。**上线（必做）：** 前后端 HTTPS 部署。不做爬虫。

**验收：** 唯一标准见 §7（功能 + 部署 + 内容）；对齐 `index.html` 与 `RESEARCH.md` §5。

---

## 1. 产品概述

「今日热搜 · AI/科技学习版」是一个面向学习与实践的 **多来源 AI/科技热点看板**。

- MVP 首批覆盖 **3 个视频内容源**：抖音、B站、YouTube。
- 页面主结构：**顶栏 → Hero 全屏轮播 → 来源 Tab → 单来源 Top 10 列表**（见仓库 `index.html` 定稿原型）。
- 每条热点列表展示：排名、标题、**星级推荐**、信息类型、方向标签；**不**在列表内展开四维评分。
- 综合分 `score`（0–100）与四维 `scoreBreakdown` 在数据中维护；列表 UI 以 **星级推荐** 展示（规则见 F2.1），不展示分数数字。
- Hero 区展示各来源 Top 3 的标题与摘要，约 5 秒自动轮播；承担「为什么值得关注」的轻量说明。
- 人群 `audiences` 仅作数据标签，**MVP 无视角筛选 UI**。
- 第一版 **内容** 采用 AI 辅助生成初稿 + 维护者人工审核修正，由 Express 读 JSON 对外提供 API；**不接平台爬虫或官方热榜 API**。
- 本站为 **学习项目**，页脚说明数据来源与非商业用途；不声称实时抓取各平台官方热榜。

与其他形态的差异：

| 维度 | 泛娱乐热榜聚合 | 纯资讯热榜 | 本产品 MVP |
| --- | --- | --- | --- |
| 内容范围 | 全站热搜 | 科技 / 商业资讯 | AI/科技学习相关热点 |
| 首批来源 | 娱乐和社交平台 | 科技媒体 | 抖音、B站、YouTube |
| 长期来源 | 不限定 | 资讯媒体为主 | 视频、资讯、论文、开源、播客、社交讨论 |
| 排序依据 | 平台热度 | 商业热度 / 编辑判断 | 来源内排名 + 综合分（UI 为星级推荐） |
| 用户价值 | 看什么火 | 看什么有商业热度 | 判断哪些信息值得关注和进一步学习 |

### 1.1 已确认产品决策

| 决策项 | 当前结论 |
| --- | --- |
| MVP 首批来源 | 抖音、B站、YouTube |
| 信息架构 | 以定稿 `index.html` 为准：Hero + Tab + 单榜，非三列并排 |
| 榜单展示 | 每个来源 **直接展示 Top 10**，无「默认 5 条 + 展开」 |
| 评分 UI | 星级推荐（1–5 星），非综合分数字主展示 |
| 四维评分 | 数据层保留；MVP **不在列表展开** |
| 用户视角 | 数据层保留 `audiences`；MVP **无筛选 UI** |
| 长期产品方向 | 多来源 AI/科技热点学习看板，不锁死视频平台 |
| 数据模型 | `sources`，支持 `video` / `article` / `repo` / `paper` / `podcast` / `social` / `search_trend` |
| 数据形态 | AI 辅助生成半真实数据，人工审核后以 JSON 维护；由 Express 读取并对外提供 API |
| 链接策略 | 标题点击跳转真实外链 |
| **后端范围** | Node.js + Express；`GET /api/hot`、`GET /api/hot/:sourceId`；读 `hot.json`；内存缓存 TTL 5–10 分钟；**数据级**异常隔离（见 F8）。**不做**爬虫与平台官方 API |
| **部署** | 前后端均公网 HTTPS（示例 Vercel + Railway），为 MVP 完成条件之一 |
| **scoreLabel** | JSON **可选** 字段；MVP UI **不展示** |
| 更新频率 | 每日至少 1 次维护者审核更新，不承诺实时刷新 |
| 信息源定制 | 自定义看板：`localStorage`（`ai-hot-board-selected-sources-v2`），不做登录 |
| 不做项 | 不做 `heat`、不做 `learningValue`、不做 `reason`、不做 `todayFocus` |

---

## 2. 目标用户

MVP 面向以下两类核心用户（后续通过试用验证是否调整）：

| 用户类型 | 核心诉求 |
| --- | --- |
| AI 学习者 | 快速了解新概念、新工具、值得跟进的内容 |
| 独立开发者 | 发现可验证的小产品方向、MVP 灵感、产品趋势与体验设计参考 |

**典型场景（待验证假设）：** 用户打开看板，默认看到 Hero 轮播与三个来源 Tab；通过「自定义看板」勾选想看的来源；切换 Tab 查看该来源 Top 10；根据星级与标签判断是否点击外链继续学习。

---

## 3. 核心功能

### 3.1 MVP（必须做）

#### F1. 多来源热点看板

- 首页通过 **来源 Tab** 切换单个来源榜单；MVP 默认来源：抖音、B站、YouTube。
- 每个来源包含：来源名称、来源类型、榜单列表；顶栏展示全局「更新于」文案。
- 单个 `source` 数据异常时，**不影响其他来源** 正常展示（见 F8，数据级隔离）。
- 数据模型必须为后续资讯、论文、开源项目、播客、社交讨论等来源扩展预留字段。

#### F2. Top 10 榜单展示

- 每个来源维护 **10 条** AI/科技相关条目，**一次性全部展示**（无展开至 10 条交互）。
- 每条列表展示字段：
  - 排名（01–10，Top 3 高亮）
  - 标题（可点击外链）
  - **星级推荐**（规则见 F2.1）
  - 信息类型 `itemType`（如：视频）
  - 方向标签 `tags`
- **不在列表内**展示：综合分数字、`scoreLabel`、四维拆解、适用人群、独立「为什么值得关注」段落（摘要由 Hero 承担）。

#### F2.1 星级映射（与 `index.html` `stars()` 一致）

- 输入：`score`，整数 **0–100**，且等于 `scoreBreakdown` 四项之和。
- 输出：5 颗星位，其中 `filled` 颗为实心；`aria-label="推荐 ${filled} 星"`；**不展示** `score` 数字。
- **权威实现**（定稿原型，React 迁移时原样复用；`round` 为 JavaScript `Math.round`）：

```javascript
function stars(score) {
  const filled = Math.max(1, Math.min(5, Math.round(score / 20)));
  // 渲染 5 个 ★，index < filled 为实心
}
```

- 对照表（与上式一致，边界按 `Math.round` 取整）：

| score | `Math.round(score/20)` | 显示星级 |
| --- | --- | --- |
| 0–29 | 0 或 1 | **1**（0 经 `Math.max(1, …)` 抬到 1） |
| 30–49 | 2 | 2 |
| 50–69 | 3 | 3 |
| 70–89 | 4 | 4 |
| 90–100 | 5 | 5 |

- 示例：`score=86` → `round(4.3)=4` → 4 星；`score=71` → 4 星；`score=90` → 5 星。
- 维护者审核时：`score` 应与四维之和一致；合意条目避免长期 `score=0`（UI 仍会显示 1 星）。

#### F3. 综合分与四维评分（数据层）

- MVP UI 不展开评分详情；页脚说明四维口径。
- 综合分 `score` 由四个维度组成：

| 维度 | 字段 | 权重 | 说明 |
| --- | --- | --- | --- |
| 影响力 | `impact` | 30 | 是否可能影响行业、产品、技术路线或用户认知 |
| 讨论热度 | `discussion` | 30 | 是否有较高讨论、传播、引用或二次创作 |
| 时效性 | `timeliness` | 20 | 是否近期发生，是否仍值得关注 |
| 信源权威 | `sourceAuthority` | 20 | 来源是否可靠，是否来自官方、头部媒体、真实项目或高可信作者 |

- `score = impact + discussion + timeliness + sourceAuthority`。
- JSON 必须包含 `scoreBreakdown`；React 实现阶段可预留 `ScoreBreakdown` 组件，**MVP 不挂载到列表**。

#### F4. 信息类型与内容标签

- 每条内容必须有 `itemType`。
- MVP 首批内容以 `video` 为主。
- 每条内容可有 1–3 个 `tags`。

#### F5. Hero 全屏轮播

- 展示各 **已选来源** Top 3 条目（最多 9 张 poster），约 5 秒自动轮播；支持点击切换。
- 轮播、背景切换、摘要更新等行为与动效细节以 `RESEARCH.md` §5.3、`index.html` 为准。
- 点击 poster：若 Hero 仍在视口内才滚动对齐；**禁止**因轮播逻辑把整页滚到底部。
- 自定义看板变更后，Hero 条目与 Tab 同步更新。

#### F6. 自定义看板（来源选择）

- 顶栏「自定义看板」弹层勾选来源；至少保留 1 个来源。
- 默认选中：抖音、B站、YouTube。
- 选择结果保存到 `localStorage`（键名：`ai-hot-board-selected-sources-v2`）。
- 未选中的来源不在 Tab 与 Hero 中出现。
- 不做登录，不做推荐算法。

#### F7. 数据与 API 层

**数据维护（内容源）**

- 榜单内容存放在 `server/data/hot.json`（或等价路径），由 AI 辅助生成、维护者审核后 Git 提交更新。
- 顶层字段使用 `sources`，不使用 `platforms`。
- 每条 `url` 为真实外链（开发阶段可为 `#`，上线前须补齐）。
- 页面「更新于 X」取 API 返回的 `updatedAt`。

**API 服务（Express，MVP 必做）**

- 前端 **仅通过 HTTP API** 获取榜单，生产环境不直接 `fetch` 静态 JSON 文件。
- 必做接口：

```
GET /api/hot
→ 200 { "updatedAt": "...", "sources": [ ... ] }

GET /api/hot/:sourceId
→ 200 { "id": "douyin", "name": "...", "items": [ ... ] }
→ 404 该 sourceId 不存在；或 503 该 source 数据不可用（见 F8）
```

- 内存缓存 TTL **5–10 分钟**；缓存命中时不重复读盘。
- 数据来源为 **单一** `hot.json`（非按平台独立抓取）；「隔离」指 **某个 source 对象异常时不拖垮整站**（见 F8）。
- **明确不做：** 平台爬虫、定时抓取、平台官方热榜 API；后端职责是 **读审核后的 JSON + 缓存 + 异常隔离**。

#### F8. 异常与空状态（数据级隔离）

数据来自一份 `hot.json` 内的多个 `source`，隔离指 **展示与接口层**，不是「某平台 API 宕机」：

| 情况 | `GET /api/hot` | `GET /api/hot/:sourceId` | 前端 |
| --- | --- | --- | --- |
| 文件不存在 / 整文件 JSON 非法 | 5xx | 5xx | 全局错误页 |
| 文件可读，某一 `source` 缺失或 `items` 无效 | 200，**保留**该 source，`error: true`、`message`，`items: []`（与 `TECH_DESIGN.md` §6.1 一致） | 404 或 503 | 该来源 Tab 空态提示；其他 Tab 正常 |
| 文件可读，全部 source 正常 | 200 全量 | 200 单源 | 正常展示 |

- 用户取消全部来源：恢复默认或提示至少选择 1 个来源。
- 外链失效：MVP 不做自动检测；维护者审核时人工抽查。

#### F9. 部署与访问（MVP 完成必要条件）

- 代码托管于 GitHub。
- **前后端分离部署**（示例组合，不强制统一；**必须上线**，非仅本地演示）：
  - 前端：Vercel（或 GitHub Pages）静态构建 + HTTPS
  - 后端：Railway（或 Render / 同机 Node）运行 Express + HTTPS
- 开发环境可通过 Vite proxy 将 `/api` 转发到本地 Express。
- 生产环境前端通过 `VITE_API_BASE_URL` 指向后端域名；需配置 CORS。
- 无需登录即可访问全部 MVP 功能。

#### F10. 动效与无障碍

- **事实来源：** `RESEARCH.md` §5.3、定稿 `index.html`；PRD 不枚举具体 CSS 技法，避免与原型漂移。
- **原则：** 克制微动效（首屏入场、Hero 轮播与背景切换、scroll reveal、卡片与 Tab 的 hover 反馈等）；**不**做发布会级动画。
- **无障碍：** 支持 `prefers-reduced-motion: reduce`，关闭动画并保留可读静态样式。

### 3.2 明确不在 MVP 范围

1. 登录、注册、收藏、浏览历史
2. AI 自动总结、自动打分服务
3. 个性化推荐算法
4. 平台官方热榜 API / 爬虫 / 定时抓取（**内容仍人工维护 JSON，后端只读文件**）
5. **用户视角筛选 UI**（全部 / AI 学习者 / 独立开发者）
6. 列表内展开四维评分 / 综合分数字主展示
7. 默认 5 条 + 展开至 10 条
8. 站内搜索、分类 Tab（科技 / 娱乐等）
9. 展示原视频封面、大段摘要或未授权素材
10. 自动轮换用户视角
11. 今日推荐先看 / `todayFocus`
12. 单一 `learningValue` 字段
13. `reason` / 「为什么值得关注」独立列表字段
14. `heat` 热度字段

### 3.3 后续可以做

按优先级建议：

1. 列表内展开四维评分 / 用户视角筛选（试用验证后再做）
2. 增加资讯、论文、开源、播客、社交讨论等数据源
3. 内容方向 Tab（工具 / 教程 / 产品 / 创业）
4. 今日推荐先看 / `todayFocus`
5. 简易 CMS 或飞书多维表格 → JSON 同步
6. 定时抓取或第三方数据接入（合规单独评估；接入后仍走 Express API，契约不变）
7. 数据库持久化、Redis 缓存、多实例部署

---

## 4. 界面设计要求

**UI / 交互以仓库 `index.html`（当前定稿原型）为准；** 以下为 PRD 摘要。布局与动效细节见 `RESEARCH.md` §5；星级见 F2.1 / `stars()`。

### 4.1 布局与结构

| 区域 | 说明 |
| --- | --- |
| 顶栏 | 毛玻璃胶囊：品牌、更新时间（绿点）、「自定义看板」 |
| Hero | 全屏：双图层背景、大标题 + 摘要、poster 条（各来源 Top 3，最多 9 张） |
| 榜单工具栏 | 当前来源标题 + meta；来源 Tab |
| 榜单列表 | 当前来源 Top 10；排名、标题、星级、标签 |
| 页脚 | 学习项目声明、Mock/审核说明、四维口径、非官方热榜声明 |

### 4.2 视觉风格

- 深色主题；主色蓝 + 点缀青/绿/琥珀；圆角卡片；中文系统字体栈。
- 排名 1–3 强调色；星级 + pill 标签。
- Mock / 示例状态在页脚说明，避免误导为官方实时热榜。

### 4.3 响应式

| 断点 | 布局 |
| --- | --- |
| ≥ 980px | 居中宽屏，Hero + 单列榜单 |
| &lt; 980px | Hero 与榜单纵向堆叠 |
| &lt; 620px | Tab 横向滚动；卡片栅格收紧 |

### 4.4 交互

- Tab 切换 → 当前来源 Top 10；Tab 悬停高亮，无上浮位移。
- 自定义看板 → 影响 Tab、Hero、榜单三者一致。
- Hero 自动轮播 + 点击 poster；遵守 F5 滚动约束。
- 榜单与 Tab 的 hover / 动效：见 `RESEARCH.md` §5.3，与 `index.html` 一致。
- 标题外链 `target="_blank"` + `rel="noopener noreferrer"`。

---

## 5. 技术栈

与项目模板对齐，MVP 采用前后端分离：

| 层级 | 选型 | 说明 |
| --- | --- | --- |
| 前端 | React + TypeScript + Vite + CSS | 对齐定稿 `index.html` 迁移为组件化实现 |
| 后端 | Node.js + Express | 读 `hot.json`、REST API、内存缓存、数据级异常隔离 |
| 数据 | JSON 文件（Git 维护） | AI 辅助生成 + 人工审核；**不是**爬虫实时数据 |
| 部署 | 示例 **Vercel + Railway**，不强制统一 | 前端静态构建；后端独立 Node 服务；均需 HTTPS |
| 仓库 | GitHub | 单仓 monorepo 或前后端分目录均可 |

### 5.1 数据文件结构（约定）

文件路径建议：`server/data/hot.json`（由 Express 读取；前端不直接访问该文件）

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
      "items": [
        {
          "rank": 1,
          "title": "string",
          "url": "https://...",
          "image": "https://...（可选，人工审核后的 Hero/poster 图片）",
          "itemType": "video",
          "score": 86,
          "scoreLabel": "核心热点",
          "scoreBreakdown": {
            "impact": 26,
            "discussion": 24,
            "timeliness": 18,
            "sourceAuthority": 18
          },
          "tags": ["AI 工具"],
          "audiences": ["AI 学习者"],
          "summary": "Hero 与后续展开用摘要"
        }
      ]
    }
  ]
}
```

- `sources[].id`：`douyin` | `bilibili` | `youtube`
- `scoreBreakdown` 四项之和 **必须等于** `score`
- 每 source `items` 长度 **必须为 10**
- `image`：**可选**字符串；用于人工审核后的 Hero / poster 图片；缺失时前端使用默认渐变背景
- `scoreLabel`：**可选**字符串；MVP 列表与 Hero **不展示**；生成 Prompt 不强制
- 定稿 HTML Mock 脚本使用 `breakdown` / `authority` 短字段名；**正式 JSON 以本 schema 为准**

### 5.2 前后端协作约定

**API 契约**

| 方法 | 路径 | 响应 |
| --- | --- | --- |
| GET | `/api/hot` | `{ updatedAt, sources[] }`，与 `hot.json` 同结构 |
| GET | `/api/hot/:sourceId` | 单个 source 对象；`404` 无此 id；`503` 该 source 数据不可用（见 F8） |

**前端加载**

```typescript
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export async function loadHotData(): Promise<HotPayload> {
  const res = await fetch(`${API_BASE}/api/hot`);
  if (!res.ok) throw new Error('load failed');
  return res.json();
}
```

**开发环境**

- Vite `server.proxy`：`/api` → `http://localhost:3001`（Express 本地端口示例）
- 本地可同时跑 `npm run dev`（前端）与 `npm run dev:server`（后端）

**缓存**

- Express 内存缓存 TTL **5–10 分钟**
- 响应头可附带 `Cache-Control: public, max-age=300`（可选）

### 5.3 项目结构（建议）

```
/
├── server/
│   ├── data/hot.json       # 审核后的榜单数据
│   ├── index.ts            # Express 入口
│   ├── routes/hot.ts       # /api/hot 路由
│   └── cache.ts            # 内存 TTL 缓存
├── src/
│   ├── components/         # Hero, SourceTabs, BoardPicker, RankList, RankCard
│   ├── hooks/              # useHotData, useSelectedSources
│   ├── lib/                # api.ts
│   ├── types/              # hot.ts
│   └── App.tsx
├── index.html              # 定稿原型，迁移参考
├── PRD.md
└── RESEARCH.md
```

> 本结构为 PRD 摘要；详细工程目录、组件、Hook 与工具函数拆分以 `TECH_DESIGN.md` §3 为准。

---

## 6. AI 辅助生成规范

### 6.1 数据生成流程

1. 维护者收集当天 AI/科技热点线索。
2. LLM 生成 `hot.json` 初稿。
3. 人工审核标题、外链、综合分、四维、标签、摘要。
4. 更新 `updatedAt`，提交 Git，触发前后端部署（后端读新 JSON，缓存 TTL 内自动刷新）。

### 6.2 生成 Prompt 模板

```text
请根据我提供的 AI/科技热点线索，生成 AI/科技热点学习看板的 JSON 初稿。

要求：
- 来源：抖音、B站、YouTube，各 10 条。
- 顶层字段 sources，不用 platforms。
- 每条：rank、title、url、itemType、score、scoreBreakdown、tags、audiences、summary（image、scoreLabel 可选，可不生成）。
- 不要 heat、learningValue、reason、todayFocus。
- scoreBreakdown 四项之和等于 score。
- audiences 仅 "AI 学习者" 或 "独立开发者"。
- url 无真实链接时填 "#待补充"。
- 输出合法 JSON。
```

### 6.3 人工审核标准

- 每来源 10 条；内容属 AI/科技/开发工具/产品实践。
- `url` 真实可访问或标记待补充。
- `score` 与 `scoreBreakdown` 一致；四维不全满分。
- `summary` 客观，供 Hero 展示，不夸大。

### 6.4 维护节奏

- 每日至少 1 次更新；AI 约 5 分钟 + 人工 10–15 分钟。

---

## 7. 验收标准

### 7.1 功能验收

- [ ] 默认可看到抖音、B站、YouTube（可通过自定义看板增减）
- [ ] 每个来源 **直接展示 10 条**（非 5+展开）
- [ ] 每条含：排名、标题、外链、**星级推荐**（符合 F2.1）、信息类型、标签
- [ ] Hero 轮播：已选来源 Top 3 poster、自动轮播、点击切换
- [ ] 自定义看板持久化 `localStorage`，至少 1 个来源
- [ ] **无**用户视角筛选 UI
- [ ] **无**列表内四维评分展开
- [ ] 某一 `source` 数据异常时，其他来源 Tab 仍可用（F8 数据级隔离）
- [ ] `GET /api/hot` 返回结构与 `hot.json` 一致
- [ ] `GET /api/hot/:sourceId` 可按源返回；单源失败返回 404/503
- [ ] Express 内存缓存 TTL 5–10 分钟可验证
- [ ] 页脚含学习项目与非官方声明
- [ ] 前端、后端均公网 HTTPS 可访问

### 7.2 非功能验收

- [ ] 桌面 / 移动端布局正常
- [ ] 前端榜单数据 **仅经 API** 获取（生产环境）
- [ ] 开发环境 Vite proxy 或 `VITE_API_BASE_URL` 配置正确
- [ ] `prefers-reduced-motion` 生效
- [ ] 无登录流程

### 7.3 内容验收

- [ ] `hot.json` 中 `url` 均为真实可访问链接（抽查每来源 ≥ 3 条）
- [ ] 每条 `scoreBreakdown` 非空且四项总和等于 `score`
- [ ] 每条 `itemType`、`tags`、`audiences` 符合枚举和规范
- [ ] 更新时间与文案一致（每日更新逻辑）

### 7.4 上线前检查清单

- [ ] 页脚包含学习项目、AI 辅助整理、人工审核、非官方声明
- [ ] 桌面端、平板端、手机端布局均检查通过
- [ ] 外链使用 `target="_blank"` + `rel="noopener noreferrer"`
- [ ] `updatedAt` 与页面「更新于」文案一致
- [ ] 每个来源至少抽查 3 条真实外链可访问
- [ ] 后端 CORS 允许前端生产域名
- [ ] 页脚说明数据经 API 提供、内容为审核后 JSON，非实时官方热榜

---

## 8. 产品验证计划

| 验证问题 | 方式 | 失败信号 |
| --- | --- | --- |
| 星级推荐是否比 raw 分数更易理解 | 试用问卷 | 用户仍困惑 |
| Hero 摘要是否帮助点击决策 | 观察 Hero 交互与点击率 | 用户跳过 Hero |
| 来源 Tab + 自定义看板是否好用 | 观察 Tab / 勾选行为 | 用户只用单一来源 |
| 四维展开是否有必要 | 访谈 | 多人要求看拆解 → 做 §3.3 第 1 项 |
| 是否优于直接刷原平台 | 对比问卷 | 多数反馈不如原平台 |

---

## 9. 风险与合规

| 风险 | MVP 应对 |
| --- | --- |
| 平台 API / 爬虫合规 | 后端只读审核 JSON；不接爬虫；仅标题 + 外链 |
| 排名被误解为跨源热度 | 不做跨源总榜 |
| 评分主观 | AI + 人工 + 四维数据层 |
| 用户误以为官方热榜 | 页脚与文案明确 |
| 前后端分离部署复杂度 | 开发用 Vite proxy；生产用环境变量 + CORS 清单（§7.4） |

---

## 10. 开发顺序与里程碑

> **说明：** 下表是 **建议实施顺序**，帮助排期；**不是**两个交付档位。M1–M4 全部完成且 §7 通过，才算 MVP 1.0 开发完成。

| 顺序 | 里程碑 | 交付物 | 完成标志 |
| --- | --- | --- | --- |
| 1 | M1 前端 | Vite + React，UI/交互对齐 `index.html`；`localStorage` 自定义看板；星级按 F2.1 | 本地可浏览（可用 mock 或 proxy API） |
| 2 | M2 后端 | Express：`/api/hot`、`/api/hot/:sourceId`；读 `server/data/hot.json`；内存缓存；F8 异常处理 | 本地前后端联调通过 |
| 3 | M3 数据 | 三来源 ×10 条审核数据；真实外链；`updatedAt` 正确 | `hot.json` 满足 §7.3 |
| 4 | M4 上线 | 前端 Vercel（或等价）+ 后端 Railway（或等价）；HTTPS；CORS；`VITE_API_BASE_URL` | 公网 URL 可访问，§7.1–7.4 通过 |
| 5 | M5 验证 | 试用与 §8 反馈收集 | 记录验证结论（不阻塞上线，但建议做） |

**§3.3 后续版本（非 MVP 1.0）：** 展开四维评分 UI、新数据源、CMS、爬虫接入等。

---

## 附录 A：与需求研究、原型的对应

| PRD v1.6.3 | 依据 |
| --- | --- |
| 唯一交付标准 + §7 验收 | 文首「交付定义」 |
| Hero + Tab + 单榜 Top 10 | `RESEARCH.md` §5、`index.html` |
| 星级 F2.1 | 定稿原型 `stars()` |
| 动效 | `RESEARCH.md` §5.3，PRD 不抄 CSS |
| 无视角筛选 UI | `RESEARCH.md` §5.4–5.5 |
| Express + 上线部署 | §1.1、F7、F9、§5、M4 |
| 数据级异常隔离 | F8 |
| scoreLabel 可选 | §5.1、§1.1 |

---

## 修订记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| v1.0 | 2026-05-29 | 初稿 |
| v1.1 | 2026-05-29 | 自动轮换不进 MVP、异常口径、上线检查 |
| v1.2 | 2026-05-29 | 去掉 todayFocus/heat；AI 辅助数据流程 |
| v1.3 | 2026-05-29 | sources 模型、综合分与四维、来源选择 |
| **v1.4** | **2026-05-29** | 对齐定稿 `index.html`：Hero、Top 10 直出、星级 UI、无视角筛选；Prompt 总纲 |
| v1.5 | 2026-05-29 | 后端纳入 MVP：Express API、缓存、前后端分离部署；明确读 JSON、不做爬虫 |
| v1.6 | 2026-05-29 | 单一交付标准；§10 开发顺序；F8/F10；scoreLabel 可选；Express + 上线 |
| **v1.6.1** | **2026-05-29** | **F2.1 对照表与 `index.html` `stars()` 对齐（Math.round 边界）；原型引用表述统一；`stars()` 注释互指 PRD** |
| v1.6.2 | 2026-05-30 | 用户审核通过；状态改为「已定稿，可用于开发」 |
| **v1.6.3** | **2026-06-01** | **F8 单源异常与 TECH_DESIGN §6.1 对齐：保留 source + error + 空 items** |
