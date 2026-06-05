# TECH_DESIGN.md 审核记录

## 审核信息

| 项 | 内容 |
| --- | --- |
| 审核对象 | `TECH_DESIGN.md` v1.0 → v1.1 |
| 对照文档 | `PRD.md` v1.6.2 → v1.6.3、`RESEARCH.md`、`index.html` 当前定稿原型 |
| 审核日期 | 2026-06-01 |
| 审核来源 | Claude Code → Codex 复核 → **Cursor Agent 复核**（见下文 §Cursor Agent 复核意见） |
| 状态 | Codex 主要建议已吸收进 `TECH_DESIGN.md` v1.1；Cursor Agent P0～P3 已回写 PRD / TECH_DESIGN / AGENTS（2026-06-01） |

---

## 需要修复的问题

### 1. 星级算法函数命名需要说明

`TECH_DESIGN.md` 使用 `getFilledStars(score)`，而 `index.html` 原型和 PRD F2.1 使用 `stars(score)`。

结论：

- React 实现中保留 `getFilledStars()` 更合理，因为它只负责计算星级数量。
- 文档需说明它复用的是原型 `stars()` 的核心算法。

处理状态：

- 已在 `RankCard` 组件说明中补充 `src/lib/stars.ts` 的调用位置。

### 2. `HotItem` 缺少 `image` 字段

`index.html` 原型中 Hero / poster 有视觉背景。若完全没有图片字段，后续视觉增强缺少数据入口。

结论：

- 增加 `image?: string`。
- 该字段可选，不要求 MVP 每条都提供。
- 图片必须走人工审核，不自动抓取平台原视频封面。

处理状态：

- 已补充 `HotItem.image?: string`。
- 已新增 Hero / poster 视觉资产策略。

### 3. 目录结构缺少文件

`TECH_DESIGN.md` 的组件 / Hook 表中出现了：

- `FooterNotice`
- `useHeroRotation`

但目录结构里未列出。

处理状态：

- 已补充 `src/components/FooterNotice.tsx`。
- 已补充 `src/hooks/useHeroRotation.ts`。

### 4. server 目录结构与 PRD 摘要不完全一致

PRD 的结构更扁平，TECH_DESIGN 更细化。

结论：

- PRD 是产品侧建议结构。
- 技术实现以 `TECH_DESIGN.md` 的细化结构为准。
- 不需要为了和 PRD 摘要完全一致而降低工程清晰度。

### 5. 单来源异常策略不应继续二选一

原文把 `GET /api/hot` 的单 source 异常策略留成二选一：

1. 省略异常来源
2. 保留来源并附带 `error/message`

结论：

- 技术设计阶段应明确选型。
- 采用策略 2：保留异常 source，附带 `error: true`、`message`，`items` 置为空数组。

处理状态：

- 已在 `TECH_DESIGN.md` API 设计中固定该策略。

---

## 建议改进

### 6. 数据校验清单不完整

需要补充校验：

- `summary`
- `tags`
- `audiences`
- `itemType`
- `image`

处理状态：

- 已补充到后端数据校验章节。

### 7. 星级算法模块归属需要更明确

处理状态：

- 已说明 `RankCard` 调用 `src/lib/stars.ts`。

### 8. Hero 视口检查需要说明实现方式

建议使用：

- `IntersectionObserver`
- 或 `getBoundingClientRect()` 兜底

处理状态：

- 已补充到 Hero 轮播流程。

### 9. CORS 占位符需要避免误配

原写法 `https://<frontend-domain>` 可能让开发者误填不完整域名。

处理状态：

- 已改为 `<FRONTEND_ORIGIN>`。
- 已给出示例：`https://myapp.vercel.app`。

### 10. `CacheEntry<T>` 位置需明确

处理状态：

- 已在代码块中标注 `// server/utils/cache.ts`。

---

## 细节建议

- 端口 `3001` 在多处出现，可接受，不影响开发。
- Vite proxy 示例应标注 `vite.config.ts`。
- `HotSource.id` 如果写成 `'douyin' | 'bilibili' | 'youtube' | string`，TypeScript 字面量提示会退化；后续实现时建议用 `type SourceId = string`，并在注释里说明 MVP 默认值。

---

## Codex 复核意见

Codex 对 Claude Code 的审核结论进行了二次判断。总体结论是：Claude Code 的反馈有效，主要问题不是推翻技术方案，而是要求把实现阶段会产生歧义的地方提前钉死。

### 采纳的意见

- 采纳单来源异常策略固定化：`GET /api/hot` 保留异常 source，附带 `error: true`、`message`，并将 `items` 置为空数组。
- 采纳补齐目录结构：增加 `FooterNotice.tsx` 与 `useHeroRotation.ts`。
- 采纳补齐数据校验：增加 `summary`、`tags`、`audiences`、`itemType`、`image` 的校验要求。
- 采纳明确 Hero 视口判断方式：推荐 `IntersectionObserver`，必要时用 `getBoundingClientRect()` 兜底。
- 采纳 CORS 占位符修正：使用 `<FRONTEND_ORIGIN>`，并要求填写完整 origin。
- 采纳 `CacheEntry<T>` 文件位置说明：放在 `server/utils/cache.ts`。

### 调整后采纳的意见

- 星级函数名不强制改回 `stars()`。原型里的 `stars()` 同时负责计算和渲染，React 实现中使用 `getFilledStars()` 更清晰；但必须说明它复用的是原型 `stars()` 的核心算法。
- `image` 字段采纳为可选字段，而不是必填字段。MVP 不要求每条数据都有图片，缺失时回退到统一的渐变背景。
- server 目录不强行回到 PRD 的扁平结构。PRD 是产品侧摘要，`TECH_DESIGN.md` 可以采用更细的 `services/`、`utils/`、`types/` 结构。

### 封面图策略判断

Codex 认为“不自动抓取平台原视频封面”不等于“放弃视觉冲击力”。更合理的策略是：

- 默认使用风格化 CSS 渐变背景，保证页面整体统一。
- 通过 `image?: string` 支持人工审核后的自有、授权或确认可使用图片。
- 图片统一叠加深色蒙层、品牌色渐变、降低饱和度或轻微模糊，解决原封面与页面风格不搭的问题。
- 图片加载失败时回退到渐变背景。
- 不由前端或后端自动抓取平台原视频封面，避免授权、跨域、失效和风格不可控问题。

### 最终处理结论

`TECH_DESIGN.md` 已根据上述复核意见完成修改。当前版本保留原技术路线：React + TypeScript + Vite 前端、Node.js + Express 后端、审核后的 `hot.json`、内存缓存、前后端 HTTPS 部署；同时补齐了图片策略、异常策略、目录结构、校验清单和部署配置细节。

---

## 审核结论

Claude Code 的审核有效，主要问题集中在：

- 技术决策没有完全钉死
- 数据字段与视觉原型存在小缺口
- 目录结构与组件说明未完全同步
- 异常策略需要从“可选”变为“确定”

Codex 复核后认为大部分建议应采纳，并已同步修改 `TECH_DESIGN.md`。

---

## Cursor Agent 复核意见

**复核对象：** `TECH_DESIGN.md` v1.0（已含 Claude Code / Codex 吸收修改后的正文）  
**对照文档：** `PRD.md` v1.6.2（已定稿）、`RESEARCH.md`、`index.html` 当前定稿原型  
**复核日期：** 2026-06-01  
**复核角色：** 开发侧 Agent（Cursor），在用户通读 TECH_DESIGN 与 REVIEW 后整理

### 总体判断

- **技术路线正确，与 PRD 一致，可作为开发主文档。**
- Claude Code 与 Codex 的互审有效：重点不是推翻方案，而是把实现阶段会产生歧义的地方提前钉死。
- **当前 blocker 不在架构，而在跨文档一致性与少量迁移说明缺口**；修完后可与 PRD 一样标为「已定稿，用于开发」。

### 对 Claude Code / Codex 结论的复核

| 前序结论 | Cursor Agent 判断 | 采纳方向 |
| --- | --- | --- |
| 单源异常策略固定为「保留 source + `error` + 空 `items`」 | **同意**；比 PRD F8 原「二选一」更可执行 | **维持** TECH_DESIGN §6.1；**回写 PRD F8** 与此一致 |
| `getFilledStars()` 与原型 `stars()` 分离 | **同意**；算法同源、职责分离 | **维持** §5 与 `src/lib/stars.ts` 设计 |
| `HotItem.image?` 可选 + Hero 三层视觉策略 | **同意**产品方向 | **维持** §4.3、§8.6；**补充**与原型 `fakeImages` 渐变的关系（见下文 §11） |
| server 目录细化为 `services/` / `utils/` | **同意**；PRD 为产品摘要，TECH_DESIGN 可更细 | **维持**；不以 PRD §5.3 扁平结构为准 |
| 全部来源无效 → `503` | **同意**；PRD 未细写但合理 | **维持** §6.1 / §9.5；实现时在 `hot-data.ts` 写清边界 |
| REVIEW 文档保留作审计轨迹 | **同意** | **维持** 本文件；TECH_DESIGN 定稿后不必双份并行维护正文 |

### 新发现问题（Cursor Agent 补充）

#### 11. PRD F8 与 TECH_DESIGN §6.1 / §7.5 仍不一致

**现象：**

- `PRD.md` F8 表格仍写：某一 `source` 异常时，全量接口可「**省略该 source 或** 带 `error` 字段（二选一）」。
- `TECH_DESIGN.md` §6.1 已固定策略 2（保留 + `error` + 空 `items`）。
- `TECH_DESIGN.md` §7.5 第 3 步仍写「标记不可用，**或从全量响应中过滤**」，与 §6.1 **自相矛盾**。

**Cursor Agent 判断：** 必须统一口径，否则开发时 PRD 与 TECH_DESIGN 各说各话。

**采纳方向：**

- **以 TECH_DESIGN §6.1 为唯一实现标准。**
- **回写 `PRD.md` F8** 全量接口一行，删除「二选一」。
- **修改 `TECH_DESIGN.md` §7.5**，删除「或从全量响应中过滤」。

**处理状态：** ~~待回写 PRD + TECH_DESIGN~~ **已完成**（PRD v1.6.3 F8；TECH_DESIGN v1.1 §7.5）。

---

#### 12. `image` 字段语义 vs 当前原型实现

**现象：**

- TECH_DESIGN 将 `HotItem.image` 描述为可选**图片 URL**，缺失时回退 CSS 渐变。
- 定稿 `index.html` 中 `image` 实为 **客户端 `fakeImages` 渐变字符串**（写入 `--poster-bg`），并非 JSON 外链。

**Cursor Agent 判断：** 不推翻 §8.6 三层策略；但 React 迁移时必须写清**优先级**，避免实现者认为 JSON 无 URL 就无法做 Hero。

**采纳方向：**

- **MVP 默认视觉：** 与原型一致，继续支持**客户端按 rank / 来源生成渐变**（可抽 `getPosterBackground(item, sourceId)`）。
- **增强层：** JSON `image` URL 存在且加载成功 → 用图 + 蒙层。
- **回退：** 无 URL 或加载失败 → 渐变。
- 建议在 `TECH_DESIGN.md` §8.6 增加上述优先级说明；§4.3 `image` 注释区分「URL（JSON）」与「渐变 token（前端生成）」。

**处理状态：** ~~待补充~~ **已完成**（TECH_DESIGN v1.1 §4.3 / §8.6）。

---

#### 13. `HotSource.id` TypeScript 类型写法

**现象：** `'douyin' | 'bilibili' | 'youtube' | string` 在 TS 中会退化为 `string`，失去字面量提示（Claude Code「细节建议」已提及）。

**Cursor Agent 判断：** 文档级提示足够，不阻塞开发。

**采纳方向：**

- 实现时使用 `type SourceId = 'douyin' | 'bilibili' | 'youtube'` 或 `as const` 常量数组 + 推导。
- 可选在 TECH_DESIGN §4.2 加一行实现备注。

**处理状态：** **已完成**（TECH_DESIGN v1.1 §4.2 实现备注）。

---

#### 14. `getFilledStars` 与 `stars()` 对应关系在正文中不够显眼

**现象：** REVIEW 称已在 RankCard 说明中补充；§8.2 组件表对「算法同原型 `stars()`」仍可更明确。

**Cursor Agent 判断：** 纯文档清晰度问题。

**采纳方向：**

- 在 §8.2 `RankCard` 职责一行写明：`getFilledStars()`，**算法与 PRD F2.1 / 原型 `stars()` 一致**。
- `src/lib/stars.ts` 文件头注释互指 PRD F2.1（与 `index.html` 已有注释对称）。

**处理状态：** ~~建议补充~~ **已完成**（TECH_DESIGN v1.1 §8.2 / §5）。

---

#### 15. 文档状态与分工

**现象：**

- `TECH_DESIGN.md` 状态仍为「待用户审核」；`PRD.md` 已定稿。
- `TECH_DESIGN_REVIEW.md` 与正文存在部分重复（如封面策略）。

**Cursor Agent 判断：** 分工应清晰——**产品边界以 PRD 为准；实现细节以 TECH_DESIGN 为准；冲突时回写 PRD。**

**采纳方向：**

- 用户确认 TECH_DESIGN 后，将 `TECH_DESIGN.md` 状态改为「已定稿，可用于开发」。
- 本 REVIEW 文件保留互审轨迹，不再重复扩写与正文相同的大段策略说明。
- `AGENTS.md` 文档状态表增加 `TECH_DESIGN.md` 一行（定稿后更新）。

**处理状态：** ~~待用户确认~~ **已完成**（TECH_DESIGN v1.1 已定稿；`AGENTS.md` 已更新）。

---

#### 16. 开发顺序与 §14 清单

**Cursor Agent 判断：** TECH_DESIGN §14 与 PRD §10 里程碑一致，可直接作 sprint checklist；无冲突。

**采纳方向：**

- **维持** §14 四段清单。
- 建议实施顺序：最小 Express（`GET /api/hot`）→ 前端 `useHotData` + proxy 联调 → 迁 UI（Hero / Tab / RankList / BoardPicker）→ 补校验 / 单源路由 / 缓存 → 双端部署。
- §12.2「前端 mock 救急」仅用于 UI  blocked 于后端时，**不算 MVP 完成**——与 PRD 交付定义一致，**维持**。

**处理状态：** 已确认，无需改文档。

---

### Cursor Agent 汇总：采纳方向一览

| 优先级 | 事项 | 动作 |
| --- | --- | --- |
| P0 | PRD F8 ↔ TECH_DESIGN 单源异常 | ~~回写 PRD；修 TECH_DESIGN §7.5~~ **已完成** |
| P1 | Hero `image` vs 原型渐变 | ~~补充 §4.3 / §8.6~~ **已完成** |
| P2 | RankCard / `stars.ts` 互指 | ~~补充 §8.2~~ **已完成** |
| P2 | TECH_DESIGN 定稿状态 | **已完成** |
| P3 | `SourceId` 类型备注 | **已完成**（§4.2） |

### Cursor Agent 最终结论

- **`TECH_DESIGN.md` v1.1 已定稿**；PRD v1.6.3 / TECH_DESIGN / REVIEW 三方口径已对齐。
- 实现类 Prompt 固定前缀：**PRD Prompt 总纲 + TECH_DESIGN.md**（PRD 管产品，TECH_DESIGN 管工程）。

---

## 第二轮评审：v1.1 / v1.6.3 残余问题

**评审对象：** `TECH_DESIGN.md` v1.1、`PRD.md` v1.6.3、`AGENTS.md`  
**评审日期：** 2026-06-01  
**评审角色：** Claude Code（第二轮，检查上一轮修复是否到位 + 寻找新问题）

### 对 Cursor Agent 第一轮修复合规性的复核

| 第一轮 P0–P3 | 状态 | 备注 |
|---|---|---|
| P0: PRD F8 ↔ TECH_DESIGN 单源异常 | ✅ 一致 | PRD v1.6.3 F8 已改为保留 + error + 空 items；TECH_DESIGN §7.5 已删「或过滤」 |
| P1: Hero image vs 原型渐变 | ✅ 到位 | §4.3 有 `image?: string` + 区分说明；§8.6 有四层优先级 |
| P2: RankCard / stars.ts 互指 | ✅ 到位 | §8.2 RankCard 职责行写明了算法一致；§5 有注释 |
| P2: TECH_DESIGN 定稿状态 | ✅ 已定稿 | |
| P3: SourceId 类型备注 | ✅ 到位 | §4.2 有实现备注 |

**合规性结论：** 第一轮 P0–P3 全部修复合规。

---

### 新一轮发现

#### 17. TECH_DESIGN 内部 CORS 占位符仍有两套写法

**位置：** [§6.3](#) vs [§11.3](#)

| 位置 | 写法 |
|---|---|
| §6.3 第 350 行 | `Access-Control-Allow-Origin: <frontend-domain>` |
| §11.3 第 665–673 行 | `Access-Control-Allow-Origin: <FRONTEND_ORIGIN>` + 示例 `https://myapp.vercel.app` |

§11.3 已在第一轮中修正，但 §6.3 被遗漏。同一文档同一配置写两遍且格式不一致，开发者看 §6.3 可能只填域名不写协议导致 CORS 失败。

**建议：** §6.3 改为与 §11.3 一致的 `<FRONTEND_ORIGIN>`，或直接删掉 §6.3 的 CORS 文字，加一句「CORS 详见 §11.3」。

**处理状态：** **已完成**。`TECH_DESIGN.md` §6.3 已统一为 `<FRONTEND_ORIGIN>`，并指向 §11.3。

---

#### 18. PRD §5.1 示例 JSON 缺 `image` 字段

**位置：** [PRD §5.1](#) 对比 [TECH_DESIGN §4.3](#)

TECH_DESIGN v1.1 已在 `HotItem` 中增加 `image?: string`。但 PRD §5.1 的数据 schema 示例（第 331–349 行）没有 `image` 字段。

PRD 是数据生成 Prompt 的总纲，§6.2 的 AI 生成 Prompt 模板以及维护者审核时都会以 §5.1 的示例为参考。缺 `image` 意味着生成出来的 `hot.json` 不会带图片 URL。

**建议：** PRD §5.1 示例 JSON 中增加 `"image": "https://..."` 或留空字符串 `""`，标注为可选。

**处理状态：** **已完成**。`PRD.md` §5.1 示例 JSON 已补充 `image` 可选字段，§6.2 Prompt 模板也已补充。

---

#### 19. PRD §5.3 项目结构与 TECH_DESIGN §3 不完整对齐

**位置：** [PRD §5.3](#) 对比 [TECH_DESIGN §3](#)

PRD §5.3 目录结构：

```
server/
├── data/hot.json
├── index.ts
├── routes/hot.ts
└── cache.ts              # 扁平，不是 utils/cache.ts
src/
├── components/           # Hero, SourceTabs, BoardPicker, RankList, RankCard — 无 FooterNotice
├── hooks/                # useHotData, useSelectedSources — 无 useHeroRotation
├── lib/                  # api.ts — 无 stars.ts
```

TECH_DESIGN §3 已经有了 `FooterNotice`、`useHeroRotation`、`stars.ts`、`server/utils/cache.ts`、`server/services/`、`server/types/`。

第一轮 REVIEW 结论是"PRD 为产品侧摘要，技术实现以 TECH_DESIGN 为准"。**这个结论不变**，但在 PRD §5.3 末尾加一行「详细结构以 `TECH_DESIGN.md` §3 为准」能避免前端 dev 第一眼看到 PRD 后少建文件。

**建议：** PRD §5.3 末尾加注释指向 TECH_DESIGN §3。

**处理状态：** **已完成**。`PRD.md` §5.3 已补充说明：详细工程目录以 `TECH_DESIGN.md` §3 为准。

---

#### 20. AGENTS.md PRD 版本号过期

**位置：** [AGENTS.md 第 44 行](#)

文档状态表写的 PRD 版本是 `v1.6.2`，实际已是 `v1.6.3`。

**建议：** 更新为 `v1.6.3`。

**处理状态：** **已完成**。`AGENTS.md` 文档状态表已更新为 `PRD.md` v1.6.3。

---

#### 21. TECH_DESIGN §6.1 缺单源异常的 JSON 响应示例

**位置：** [TECH_DESIGN §6.1](#)

文本已经把策略说清了（保留 + `error: true` + `message` + `items: []`），但代码块只有成功响应示例。建议增加异常响应示例，前后端开发看到就能直接用：

```json
{
  "id": "douyin",
  "name": "抖音",
  "type": "video",
  "description": "...",
  "sourceUrl": "https://www.douyin.com",
  "error": true,
  "message": "该来源数据暂时不可用",
  "items": []
}
```

**建议：** §6.1 成功响应 JSON 示例后补充。

**处理状态：** **已完成**。`TECH_DESIGN.md` §6.1 已补充单来源异常 JSON 示例。

---

#### 22. TECH_DESIGN §10.3 `<backend-domain>` 占位符可更明确

**位置：** [TECH_DESIGN §10.3 第 631 行](#)

`VITE_API_BASE_URL=https://<backend-domain>` — 学 §11.3 `<FRONTEND_ORIGIN>` 的做法，加一个完整示例（如 `https://myapi.railway.app`），避免开发者只填 `myapi.railway.app`。

**建议：** 改为 `<BACKEND_ORIGIN>` + 示例。

**处理状态：** **已完成**。`TECH_DESIGN.md` §10.3 已改为 `<BACKEND_ORIGIN>` 并补充示例 `https://myapi.railway.app`。

---

### 第二轮汇总

| 优先级 | # | 问题 | 动作 |
|---|---|---|---|
| 🔴 P1 | 17 | TECH_DESIGN §6.3 CORS 占位符未与 §11.3 统一 | **已完成** |
| 🔴 P1 | 18 | PRD §5.1 示例 JSON 缺 `image` | **已完成** |
| 🟡 P2 | 19 | PRD §5.3 结构缺文件 | **已完成** |
| 🟡 P2 | 20 | AGENTS.md PRD 版本号过期 | **已完成** |
| 🟢 P3 | 21 | TECH_DESIGN §6.1 缺异常 JSON 示例 | **已完成** |
| 🟢 P3 | 22 | TECH_DESIGN §10.3 占位符可加示例 | **已完成** |

### 第二轮最终结论

TECH_DESIGN v1.1 和 PRD v1.6.3 的核心架构、数据模型、API 契约、异常策略已对齐。第一轮 P0–P3 全部修复合规；第二轮 #17–#22 也已完成回写。当前无架构性 blocker，文档可用于后续开发。
