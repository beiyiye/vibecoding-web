# 部署前检查表

本清单用于「今日热搜 · AI/科技学习版」MVP 上线前复核，范围以 `PRD.md`、`TECH_DESIGN.md` 和当前 React/Express 实现为准。

## 本地验证

- [ ] `npm install` 已完成。
- [ ] `npm run test` 通过。
- [ ] `npm run build` 通过。
- [ ] `npm --workspace server run build` 通过。
- [ ] 后端本地地址 `http://127.0.0.1:3001/api/health` 返回 `{ "ok": true }`。
- [ ] 前端本地地址 `http://127.0.0.1:5173` 可打开。
- [ ] Vite proxy 可访问 `http://127.0.0.1:5173/api/hot`。

## API 与数据

- [ ] `GET /api/hot` 返回 `updatedAt` 和 `sources`。
- [ ] `GET /api/hot/douyin`、`GET /api/hot/bilibili`、`GET /api/hot/youtube` 均返回 10 条内容。
- [ ] `GET /api/hot/unknown-source` 返回 404。
- [ ] `server/data/hot.json` 顶层字段为 `sources`，不使用 `platforms`。
- [ ] 每条内容包含 `rank`、`title`、`url`、`itemType`、`score`、`scoreBreakdown`、`tags`、`audiences`、`summary`。
- [ ] 每条 `scoreBreakdown` 四项之和等于 `score`。
- [ ] 上线前每个来源至少抽查 3 条外链可访问。

## 前端体验

- [ ] 默认可见抖音、B站、YouTube。
- [ ] Hero 展示已选来源 Top 3 poster。
- [ ] Tab 切换后榜单展示对应来源 Top 10。
- [ ] 自定义看板写入 `localStorage`，且至少保留 1 个来源。
- [ ] 星级只显示 1 到 5 星，不展示 `score` 数字。
- [ ] 刷新按钮可重新请求榜单数据。
- [ ] 页脚保留学习项目、AI 辅助整理、人工审核、非官方声明。
- [ ] 桌面和手机宽度下文本不遮挡、不溢出主要按钮。

## 生产配置

- [ ] 前端配置 `VITE_API_BASE_URL=<BACKEND_ORIGIN>`，值为完整 HTTPS origin。
- [ ] 后端配置 `CORS_ORIGIN=<FRONTEND_ORIGIN>`，值为完整 HTTPS origin。
- [ ] 后端可读取部署环境中的 `server/data/hot.json`。
- [ ] 前端 HTTPS URL 可访问。
- [ ] 后端 HTTPS URL 可访问。
- [ ] 前端生产页面能成功加载后端 API。

## 合规边界

- [ ] 不做平台爬虫。
- [ ] 不接平台官方热榜 API。
- [ ] 不自动抓取平台视频封面。
- [ ] 不提交密钥、token、账号、cookie 或其他敏感信息。
- [ ] 页面不声称为抖音、B站或 YouTube 官方热榜。
