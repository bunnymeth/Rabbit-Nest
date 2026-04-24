import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface TickerData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: Date;
}

interface TickerWallProps {
  tickers?: TickerData[];
  speed?: 'slow' | 'normal' | 'fast';
}

const generateMockTickers = (): TickerData[] => {
  const symbols = ['2330', '2454', '2317', '2498', '2412', '2303', '2357', '2382', '2408', '2409', '2301'];
  return symbols.map(symbol => ({
    symbol,
    price: Math.random() * 1000 + 100,
    change: (Math.random() - 0.5) * 50,
    changePercent: (Math.random() - 0.5) * 10,
    timestamp: new Date(),
  }));
};

const getSpeedDuration = (speed: 'slow' | 'normal' | 'fast'): number => {
  switch (speed) {
    case 'slow': return 60;
    case 'fast': return 20;
    default: return 40;
  }
};

const TickerItem: React.FC<{ ticker: TickerData }> = ({ ticker }) => {
  const isPositive = ticker.change >= 0;
  const bgColor = isPositive ? 'bg-red-50' : 'bg-green-50';
  const textColor = isPositive ? 'text-red-600' : 'text-green-600';
  const borderColor = isPositive ? 'border-red-200' : 'border-green-200';

  return (
    <div className={`inline-flex items-center gap-4 px-6 py-3 border-r ${borderColor} whitespace-nowrap`}>
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-800">{ticker.symbol}</span>
        {isPositive ? (
          <TrendingUp size={16} className="text-red-500" />
        ) : (
          <TrendingDown size={16} className="text-green-500" />
        )}
      </div>
      <div className="text-right">
        <div className="font-bold text-gray-800">${ticker.price.toFixed(2)}</div>
        <div className={`text-sm font-semibold ${textColor}`}>
          {isPositive ? '+' : ''}{ticker.change.toFixed(2)} ({ticker.changePercent.toFixed(2)}%)
        </div>
      </div>
    </div>
  );
};

export const TickerWall: React.FC<TickerWallProps> = ({ tickers, speed = 'normal' }) => {
  const [displayTickers, setDisplayTickers] = useState<TickerData[]>(tickers || generateMockTickers());
  const duration = getSpeedDuration(speed);

  // 複製行情數據以實現無縫滾動
  const doubledTickers = [...displayTickers, ...displayTickers];

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-gray-50 to-white border-b-2 border-gray-200 shadow-md">
      {/* 漸層遮罩 - 左側 */}
      <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />

      {/* 漸層遮罩 - 右側 */}
      <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

      {/* 滾動容器 */}
      <div className="flex animate-scroll" style={{
        animation: `scroll ${duration}s linear infinite`,
      }}>
        {doubledTickers.map((ticker, index) => (
          <TickerItem key={`${ticker.symbol}-${index}`} ticker={ticker} />
        ))}
      </div>

      {/* CSS 動畫 */}
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        .animate-scroll {
          animation: scroll ${duration}s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default TickerWall;
