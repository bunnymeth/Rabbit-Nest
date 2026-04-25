import React, { useState, useCallback } from "react";
import { useStocks } from "@/hooks/useStocks";
import { usePolling } from "@/hooks/usePolling";
import { HeatmapDashboard } from "@/components/HeatmapDashboard";
import { StockHeatmap } from "@/components/StockHeatmap";
import { TickerWall } from "@/components/TickerWall";
import { MarketMicrostructure } from "@/components/MarketMicrostructure";
import { StockSearchBar } from "@/components/StockSearchBar";
import { ComplianceDisclaimer } from "@/components/ComplianceDisclaimer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, RefreshCw, TrendingUp, TrendingDown } from "lucide-react";

export default function Market() {
  const [selectedStock, setSelectedStock] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'heatmap' | 'microstructure'>('heatmap');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
  
  // 使用真實 API
  const { data: stocks = [], isLoading, refetch } = useStocks() as any;
  
  // 設置自動刷新輪詢
  usePolling(() => {
    refetch();
    setLastUpdateTime(new Date());
  }, 5000, autoRefresh);
  
  // 初始化時設置更新時間
  React.useEffect(() => {
    if (stocks && stocks.length > 0) {
      setLastUpdateTime(new Date());
    }
  }, [stocks]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <div className="space-y-6">
      {/* 數據來源與更新時間提示 */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-blue-700">ℹ️ 模擬數據 - 用於演示目的</span>
            {lastUpdateTime && (
              <span className="text-xs text-blue-600">
                最後更新: {lastUpdateTime.toLocaleTimeString('zh-TW')}
              </span>
            )}
          </div>
          <span className="text-xs text-blue-600">實時更新頻率: 每 5 秒</span>
        </div>
      </div>

      {/* 股票搜索欄 */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">🔍 快速搜索您持有的股票</h2>
        <StockSearchBar
          stocks={stocks}
          onSelectStock={(stock) => setSelectedStock(stock)}
        />
      </div>

      {/* 實時行情牆 */}
      <TickerWall speed="normal" />

      {/* 頁面標題與控制 */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <Zap className="text-yellow-500" size={28} />
          即時行情監控
        </h1>
        <div className="flex gap-2">
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw size={18} />
            刷新
          </Button>
          <Button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'}
          >
            {autoRefresh ? '自動刷新 ON' : '自動刷新 OFF'}
          </Button>
        </div>
      </div>

      {/* 標籤切換 */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('heatmap')}
          className={`px-6 py-3 font-semibold transition-all ${
            activeTab === 'heatmap'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          🔥 動態熱力圖
        </button>
        <button
          onClick={() => setActiveTab('microstructure')}
          className={`px-6 py-3 font-semibold transition-all ${
            activeTab === 'microstructure'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          📊 市場微觀結構
        </button>
      </div>

      {/* 內容區域 */}
      {activeTab === 'heatmap' ? (
        <StockHeatmap
          stocks={stocks}
          onSelectStock={(stock) => setSelectedStock(stock)}
        />
      ) : (
        <MarketMicrostructure symbol={selectedStock?.symbol || '2330'} />
      )}

      {/* 合規聲明 */}
      <ComplianceDisclaimer />

      {/* 股票詳情卡片 */}
      {selectedStock && (
        <Card className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {selectedStock.symbol} - {selectedStock.name}
              </h2>
              <p className="text-gray-600 mt-1">當前價格：${selectedStock.price?.toFixed(2) || '0.00'}</p>
            </div>
            <button
              onClick={() => setSelectedStock(null)}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white p-3 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">漲跌</p>
              <p className={`text-lg font-bold ${selectedStock.change >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {selectedStock.change >= 0 ? '+' : ''}{selectedStock.change?.toFixed(2) || '0.00'}
              </p>
            </div>
            <div className="bg-white p-3 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">漲幅</p>
              <p className={`text-lg font-bold ${selectedStock.changePercent >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {selectedStock.changePercent >= 0 ? '+' : ''}{selectedStock.changePercent?.toFixed(2) || '0.00'}%
              </p>
            </div>
            <div className="bg-white p-3 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">成交量</p>
              <p className="text-lg font-bold text-blue-600">
                {selectedStock.volume ? (selectedStock.volume / 1000000).toFixed(2) : '0.00'}M
              </p>
            </div>
            <div className="bg-white p-3 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">波幅</p>
              <p className="text-lg font-bold text-purple-600">
                {selectedStock.amplitude?.toFixed(2) || '0.00'}%
              </p>
            </div>
            <div className="bg-white p-3 rounded-lg">
              <p className="text-sm text-gray-600 font-medium">交易信號</p>
              <p className={`text-lg font-bold ${
                selectedStock.signal === 'buy' ? 'text-red-600' :
                selectedStock.signal === 'sell' ? 'text-green-600' :
                'text-yellow-600'
              }`}>
                {selectedStock.signal === 'buy' ? '買入' :
                 selectedStock.signal === 'sell' ? '賣出' :
                 '持有'}
              </p>
            </div>
          </div>

          {/* 操作按鈕 */}
          <div className="flex gap-3 mt-4">
            <Button className="bg-red-600 hover:bg-red-700 flex items-center gap-2">
              <TrendingUp size={18} />
              買入
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 flex items-center gap-2">
              <TrendingDown size={18} />
              賣出
            </Button>
            <Button variant="outline">
              加入關注
            </Button>
          </div>
        </Card>
      )}

      {/* 加載狀態 */}
      {isLoading && (
        <div className="text-center py-8">
          <div className="inline-flex items-center gap-2 text-gray-600">
            <div className="animate-spin">⏳</div>
            加載中...
          </div>
        </div>
      )}
    </div>
  );
}
