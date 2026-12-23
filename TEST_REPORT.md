# 实测结果

## 第二阶段：真实 Edge 已通过（2026-11-13）

根因：旧测试在 Service Worker Runtime 执行上下文未初始化时调用 chrome.runtime.getManifest，误判扩展未加载；不是 manifest 或扩展路径错误。显式启用 CDP Runtime 并等待上下文后可识别本扩展，真实浏览器已通过。

实测命令：node browser-test.mjs。Edge 独立项目内 profile，真实加载 MV3 扩展、真实 demo DOM 提取、延迟 1.5 秒渲染商品后的等待提取、真实弹窗表单新增/编辑/删除、chrome.storage 持久快照和价格历史、两个商品排序比较均通过。最新机器结果见 browser-test-result.json。Node 核心测试继续 7/7 通过。

弹窗增加最多 6 秒动态信息等待、读取中状态和按钮防重复。未识别价格不会伪造，仍可手动填写。

验收边界：提取函数在真实页面通过 CDP 执行，尚未自动化点击浏览器工具栏以授予 activeTab；真实网站反爬/会员价/规格价兼容性未验证。人工最简步骤：扩展管理页加载本目录 → 打开 demo-product.html 的本地 HTTP 地址 → 点击扩展图标和读取按钮 → 保存。当前测试不再是模拟 DOM 的冒充浏览器结果。

执行 `node --test tests/*.test.js`：7 项通过、0 失败。

验证价格区间/无效值拒绝、危险 URL 拒绝、新增/编辑/删除、同链接价格历史、跨货币分组排序、100 条历史限额、JSON-LD 提取、缺价不伪造、数据源未接入状态、chrome.storage 适配器往返。

demo-product.html 已提供可运行本地商品页面，测试数据明确标注。额外尝试运行 browser-test.mjs，使用独立项目内 profile 启动 Edge headless，通过 CDP 检查扩展加载；当前 Edge 未能识别已加载的本扩展，测试未通过，原因记录于 browser-test-result.json。没有把这次浏览器测试标为成功。未在用户常用浏览器中安装扩展或访问真实登录商品页；MV3 安装与平台兼容性仍需人工加载后验证，不能将 Node 模拟宿主测试当成真实浏览器验收。

本次仅新增 E:\codex\AI-Shopping-Assistant 内文件。没有管理员权限、系统配置修改、付费接口或删除用户数据。回滚为确认后移除新目录；浏览器加载后可在扩展管理页移除扩展及其本地记录。
