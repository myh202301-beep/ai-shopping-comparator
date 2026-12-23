# AI Shopping Comparator — Manifest V3 Browser Extension

[中文文档](README.zh-CN.md)

A zero-build **Chrome / Edge Manifest V3** browser extension for extracting product titles, variant prices (including dynamically rendered SPA prices), and currencies from shopping pages, tracking price history locally, and comparing multiple products side by side.

## Key Features

- **Zero-Build Manifest V3 Extension**: Load unpacked directly in Chrome (`chrome://extensions`) or Edge (`edge://extensions`) with no bundler or `npm install`.
- **Dynamic Price Extraction (`extractor.js`)**: Waits up to 3 seconds for dynamically rendered client-side prices on modern e-commerce pages, with manual review & edit before saving.
- **Multi-Product Comparison & Price History (`core.js`, `storage.js`, `popup.js`)**: Compare multiple saved items, track price changes over time, sanitize tracking/credential parameters from URLs, and manage entries cleanly in the popup UI.
- **Automated Unit & Real-Browser E2E Tests**: Includes Node.js unit tests (`tests/core.test.js`) and an isolated Microsoft Edge E2E test harness (`browser-test.mjs`) against `demo-product.html` (see [TEST_REPORT.md](TEST_REPORT.md)).

## Project Structure

```text
ai-shopping-comparator/
├── manifest.json          # Chrome/Edge Manifest V3 definition
├── background.js          # Extension service worker
├── extractor.js           # Active-tab product & dynamic price extractor
├── core.js                # URL sanitization, normalization & comparison logic
├── providers.js           # Optional provider configuration helpers
├── storage.js             # Local extension storage wrapper
├── popup.{html,js,css}    # Extension popup UI
├── demo-product.html      # Local fixture page for testing dynamic price extraction
├── tests/core.test.js     # Unit tests (Node built-in test runner)
├── browser-test.mjs       # Real Edge isolated-profile E2E test script
└── TEST_REPORT.md         # Recorded Phase 2 E2E test results
```

## Quick Start

### Install in Chrome / Edge
1. Open `chrome://extensions` or `edge://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this repository folder.
4. Visit any product page (or open `demo-product.html`), click the extension icon, and click extract to save and compare.

### Run Automated Tests (Node.js 18+)
```bash
npm test
node browser-test.mjs
```

## Known Limitations

- E-commerce DOM structures vary widely across platforms; complex shadow-DOM or anti-scraping storefronts may require manual price confirmation in the popup.
- `activeTab` permission requires the user to explicitly click the extension toolbar icon on each page.

## License

Licensed under the **MIT License** — see [LICENSE](LICENSE).
