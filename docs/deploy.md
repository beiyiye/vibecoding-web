# 部署说明

本文档说明「今日热搜 · AI/科技学习版」MVP 的前后端分离部署流程。示例组合为 Vercel + Railway，也可以替换为其他支持 HTTPS 的静态托管和 Node.js 服务平台。

## 1. 部署前本地检查

在项目根目录运行：

```bash
npm install
npm run check:deploy
```

`npm run check:deploy` 会依次执行：

```text
npm run test
npm run build
npm run build:server
```

通过后再进入平台部署。

## 2. 后端部署到 Railway

1. 登录 Railway，选择从 GitHub 仓库创建项目。
2. Root Directory 保持仓库根目录。
3. 配置构建命令：

```bash
npm --workspace server run build
```

4. 配置启动命令：

```bash
npm --workspace server run start
```

5. 配置环境变量：

```text
PORT=3001
CACHE_TTL_SECONDS=300
CORS_ORIGIN=<FRONTEND_ORIGIN>
BILIBILI_LIVE_SOURCE=0
```

说明：

- `PORT` 可由 Railway 自动注入；如果平台已有 `PORT`，以后端平台为准。
- `CORS_ORIGIN` 需要填前端生产域名，例如 `https://your-app.vercel.app`。
- `BILIBILI_LIVE_SOURCE=0` 表示默认使用人工审核 JSON，符合当前 MVP 边界。

6. 部署完成后访问：

```text
https://<your-railway-domain>/api/health
https://<your-railway-domain>/api/hot
```

确认 `/api/health` 返回 `{ "ok": true }`，`/api/hot` 返回三来源数据。

## 3. 前端部署到 Vercel

1. 登录 Vercel，选择从 GitHub 仓库导入项目。
2. Root Directory 设置为：

```text
client
```

3. Framework Preset 选择：

```text
Vite
```

4. Build Command 使用：

```bash
npm run build
```

5. Output Directory 使用：

```text
dist
```

6. 配置环境变量：

```text
VITE_API_BASE_URL=<BACKEND_ORIGIN>
```

示例：

```text
VITE_API_BASE_URL=https://your-api.up.railway.app
```

7. 部署完成后打开 Vercel 生产 URL，确认页面能加载榜单。

## 4. 前后端回填

部署顺序建议：

1. 先部署后端，拿到 `BACKEND_ORIGIN`。
2. 部署前端，在 Vercel 填 `VITE_API_BASE_URL=<BACKEND_ORIGIN>`。
3. 拿到前端 `FRONTEND_ORIGIN` 后，回到 Railway 填 `CORS_ORIGIN=<FRONTEND_ORIGIN>`。
4. 重新部署后端或触发 Railway 重启。

## 5. 上线验收

上线后检查：

- 前端 HTTPS 页面可访问。
- 后端 HTTPS API 可访问。
- 前端 Network 中 `/api/hot` 请求成功。
- 页面默认显示抖音、B站、YouTube。
- 每个来源 Tab 显示 10 条内容。
- Hero 展示已选来源 Top 3。
- 自定义看板刷新后仍保留选择。
- 页脚包含学习项目、AI 辅助整理、人工审核、非官方声明。
- 浏览器控制台无 CORS 或 5xx 错误。

## 6. 常见问题

### 前端页面显示数据不可用

检查 Vercel 环境变量：

```text
VITE_API_BASE_URL
```

必须是完整后端 origin，不要带 `/api/hot`。

### 浏览器控制台出现 CORS 错误

检查 Railway 环境变量：

```text
CORS_ORIGIN
```

必须是完整前端 origin，不要带路径。

### 后端接口 500

检查后端部署包中是否包含：

```text
server/data/hot.json
```

并确认 `npm --workspace server run build` 已成功执行。
