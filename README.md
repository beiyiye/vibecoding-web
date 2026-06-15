# 今日热搜 · AI/科技学习版

面向 AI 学习者与独立开发者的多来源热点学习看板。当前 MVP 使用人工审核后的 `server/data/hot.json`，由 Express 提供 API，React 前端只通过 API 渲染页面。

## 技术栈

- 前端：React + TypeScript + Vite + CSS
- 后端：Node.js + Express
- 数据：`server/data/hot.json`
- 当前来源：抖音、B站、YouTube

## 本地启动

在项目根目录安装依赖：

```bash
npm install
```

启动后端：

```bash
npm run dev:server
```

后端默认地址：

```text
http://127.0.0.1:3001
```

再打开一个终端，启动前端：

```bash
npm run dev
```

前端默认地址：

```text
http://127.0.0.1:5173
```

## API

健康检查：

```text
GET /api/health
```

返回全部来源：

```text
GET /api/hot
```

返回单个来源：

```text
GET /api/hot/douyin
GET /api/hot/bilibili
GET /api/hot/youtube
```

无效来源返回 404：

```text
GET /api/hot/unknown-source
```

## 数据约定

`server/data/hot.json` 顶层字段为 `sources`。每个来源包含 10 条 `items`，每条内容包含：

- `rank`
- `title`
- `url`
- `itemType`
- `score`
- `scoreBreakdown`
- `tags`
- `audiences`
- `summary`

前端不直接读取静态 JSON；页面数据来自 Express API。后端通过 `server/services/reviewed-hot-source.ts` 读取人工审核后的热榜 JSON，`server/services/hot-data.ts` 负责缓存、结构校验和单来源异常隔离。

MVP 不做平台爬虫，不接平台官方热榜 API，不自动抓取平台视频封面。

## 前端请求配置

开发环境中，前端请求：

```text
/api/hot
```

Vite 通过 `client/vite.config.ts` 将 `/api` 代理到：

```text
http://127.0.0.1:3001
```

生产环境需要配置完整后端 origin：

```text
VITE_API_BASE_URL=<BACKEND_ORIGIN>
```

示例：

```text
VITE_API_BASE_URL=https://api.example.com
```

## CORS

后端默认允许本地前端来源：

```text
http://localhost:5173
http://127.0.0.1:5173
```

生产环境通过环境变量配置允许的前端域名：

```text
CORS_ORIGIN=https://your-frontend.example.com
```

多个来源用英文逗号分隔。

## 缓存

后端会对热榜 JSON 做内存缓存，默认 TTL 为 300 秒。可通过环境变量调整：

```text
CACHE_TTL_SECONDS=600
```

开发环境支持强制跳过缓存：

```text
GET /api/hot?refresh=1
GET /api/hot/douyin?refresh=1
```

## 验证命令

```bash
npm run test
npm run build
npm --workspace server run build
npm run check:deploy
```

## 部署

当前 MVP 采用前后端分离部署：

- 前端：Vercel 或其他静态托管，构建目录为 `client/dist`
- 后端：Railway / Render / 同机 Node.js，运行 Express API

部署前先运行：

```bash
npm run check:deploy
```

环境变量样例：

- 前端：`client/.env.production.example`
- 后端：`server/.env.example`

详细步骤见 [docs/deploy.md](docs/deploy.md)，上线前复核见 [docs/deployment-checklist.md](docs/deployment-checklist.md)。

## 常见问题

检查 3001 端口：

```powershell
Get-NetTCPConnection -LocalPort 3001 -State Listen
```

检查 5173 端口：

```powershell
Get-NetTCPConnection -LocalPort 5173 -State Listen
```

确认后端已启动：

```text
http://127.0.0.1:3001/api/health
```

确认 Vite 代理生效：

```text
http://127.0.0.1:5173/api/hot
```

如果生产环境请求失败，检查 `VITE_API_BASE_URL` 和后端 `CORS_ORIGIN` 是否配置为完整 origin。
