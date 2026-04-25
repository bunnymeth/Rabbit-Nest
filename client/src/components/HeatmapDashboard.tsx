import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  amplitude: number;
  signal: 'buy' | 'sell' | 'hold';
}

interface HeatmapDashboardProps {
  stocks?: Stock[];
  onStockClick?: (stock: Stock) => void;
}

const generateMockStocks = (): Stock[] => {
  const stocks: Stock[] = [
    { symbol: '2330', name: 'TSMC', price: 645.0, change: 12.5, changePercent: 2.0, volume: 45230000, amplitude: 2.5, signal: 'buy' },
    { symbol: '2454', name: 'MediaTek', price: 1180.0, change: -8.5, changePercent: -0.7, volume: 12450000, amplitude: 1.8, signal: 'hold' },
    { symbol: '2317', name: 'Acer', price: 32.5, change: 1.2, changePercent: 3.8, volume: 8920000, amplitude: 4.2, signal: 'buy' },
    { symbol: '2498', name: 'HTC', price: 78.5, change: -2.1, changePercent: -2.6, volume: 5670000, amplitude: 3.1, signal: 'sell' },
    { symbol: '2412', name: 'MediaTek', price: 1050.0, change: 15.3, changePercent: 1.5, volume: 23450000, amplitude: 2.2, signal: 'buy' },
    { symbol: '2303', name: 'Asustek', price: 285.0, change: -5.2, changePercent: -1.8, volume: 9870000, amplitude: 2.8, signal: 'hold' },
    { symbol: '2357', name: 'Acer', price: 28.0, change: 0.8, changePercent: 2.9, volume: 7650000, amplitude: 3.5, signal: 'buy' },
    { symbol: '2382', name: 'Quanta', price: 95.5, change: -3.2, changePercent: -3.2, volume: 6540000, amplitude: 3.8, signal: 'sell' },
    { symbol: '2408', name: 'Wistron', price: 68.0, change: 2.5, changePercent: 3.8, volume: 8920000, amplitude: 4.1, signal: 'buy' },
    { symbol: '2409', name: 'Wistron', price: 72.5, change: -1.5, changePercent: -2.0, volume: 5230000, amplitude: 2.9, signal: 'hold' },
    { symbol: '2301', name: 'Asustek', price: 320.0, change: 8.5, changePercent: 2.7, volume: 12340000, amplitude: 3.2, signal: 'buy' },
    { symbol: '2303', name: 'Asustek', price: 285.0, change: -5.2, changePercent: -1.8, volume: 9870000, amplitude: 2.8, signal: 'hold' },
  ];
  return stocks;
};

const getHeatmapColor = (changePercent: number): string => {
  if (changePercent >= 5) return 'from-red-600 to-red-500';
  if (changePercent >= 2) return 'from-red-500 to-red-400';
  if (changePercent >= 0.5) return 'from-red-400 to-orange-300';
  if (changePercent > -0.5) return 'from-gray-300 to-gray-200';
  if (changePercent >= -2) return 'from-green-400 to-green-300';
  if (changePercent >= -5) return 'from-green-500 to-green-400';
  return 'from-green-600 to-green-500';
};

const getSignalColor = (signal: 'buy' | 'sell' | 'hold'): string => {
  switch (signal) {
    case 'buy': return 'text-red-500';
    case 'sell': return 'text-green-500';
    default: return 'text-yellow-500';
  }
};

const StockHeatmapTile: React.FC<{ stock: Stock; onClick?: () => void }> = ({ stock, onClick }) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 1000);
    return () => clearTimeout(timer);
  }, [stock.price]);

  const bgGradient = getHeatmapColor(stock.changePercent);
  const signalColor = getSignalColor(stock.signal);

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-lg cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl
        ${isAnimating ? 'ring-2 ring-yellow-400 animate-pulse' : ''}`}
    >
      <div className={`bg-gradient-to-br ${bgGradient} p-4 h-32 flex flex-col justify-between text-white shadow-lg`}>
        {/* 頂部：股票代碼與名稱 */}
        <div className="flex justify-between items-start">
          <div>
            <div className="text-lg font-bold">{stock.symbol}</div>
            <div className="text-xs opacity-90">{stock.name}</div>
          </div>
          <div className={`p-1 rounded-full bg-white/20 ${signalColor}`}>
            {stock.signal === 'buy' ? <TrendingUp size={16} /> : stock.signal === 'sell' ? <TrendingDown size={16} /> : <Activity size={16} />}
          </div>
        </div>

        {/* 中間：價格與漲幅 */}
        <div>
          <div className="text-2xl font-bold">${stock.price.toFixed(2)}</div>
          <div className={`text-sm font-semibold ${stock.change >= 0 ? 'text-red-200' : 'text-green-200'}`}>
            {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
          </div>
        </div>

        {/* 底部：成交量與波幅 */}
        <div className="flex justify-between text-xs opacity-80">
          <span>Vol: {(stock.volume / 1000000).toFixed(1)}M</span>
          <span>振幅: {stock.amplitude.toFixed(1)}%</span>
        </div>

        {/* 動畫脈衝效果 */}
        {isAnimating && (
          <div className="absolute inset-0 bg-white/30 animate-ping rounded-lg" />
        )}
      </div>
    </div>
  );
};

export const HeatmapDashboard: React.FC<HeatmapDashboardProps> = ({ stocks, onStockClick }) => {
  const [displayStocks, setDisplayStocks] = useState<Stock[]>(stocks || generateMockStocks());
  const [sortBy, setSortBy] = useState<'change' | 'volume' | 'amplitude'>('change');
  const [filterSignal, setFilterSignal] = useState<'all' | 'buy' | 'sell' | 'hold'>('all');
  const [sortedStocks, setSortedStocks] = useState<Stock[]>(displayStocks);

  useEffect(() => {
    let filtered = displayStocks;

    if (filterSignal !== 'all') {
      filtered = filtered.filter(s => s.signal === filterSignal);
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'volume':
          return b.volume - a.volume;
        case 'amplitude':
          return b.amplitude - a.amplitude;
        default:
          return b.changePercent - a.changePercent;
      }
    });

    setSortedStocks(sorted);
  }, [sortBy, filterSignal, displayStocks]);

  // 修正：使用 sortedStocks 計算市場統計（確保統計與顯示同步）
  const stats = {
    totalStocks: sortedStocks.length,
    gainers: sortedStocks.filter(s => s.changePercent > 0).length,
    losers: sortedStocks.filter(s => s.changePercent < 0).length,
    avgChange: sortedStocks.length > 0 ? (sortedStocks.reduce((sum, s) => sum + s.changePercent, 0) / sortedStocks.length).toFixed(2) : '0.00',
  };

  // 修正：當 stocks prop 變更時更新 displayStocks
  React.useEffect(() => {
    if (stocks && stocks.length > 0) {
      setDisplayStocks(stocks);
    }
  }, [stocks]);

  return (
    <div className="space-y-6">
      {/* 市場概覽卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-sm text-gray-600">總股票數</div>
          <div className="text-3xl font-bold text-blue-600">{sortedStocks.length}</div>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-red-50 to-red-100">
          <div className="text-sm text-gray-600">上漲</div>
          <div className="text-3xl font-bold text-red-600">{sortedStocks.filter(s => s.changePercent > 0).length}</div>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-sm text-gray-600">下跌</div>
          <div className="text-3xl font-bold text-green-600">{sortedStocks.filter(s => s.changePercent < 0).length}</div>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="text-sm text-gray-600">平均漲幅</div>
          <div className={`text-3xl font-bold ${sortedStocks.length > 0 && (sortedStocks.reduce((sum, s) => sum + s.changePercent, 0) / sortedStocks.length) >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {sortedStocks.length > 0 ? (sortedStocks.reduce((sum, s) => sum + s.changePercent, 0) / sortedStocks.length) >= 0 ? '+' : '' : ''}{sortedStocks.length > 0 ? (sortedStocks.reduce((sum, s) => sum + s.changePercent, 0) / sortedStocks.length).toFixed(2) : '0'}%
          </div>
        </Card>
      </div>

      {/* 篩選與排序控制 */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setSortBy('change')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              sortBy === 'change'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            按漲幅排序
          </button>
          <button
            onClick={() => setSortBy('volume')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              sortBy === 'volume'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            按成交量排序
          </button>
          <button
            onClick={() => setSortBy('amplitude')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              sortBy === 'amplitude'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            按波幅排序
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setFilterSignal('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterSignal === 'all'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            全部信號
          </button>
          <button
            onClick={() => setFilterSignal('buy')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterSignal === 'buy'
                ? 'bg-red-600 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            買入信號
          </button>
          <button
            onClick={() => setFilterSignal('sell')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterSignal === 'sell'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            賣出信號
          </button>
        </div>
      </div>

      {/* 動態熱力圖網格 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {sortedStocks.map((stock) => (
          <StockHeatmapTile
            key={stock.symbol}
            stock={stock}
            onClick={() => onStockClick?.(stock)}
          />
        ))}
      </div>

      {/* 圖例說明 */}
      <Card className="p-4 bg-gray-50">
        <div className="text-sm font-semibold mb-3">熱力圖說明</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-red-600 to-red-500 rounded"></div>
            <span>大幅上漲 (≥5%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-red-400 to-orange-300 rounded"></div>
            <span>小幅上漲</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-gray-300 to-gray-200 rounded"></div>
            <span>平盤</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-green-600 to-green-500 rounded"></div>
            <span>大幅下跌 (≤-5%)</span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default HeatmapDashboard;
