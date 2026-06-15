# 前端开发交接摘要

当前项目根目录：`G:\vibecoding-web`

## 当前状态

- `PRD.md` 已定稿：v1.6.3。
- `TECH_DESIGN.md` 已定稿：v1.1。
- `AGENTS.md` 已定稿，可用于开发。
- `index.html` 是当前定稿 Mock 原型。
- 暂未初始化 React / Express 工程。

## Day 7 开发目标

初始化 monorepo：

- `client/`：React + TypeScript + Vite + CSS。
- `server/`：Node.js + Express。
- `server/data/hot.json`：人工审核后的 Mock 数据。

目标是跑通前端页面与后端 Mock API。本阶段暂不接真实上游。

## 开发前必须阅读

1. `AGENTS.md`
2. `PRD.md`
3. `TECH_DESIGN.md`
4. `RESEARCH.md` §5
5. `index.html`

## 注意事项

- 不新建外层文件夹，当前目录就是项目根目录。
- 不移动、不删除现有文档。
- 按 `TECH_DESIGN.md` 创建 `client/`、`server/`。
- 暂不接真实上游，不做爬虫，不接平台官方热榜 API。
- Mock API 必须跑通。
- 前端最终通过 API 读取数据，不直接读取静态 JSON。
- 保持与 `index.html` 当前定稿原型一致，避免重新发散页面结构。

## 新线程启动提示词

```md
请先阅读当前项目根目录下的 `DEVELOPMENT_HANDOFF.md`、`AGENTS.md`、`PRD.md`、`TECH_DESIGN.md`、`RESEARCH.md` §5 和 `index.html`。

接下来进入 Day 7：初始化 monorepo（client + server），跑通前端页面与后端 Mock API。

要求：
1. 当前目录 `G:\vibecoding-web` 就是项目根目录，不要新建外层文件夹。
2. 保留根目录现有文档，不要移动或删除。
3. 按 `TECH_DESIGN.md` 的结构创建 `client/`、`server/`。
4. 暂不接真实上游，只使用人工审核后的 Mock JSON。
5. 开发完成后启动本地服务，并告诉我访问地址。
```
