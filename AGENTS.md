# 今日热搜 · 开发指令

> 状态：已定稿，可用于开发（2026-06-02 用户确认）

## 1. 项目概述

本项目是「今日热搜 · AI/科技学习版」MVP 1.0：面向 AI 学习者与独立开发者的多来源热点学习看板。

- 前端：React + TypeScript + Vite + CSS
- 后端：Node.js + Express
- 数据：人工审核后的 `server/data/hot.json`
- 首批来源：抖音、B站、YouTube
- 核心页面：顶栏、Hero 轮播、来源 Tab、单来源 Top 10、自定义看板
- MVP 不做：爬虫、平台官方热榜 API、登录、收藏、数据库、个性化推荐

## 2. 权威文档

开发前必须先阅读：

| 文档 | 作用 |
| --- | --- |
| `PRD.md` | 产品范围、MVP 边界、验收标准；当前版本 v1.6.3 |
| `TECH_DESIGN.md` | 技术架构、API、数据模型、项目结构；当前版本 v1.1 |
| `RESEARCH.md` | 需求研究与原型依据；§5 描述当前定稿原型，§6-§11 为早期研究记录 |
| `index.html` | 当前定稿原型；UI、交互、星级算法以该文件为准 |
| `TECH_DESIGN_REVIEW.md` | 技术设计互审记录 |
| `AGENTS_REVIEW.md` | 开发指令与四文档交叉互审记录；定稿前用于确认分歧是否消除 |

如文档之间冲突：

1. 产品范围以 `PRD.md` 为准。
2. 工程实现以 `TECH_DESIGN.md` 为准。
3. UI / 交互以 `index.html` 当前定稿原型为准。
4. 冲突无法判断时，不要猜，标注待确认并交给用户。

## 3. 环境与命令

当前项目尚未初始化 React / Express 工程，根目录暂未生成 `package.json`。在项目初始化前，不得声称以下命令已可用。

建议约定：

- 包管理器：优先使用 `npm`
- Node.js：建议 `>=20`
- 前端本地端口：`5173`
- 后端本地端口：`3001`
- 生产环境变量：`VITE_API_BASE_URL=<BACKEND_ORIGIN>`

项目初始化后，应在 `package.json` 中补齐并验证：

- `npm run dev`：启动前端 Vite
- `npm run dev:server`：启动 Express 后端
- `npm run build`：构建前端
- `npm run test`：如配置测试则启用

开发环境可让 `VITE_API_BASE_URL` 为空并走 Vite proxy；生产环境必须配置完整后端 origin，例如 `https://myapi.railway.app`。

即使短期使用前端 mock 联调 UI，最终也必须回到 Express API；mock 不算 MVP 完成。

## 4. 语言与表达

- 面向用户的说明默认使用中文。
- 代码、命令、路径、文件名、API 名称和错误信息保持原文。
- 不确定内容必须标注为“待确认”“初步判断”或“假设”，不要补全成事实。
- 不要把 PRD、技术设计或开发实现提前写进 `RESEARCH.md`；`RESEARCH.md` 是需求研究记录，不是开发日志。

## 5. 开发规范

- 使用 TypeScript；前后端类型必须与 `TECH_DESIGN.md` 数据模型一致。
- 前端使用函数组件 + Hooks。
- 样式使用 CSS，不强制 UI 库；保持与 `index.html` 的深色科技风一致。
- 组件、Hook、工具函数拆分以 `TECH_DESIGN.md` §3 为准。
- 星级算法必须与 `PRD.md` F2.1、`index.html` `stars()` 一致。
- `localStorage` key 固定为 `ai-hot-board-selected-sources-v2`。
- 前端生产环境只通过 API 取数据，不直接读取静态 JSON。
- API base 读取 `import.meta.env.VITE_API_BASE_URL`；开发环境可为空，生产环境必须配置。

## 6. 代码风格

- 组件名使用 PascalCase，例如 `RankCard`、`BoardPicker`。
- 函数、变量、Hook 使用 camelCase，例如 `getFilledStars`、`useHotData`。
- API 路径固定：
  - `GET /api/hot`
  - `GET /api/hot/:sourceId`
- 不要重新引入已废弃字段：`heat`、`learningValue`、`reason`、`todayFocus`。这些是早期方向遗留，现行 PRD 已移除。
- 不要在列表 UI 展示综合分数字、四维拆解、用户视角筛选。

## 7. 设计要求

- 页面结构对齐 `index.html` 当前定稿原型：Hero + Tab + 单榜 Top 10。
- 榜单每个来源直接展示 10 条，不做默认 5 条 + 展开。
- 星级推荐只显示 1～5 星，不显示 `score` 数字。
- 单来源异常只影响该来源，不拖垮整页。
- 颜色、渐变、动效以 `index.html` 中现有 CSS 和 `:root` 变量为准。
- Hero / poster 图片策略按 `TECH_DESIGN.md` §8.6：
  - 默认使用风格化 CSS 渐变。
  - `image` 可选，必须人工审核。
  - 不自动抓取平台原视频封面。
- 支持响应式布局和 `prefers-reduced-motion: reduce`。
- 页脚必须保留学习项目、AI 辅助整理、人工审核、非官方声明。

## 8. API 与数据要求

- `hot.json` 顶层字段使用 `sources`，不使用 `platforms`。
- 每个来源 `items` 必须为 10 条。
- 每条必须包含：`rank`、`title`、`url`、`itemType`、`score`、`scoreBreakdown`、`tags`、`audiences`、`summary`。
- `image`、`scoreLabel` 为可选字段。
- `scoreBreakdown` 四项之和必须等于 `score`。
- 单来源异常时，`GET /api/hot` 保留该 source，并返回：
  - `error: true`
  - `message`
  - `items: []`
- 全局 JSON 不可读时返回全局错误。

## 9. 安全与合规

- 不做平台爬虫。
- 不接平台官方热榜 API。
- 不自动抓原视频封面。
- 不提交密钥、token、账号、cookie 或其他敏感信息。
- 外链上线前需人工抽查；MVP 不做自动外链检测。

## 10. 测试要求

开发完成后至少验证：

- 默认可见抖音、B站、YouTube。
- 每个来源展示 10 条。
- Tab 切换后榜单正确。
- Hero 展示已选来源 Top 3。
- 自定义看板写入 `localStorage`，且至少保留一个来源。
- 单来源异常时，其他来源仍可用。
- `GET /api/hot`、`GET /api/hot/:sourceId` 返回符合约定。
- CORS、`VITE_API_BASE_URL`、HTTPS 部署配置正确。

## 11. 多 AI 互审规则

当任务涉及需求研究、PRD、产品范围、技术方案、数据来源、合规风险等需要判断和取舍的内容时，使用多 AI 互审流程。

流程原则：

1. 一方先输出分析或草稿。
2. 另一方审核，指出事实与假设边界、过度推断、风险和待验证项。
3. 原输出方根据质疑修订或回应。
4. 必要时继续互审。
5. 互审结束条件不是固定轮次，而是主要分歧已消除，双方对核心结论达成一致。
6. 如果仍存在分歧，必须保留分歧说明并交给用户决策。
7. AI 达成一致后，先交给用户审核；用户确认后，才整理为正式交付文档。

需要继续互审的情况：

- Claude Code、Codex、Cursor Agent 对关键判断不一致。
- 用户指出结论不符合真实想法或项目边界。
- 文档里存在“确定事实”和“待验证假设”混用。
- 涉及真实数据接入、合规、商业化、技术可行性等高风险判断。
- 新增内容明显扩大 MVP 范围。

## 12. 当前文件状态

| 文件 | 状态 |
| --- | --- |
| `RESEARCH.md` | 已修订；§5 记录当前定稿原型，§6-§11 已标注早期研究结论 |
| `PRD.md` | 已定稿；v1.6.3 |
| `TECH_DESIGN.md` | 已定稿；v1.1 |
| `index.html` | 当前定稿原型 |
| `TECH_DESIGN_REVIEW.md` | 技术设计互审记录 |
| `AGENTS_REVIEW.md` | 开发指令互审记录；已完成最终复核 |
