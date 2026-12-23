# AGENTS.md · ypeachsoul

## 改版前先读

- 文案常量集中在 `src/product.ts`：`INTRO_HEADLINE`（首页主标题，≤4 字、无空白无标点）、`INTRO_LEDE`（首屏价值句，必须点名「人格观察报告」）。改标题只改常量；e2e 与单测都引用同一常量，不要在两处写死文案。
- 标题/按钮的可访问名改动后，同步改 `tests/e2e/*.spec.ts` 里引用的断言；能引常量就引常量，正则只用于确实稳定的模式。
- CSS 只用 tokens 里定义过的变量：`src/styles/tokens.css` 是唯一定义处；运行时注入的变量（如 `--archetype-accent`）必须在 `src/**/*.ts` 的 `style="..."` 里出现。新增 `var(--x)` 前先定义，`npm run check:css` 会拦。
- 版心宽度用 `--w-intro`（760px）：topbar、hero、series 共用同一条对齐轴，别再各写 900 / 760 / 720 三个数。
- 首屏信息顺序固定为：标题 → 价值句 → 主 CTA → 事实胶囊 → 方法一行（`.research-note`）→ 免责声明。

## 验证

本地必须全绿才能说「完成」：

```bash
npm run check        # vitest 单元 + CSS 变量检查 + tsc/vite build
npx playwright test tests/e2e/smoke.spec.ts tests/e2e/accessibility.spec.ts
```

- 推送到 `main` 会自动触发 `.github/workflows/deploy.yml`：CI 里同样跑 `test` → `check:css` → `build`，任一失败不部署。
- 部署后用无头浏览器确认线上文案/标题（不是只看 Actions 绿）：`h1.innerText`、旧文案是否残留。
- 视觉验收截图放 `D:\Projects\design-inspiration\work\`（before/after），不放进仓库。

## 环境

- Windows；`node -v` 24；Playwright 用 `msedge` 通道；preview 端口 4173；部署到 https://ypeachee.github.io/ypeachsoul/ 。
