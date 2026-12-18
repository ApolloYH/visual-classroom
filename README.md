# 可视化课堂全景版 (`visual-classroom`)

面向 **大语言模型（LLM）**、**计算机视觉（CV）** 与 **计算机基础（408）** 的交互式教学可视化资源导航站，线上地址：**https://learn.yh521.top**。

## 目录结构

```text
├── cloudflare.config.ts         # Cloudflare Workers Static Assets & 自定义域名配置
├── .github/workflows/ci-cd.yml  # GitHub Actions CI 校验 + 自动部署 CD
├── scripts/check.mjs            # 资源完整性、JS 语法、图片头与去重校验
└── public/
    ├── index.html               # 轻量 HTML 入口（< 5 KB）
    ├── styles.css               # 统一钴蓝主题样式
    ├── app.js                   # 核心目录 / 搜索 / URL Hash 路由 / 懒加载
    ├── labs.js                  # 11 个离线交互实验（进入“动手操作”按需加载）
    ├── _headers                 # Cloudflare 缓存与安全响应头
    ├── favicon.svg              # 站点图标
    ├── data/
    │   ├── catalog.json         # 633 项去重资源、主题与演进时间线
    │   └── models.json          # 3,571 项模型架构图谱（按需加载）
    └── assets/
        ├── dog.webp             # CV 示意原图
        └── plates/              # 624 张独立 WebP 缩略图（按需懒加载）
```

## 本地开发与校验

```bash
npm install
npm run check       # 校验 JSON / JS 语法 / 624 张 WebP 完整性 / 去重
npm run deploy:dry  # 预演 Cloudflare 静态资源打包与配置校验
npm run dev         # 本地预览 (http://localhost:4173)
```

## 自动化 CI / CD 说明

推送到 `main` 分支后，GitHub Actions 会自动执行：
1. **CI (`ci`)**：运行 `npm run check` 与 `npx cf deploy ./public --dry-run`。
2. **CD (`deploy`)**：CI 通过后自动运行 `npx cf deploy ./public --force` 发布到 Cloudflare，并绑定自定义域名 `learn.yh521.top`。

仓库 Secrets 配置（`Settings → Secrets and variables → Actions`）：
- `CLOUDFLARE_ACCOUNT_ID`：Cloudflare 账号 ID
- `CLOUDFLARE_API_TOKEN`：拥有 `Account: Workers Scripts (Edit)` 与 `Zone: DNS / Workers Routes (Edit)` 权限的 Cloudflare API Token
