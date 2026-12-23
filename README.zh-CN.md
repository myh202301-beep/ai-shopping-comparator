# AI Shopping Comparator — 购物比价助手浏览器扩展（Manifest V3）

[English README](README.md)

一款零构建依赖的 **Chrome / Edge Manifest V3** 浏览器扩展，支持从商品页提取标题、规格价格与币种（含 SPA 动态渲染价格等待）、本地记录价格历史并进行多商品横向对比。

## 核心功能

- **零构建直接加载**：在 `chrome://extensions` 或 `edge://extensions` 开启开发者模式后即可“加载已解压的扩展程序”，无需打包或 `npm install`。
- **动态价格提取（`extractor.js`）**：支持最长 3 秒等待异步加载价格，保存前可核对并手动修正标题、规格与币种。
- **多商品对比与历史记录（`core.js`、`storage.js`、`popup.js`）**：支持 URL 凭据/追踪参数清洗、增改删、价格历史记录与多商品比价视图。
- **单元测试与真实浏览器端到端测试**：内置 Node.js 单元测试（`tests/core.test.js`）及基于独立 Edge 配置的 E2E 测试脚本（`browser-test.mjs`，详见 [TEST_REPORT.md](TEST_REPORT.md)）。

## 快速开始

1. 打开 `chrome://extensions` 或 `edge://extensions`，开启**开发者模式**。
2. 点击**加载已解压的扩展程序**，选择本仓库目录。
3. 在商品页（或本地 `demo-product.html`）点击扩展图标提取并保存商品。

### 运行测试（Node.js 18+）
```bash
npm test
node browser-test.mjs
```

## 已知局限

- 电商站点 DOM 结构差异较大，部分强反爬或复杂动态页面仍需在弹窗中手动确认价格。
- 遵循 `activeTab` 最小权限原则，需用户手动点击工具栏图标授权当前标签页。

## 许可证

本项目采用 **MIT License**，详见 [LICENSE](LICENSE)。
