# 深度台股 AI 智能交易平台

一個優雅且完美風格的台股交易平台，整合即時行情、AI 決策機器人、機器學習策略、ArXiv 論文探索、自動化通知與收盤自我檢討功能。

## 🎯 核心功能

### 1. **即時行情儀表板**
- 台股實時報價與技術指標
- K 線圖表與價格趨勢分析
- 股票搜尋與篩選功能
- 自動刷新與實時更新

### 2. **AI 決策機器人**
- 當沖交易推薦（日內交易策略）
- 長期持有分析（基本面評估）
- 做多／做空建議與信心度評分
- 追加／賣出意見生成

### 3. **機器學習策略模組**
- 技術指標計算（SMA、RSI、MACD、Bollinger Bands）
- 量價變化分析
- 自動交易信號生成
- 投資組合分析與優化

### 4. **ArXiv 論文探索**
- 量化金融與 AI 交易論文搜尋
- AI 自動摘要生成
- 論文相關度排序
- 策略應用建議

### 5. **交易紀錄與績效統計**
- 完整的交易紀錄管理
- 損益計算與績效分析
- 成績試算表與導出功能
- 交易歷史追蹤

### 6. **收盤自我檢討系統**
- 每日績效 AI 報告生成
- 交易決策分析與改善建議
- 檢討歷史記錄與追蹤
- 策略優化建議

### 7. **自動化通知與同步**
- LINE 即時交易信號通知
- Google Sheets 每日成績同步
- n8n 工作流整合
- 自定義通知偏好設定

### 8. **會員系統**
- Manus OAuth 認證
- 個人帳戶管理
- 交易紀錄查詢
- 偏好設定管理

## 🎨 設計特色

- **優雅的視覺設計**：採用 OKLCH 色彩空間、Playfair Display 字體、專業藍色主題
- **完全響應式**：支援桌面、平板、手機等多種設備
- **清晰的導覽結構**：7 個主要模組，資訊架構邏輯分明
- **無縫用戶體驗**：實時數據更新、錯誤狀態處理、空狀態提示

## 🚀 快速開始

### 前置需求
- Node.js 22.13.0+
- pnpm 10.4.1+
- MySQL/TiDB 數據庫

### 安裝與運行

```bash
# 安裝依賴
pnpm install

# 開發模式運行
pnpm dev

# 構建生產版本
pnpm build

# 生產環境運行
pnpm start

# 運行測試
pnpm test
```

### 環境配置

在 `.env` 文件中配置以下環境變數：

```env
DATABASE_URL=mysql://user:password@localhost:3306/stock_trading_hub
JWT_SECRET=your-secret-key
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im/forge
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im/forge
```

## 📊 技術棧

### 前端
- **框架**：React 19 + TypeScript
- **樣式**：Tailwind CSS 4 + OKLCH 色彩空間
- **圖表**：Recharts 2
- **狀態管理**：TanStack React Query
- **RPC**：tRPC 11 + SuperJSON

### 後端
- **框架**：Express 4 + Node.js
- **RPC**：tRPC 11
- **數據庫**：Drizzle ORM + MySQL/TiDB
- **認證**：Manus OAuth
- **AI**：LLM 集成（文本生成、分析）

### 測試
- **單元測試**：Vitest
- **測試覆蓋**：42 個測試全部通過

## 📁 項目結構

```
stock_trading_hub/
├── client/                    # 前端應用
│   ├── src/
│   │   ├── pages/            # 頁面組件
│   │   ├── components/       # 可復用組件
│   │   ├── hooks/            # 自定義 hooks
│   │   ├── contexts/         # React contexts
│   │   ├── lib/              # 工具函數
│   │   └── index.css         # 全局樣式
│   └── public/               # 靜態資源
├── server/                    # 後端應用
│   ├── routers/              # tRPC 路由
│   ├── services/             # 業務邏輯服務
│   ├── db.ts                 # 數據庫查詢
│   ├── routers.ts            # 主路由定義
│   └── _core/                # 核心基礎設施
├── drizzle/                   # 數據庫 schema
├── shared/                    # 共享常量與類型
└── storage/                   # S3 存儲配置
```

## 🔑 主要 API 端點

### 股票市場
- `GET /api/trpc/stocks.getList` - 獲取股票列表
- `GET /api/trpc/stocks.getDetail` - 獲取股票詳情

### AI 決策
- `GET /api/trpc/aiDecision.getRecommendations` - 獲取交易推薦
- `GET /api/trpc/aiDecision.getAnalysis` - 獲取股票分析

### 機器學習策略
- `GET /api/trpc/mlStrategy.calculateIndicators` - 計算技術指標
- `GET /api/trpc/mlStrategy.generateSignal` - 生成交易信號
- `GET /api/trpc/mlStrategy.analyzePortfolio` - 分析投資組合

### ArXiv 論文
- `GET /api/trpc/arxiv.search` - 搜尋論文
- `GET /api/trpc/arxiv.trending` - 獲取熱門論文
- `GET /api/trpc/arxiv.generateSummary` - 生成論文摘要

### 交易管理
- `GET /api/trpc/trades.list` - 獲取交易列表
- `POST /api/trpc/trades.create` - 建立新交易
- `POST /api/trpc/trades.close` - 平倉交易

### 績效分析
- `GET /api/trpc/performance.getDailySummary` - 獲取每日績效
- `POST /api/trpc/performance.generateDailyReport` - 生成每日報告

## 🧪 測試

### 運行所有測試
```bash
pnpm test
```

### 運行特定測試文件
```bash
pnpm test server/trades.test.ts
```

### 測試覆蓋範圍
- ✅ 交易路由（3 個測試）
- ✅ AI 決策路由（3 個測試）
- ✅ 股票路由（5 個測試）
- ✅ 機器學習策略（9 個測試）
- ✅ ArXiv 論文探索（8 個測試）
- ✅ 自動化服務（6 個測試）
- ✅ 每日檢討系統（5 個測試）
- ✅ 認證系統（1 個測試）

**總計：42 個測試全部通過 ✅**

## 📱 使用指南

### 1. 登入與帳戶設定
1. 點擊「登入」按鈕
2. 使用 Manus OAuth 認證
3. 在「設定」頁面配置個人偏好

### 2. 查看即時行情
1. 進入「市場」頁面
2. 搜尋或選擇股票
3. 查看 K 線圖表與技術指標

### 3. 獲取 AI 推薦
1. 進入「AI 決策」頁面
2. 選擇交易策略（當沖或長期）
3. 查看推薦股票與信心度

### 4. 管理交易紀錄
1. 進入「交易」頁面
2. 查看歷史交易與績效統計
3. 導出試算表進行分析

### 5. 探索研究論文
1. 進入「論文」頁面
2. 搜尋相關論文
3. 查看 AI 生成的摘要與應用建議

### 6. 設定自動化通知
1. 進入「設定」頁面
2. 啟用 LINE 通知與 Google Sheets 同步
3. 配置通知時間與偏好

## 🔐 安全性

- **認證**：使用 Manus OAuth，無需存儲密碼
- **加密**：所有通信使用 HTTPS
- **數據隱私**：用戶數據存儲在安全的數據庫中
- **API 保護**：受保護的 API 端點需要有效的會話

## 🤝 支援與反饋

如有任何問題或建議，請通過以下方式聯繫：
- 📧 Email: support@stocktradinghub.com
- 💬 Discord: [加入我們的社群](https://discord.gg/stocktradinghub)
- 🐛 Bug 報告: [GitHub Issues](https://github.com/stocktradinghub/issues)

## 📄 許可證

本項目採用 MIT 許可證。詳見 [LICENSE](LICENSE) 文件。

## 🙏 致謝

感謝所有貢獻者與使用者的支持！

---

**最後更新**：2026 年 4 月 24 日
**版本**：1.0.0
**狀態**：✅ 完全功能

祝您交易順利！🚀📈
