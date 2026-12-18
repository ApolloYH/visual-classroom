# AGENTS.md — 视界课 · VisioLab 项目与协作规范

本文件定义了 **视界课 · VisioLab**（`ApolloYH/visual-classroom`，线上地址 `https://learn.yh521.top`）的完整工程规范、内容标准与协作流程，适用于所有人类贡献者及 AI Coding Agents。

---

## 1. 项目概览与目录结构

**视界课 · VisioLab** 是一个面向 **大语言模型（LLM）**、**计算机视觉（CV）** 与 **计算机基础（408）** 的纯静态交互式可视化学习站点，坚持 **零框架、零构建依赖、按需懒加载、极速首屏** 的架构原则。

```text
├── AGENTS.md                     # 本文件：项目规范与 Issue/PR 协作流程
├── README.md                     # 项目对外展示主页（仅介绍项目，不写部署细则）
├── cloudflare.config.ts          # Cloudflare Workers Static Assets 配置（使用 cf CLI）
├── package.json                  # 校验、本地预览与预演脚本
├── scripts/check.mjs             # CI 完整性校验脚本（JSON / JS / WebP / 去重）
├── .github/workflows/ci-cd.yml   # GitHub Actions：PR/Push 跑 CI，main 通过后自动 CD
└── public/
    ├── index.html                # 轻量语义化入口 HTML（严禁内联大体积数据或 Base64 图）
    ├── styles.css                # 统一钴蓝主题响应式样式
    ├── app.js                    # 核心目录、检索、URL Hash 路由与按需加载逻辑
    ├── labs.js                   # 11 个内置离线交互实验（进入“动手操作”动态加载）
    ├── favicon.svg               # 品牌纯矢量 60° 莫比乌斯折面 V Logo
    ├── _headers                  # Cloudflare 缓存与安全响应头
    ├── data/
    │   ├── catalog.json          # 核心资源目录、主题映射、时间线、实验规格与缩略图元数据
    │   └── models.json           # 3,500+ 模型架构图谱（进入“模型图谱”按需 fetch）
    └── assets/
        ├── dog.webp              # CV 示意原图
        └── plates/*.webp         # 独立 WebP 缩略图（严禁 Base64 内联）
```

---

## 2. Issue 优先与 PR 提交流程（强制规范）

所有代码、数据、视觉与文档改动均遵循 **Issue-First（先建 Issue，再提 PR）** 流程：

### 第一步：先提交 Issue
在编写代码或发起 PR 之前，必须先在 GitHub 仓库创建对应的 **Issue**：
- **功能新增 / 资源扩充**：说明动机、预期效果、涉及模块与验收标准。
- **Bug 修复**：说明复现步骤、当前异常表现、预期行为及影响范围（UI 问题建议附截图）。
- **设计 / 重构调整**：明确改动边界与向后兼容性（如 URL Hash、导出格式等）。

> 仅在极其微小的单字错别字修正时可酌情简化，但仍推荐先留档 Issue 便于追踪。

### 第二步：基于 `main` 创建语义化分支
从最新的 `main` 分支切出独立工作分支，**严禁直接向 `main` 强推（`git push --force`）**：

```text
feat/<issue编号>-<简短英文描述>      # 新功能 / 新交互实验（如 feat/12-add-lora-lab）
fix/<issue编号>-<简短英文描述>       # Bug 修复（如 fix/15-mobile-header-wrap）
data/<issue编号>-<简短英文描述>      # 新增或修正可视化资源 / 图谱数据
design/<issue编号>-<简短英文描述>    # 视觉、样式、Logo 或排版优化
docs/<issue编号>-<简短英文描述>      # README / AGENTS.md 等文档更新
chore/<issue编号>-<简短英文描述>     # 工程脚本、校验或依赖维护
```

### 第三步：Commit Message 规范
采用 **Conventional Commits** 格式，单次提交只做一件事，保持历史清晰：
- `feat: ...` — 新增功能、交互实验或页面能力
- `fix: ...` — 修复 Bug、样式错位或坏链
- `data: ...` — 增删改资源条目、缩略图或模型图谱
- `design: ...` — Logo、配色、图标或视觉升级
- `docs: ...` — 文档更新
- `refactor: ...` — 不改变外部行为的代码重构
- `chore: ...` — 工具链、校验脚本或配置维护

### 第四步：提交 PR 并关联修复的 Issue
发起 Pull Request 时，**PR 正文必须明确使用 GitHub 关键字关联对应的 Issue**，以便合入后自动关闭：

```markdown
## 关联 Issue
Fixes #<issue编号>
<!-- 若同时修复多个 Issue，请逐行列出：Fixes #12、Closes #15 -->

## 改动摘要
- 做了什么改动，解决了什么问题

## 变更类型
- [ ] 新功能 (`feat`)
- [ ] Bug 修复 (`fix`)
- [ ] 资源 / 图谱数据更新 (`data`)
- [ ] 视觉 / 样式优化 (`design`)
- [ ] 文档更新 (`docs`)

## 自测与验证
- [ ] 已运行 `npm run check` 全部通过
- [ ] 已运行 `npm run deploy:dry` 预演通过
- [ ] 已在本地预览验证桌面端与移动端无样式错位、浏览器控制台 0 报错
- [ ] （如有 UI 改动）已附上前后对比截图
```

### 第五步：CI 门禁与自动部署
- 每个 PR 都会自动触发 `.github/workflows/ci-cd.yml` 中的 **`ci`（Validate Site & Dry-Run Deploy）**。
- **CI 必须全绿通过后方可合并**。
- PR 合并进 `main` 分支后，CI 复检通过将自动触发 **`deploy`** 阶段，发布至 **https://learn.yh521.top**。

---

## 3. 全项目开发与内容规范

### 3.1 前端架构与性能红线
- **零框架原则**：保持原生 HTML / CSS / ES2022+ JavaScript，不引入重型前端框架或复杂打包器。
- **体积与懒加载**：
  - `public/index.html` 必须保持 `< 50 KB`，严禁内联 `data:image/` Base64 图片或全量数据块。
  - 首屏仅加载 `index.html`、`styles.css`、`app.js` 与 `data/catalog.json`；`data/models.json` 仅在进入“模型图谱”时按需拉取，`labs.js` 仅在进入“动手操作”时按需加载。
  - 卡片缩略图仅首行前 3 张使用 `loading="eager" fetchpriority="high"`，其余一律 `loading="lazy" decoding="async"`。
- **缓存一致性**：
  - `public/_headers` 中 `/assets/*` 采用 1 年不可变缓存（`max-age=31536000, immutable`）；`/*.css` 与 `/*.js` 保持 `max-age=0, must-revalidate`，避免发版时出现 HTML 与旧 CSS/JS 错配。
  - 替换同名静态图片或图标（如 `favicon.svg`）时，在 `index.html` 中同步更新查询版本号（如 `?v=3`）。
- **URL Hash 路由**：任何新增视图、筛选维度或交互实验都必须同步至 URL Hash，保证刷新保持状态、浏览器前进/后退可用、支持直链分享。

### 3.2 视觉与交互规范
- **统一品牌标识**：全站中文名为 **视界课**，英文副标为 **VisioLab**，Logo 统一使用 `public/favicon.svg` 的 60° 莫比乌斯折面 `V` 纯矢量图形。
- **统一色彩体系**：主强调色统一为钴蓝 `#3459db`（配合青蓝高光 `#38bdf8`）；暖橙/红仅用于语义对照（如 Cache 未命中、缺页、双曲线区分），严禁在交互实验或子页面混入旧版墨绿色主题。
- **响应式与无障碍**：
  - 改动顶栏或布局时，必须在桌面宽屏（`1280px+`）、平板（`855px` / `1030px`）与手机窄屏（`375px` ~ `680px`）下实测，确保不换行错位、不横向溢出。
  - 所有交互按钮需有清晰 `aria-label` / `:focus-visible` 焦点态，确保键盘与屏幕阅读器可用。

### 3.3 数据与资源收录规范
- **资源条目（`public/data/catalog.json`）**：
  - 每条记录必须包含完整字段：`id`、`g`（二级学科）、`t`（精炼中文主题）、`n`（原站/作品名）、`u`（合法 `https://` URL）、`m`（交互形式）、`l`（`中` / `中英` / `英`）、`d`（实操导读建议）、`orig`（来源）。
  - `orig` 仅允许取值：**`课堂` / `核心` / `补充` / `拓展`**，严禁写入内部代号或测试标记。
  - **严格去重**：同一分类下禁止重复收录同一归一化 URL（已在 `scripts/check.mjs` 中登记的多功能合集站除外）。
  - **视觉配图必填**：每条资源必须在 `plates[id]` 提供真实存在的 `public/assets/plates/<id>.webp`（标准 WebP 头、建议单张 `< 50 KB`），或在 `spec[id]` 提供内置矢量示意图定义。
  - 新增或删除资源时，必须同步维护 `topics` 中的 ID 引用，禁止产生孤儿引用或死 ID。
- **模型图谱（`public/data/models.json`）**：每条记录必须包含有效 `https://` 链接与规范模型家族分类。

### 3.4 安全与 Cloudflare 配置规范
- **严禁提交任何敏感信息**：仓库代码、配置文件、测试脚本与 Git 历史中严禁出现 API Token（`cfat_` / `gho_` / `ghp_` 等）、Account ID、私钥、个人邮箱或 `.env` 文件；部署凭据一律存放于 GitHub Actions Secrets。
- **单一 Cloudflare 工具链**：本项目采用官方 `cf` CLI 与 `cloudflare.config.ts`，**不要额外添加 `wrangler.toml` / `wrangler.jsonc`**，避免配置冲突。
- **README 边界**：`README.md` 仅用于项目介绍、功能展示、本地预览与参与贡献，不堆砌个人部署或运维凭据细则。

---

## 4. 提交前必跑检查清单（AI Agent 与开发者通用）

每次提交代码或发起 PR 前，必须在本地依次确认以下四项全部通过：

```bash
# 1. 完整性校验（HTML 体积、Zero Base64、JS 语法、600+ WebP 头、去重、引用一致性）
npm run check

# 2. Cloudflare 配置与静态资源打包预演（无需凭据）
npm run deploy:dry

# 3. 本地静态服务预览，实测页面渲染、懒加载与控制台 0 报错
npm run dev
```

4. 确认 `git status` 与 `git diff` 无误提交 `.env`、`.cloudflare/`、临时截图或无关修改。
