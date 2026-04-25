import React, { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Stock {
  id: number;
  symbol: string;
  name: string;
  industry: string;
  marketCap: number;
  price: number;
  changePercent: number;
  change: number;
  signal: "buy" | "sell" | "hold";
  confidence: number;
}

interface TreemapNode {
  id: string;
  symbol: string;
  name: string;
  industry: string;
  marketCap: number;
  changePercent: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TreemapLayout {
  nodes: TreemapNode[];
  industries: string[];
}

/**
 * Treemap 算法實現 - 將市值轉換為矩形面積
 * 基於 Squarified Treemap 算法
 */
function calculateTreemap(stocks: Stock[], containerWidth: number, containerHeight: number): TreemapLayout {
  // 按產業分組
  const industryGroups = new Map<string, Stock[]>();
  stocks.forEach(stock => {
    if (!industryGroups.has(stock.industry)) {
      industryGroups.set(stock.industry, []);
    }
    industryGroups.get(stock.industry)!.push(stock);
  });

  const industries = Array.from(industryGroups.keys());
  const nodes: TreemapNode[] = [];
  
  // 計算每個產業的總市值
  const industryMarketCaps = new Map<string, number>();
  industries.forEach(industry => {
    const total = industryGroups.get(industry)!.reduce((sum, s) => sum + s.marketCap, 0);
    industryMarketCaps.set(industry, total);
  });

  const totalMarketCap = Array.from(industryMarketCaps.values()).reduce((a, b) => a + b, 0);

  // 為每個產業分配空間
  let yOffset = 0;
  const industryHeight = containerHeight / industries.length;

  industries.forEach((industry, industryIndex) => {
    const industryStocks = industryGroups.get(industry)!;
    const industryMarketCap = industryMarketCaps.get(industry)!;
    const industryWidth = (industryMarketCap / totalMarketCap) * containerWidth;

    // 在產業內部排列股票
    let xOffset = industryIndex % 2 === 0 ? 0 : containerWidth - industryWidth;
    let currentY = yOffset;
    let currentX = xOffset;
    let rowHeight = 0;
    let rowWidth = 0;

    industryStocks.forEach((stock, stockIndex) => {
      const proportion = stock.marketCap / industryMarketCap;
      const stockWidth = industryWidth * proportion;
      const stockHeight = industryHeight;

      nodes.push({
        id: stock.symbol,
        symbol: stock.symbol,
        name: stock.name,
        industry: stock.industry,
        marketCap: stock.marketCap,
        changePercent: stock.changePercent,
        x: currentX,
        y: currentY,
        width: stockWidth,
        height: stockHeight,
      });

      currentX += stockWidth;
      if (currentX >= (xOffset + industryWidth)) {
        currentX = xOffset;
        currentY += stockHeight;
      }
    });

    yOffset += industryHeight;
  });

  return { nodes, industries };
}

/**
 * 根據漲跌幅計算顏色
 */
function getChangeColor(changePercent: number): string {
  if (changePercent > 3) return "#10b981"; // 深綠
  if (changePercent > 1) return "#6ee7b7"; // 淺綠
  if (changePercent > 0) return "#a7f3d0"; // 更淺綠
  if (changePercent === 0) return "#e5e7eb"; // 灰色
  if (changePercent > -1) return "#fed7aa"; // 淺橙
  if (changePercent > -3) return "#fb923c"; // 橙色
  return "#dc2626"; // 紅色
}

/**
 * 格式化市值顯示
 */
function formatMarketCap(marketCap: number): string {
  if (marketCap >= 1e9) return `$${(marketCap / 1e9).toFixed(1)}B`;
  if (marketCap >= 1e6) return `$${(marketCap / 1e6).toFixed(1)}M`;
  return `$${marketCap}`;
}

interface StockHeatmapProps {
  stocks: Stock[];
  onSelectStock?: (stock: Stock) => void;
}

export function StockHeatmap({ stocks, onSelectStock }: StockHeatmapProps) {
  const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);

  const containerWidth = 1000;
  const containerHeight = 600;

  // 計算 Treemap 佈局
  const { nodes, industries } = useMemo(() => {
    const filteredStocks = selectedIndustry
      ? stocks.filter(s => s.industry === selectedIndustry)
      : stocks;
    return calculateTreemap(filteredStocks, containerWidth, containerHeight);
  }, [stocks, selectedIndustry]);

  // 計算產業統計
  const industryStats = useMemo(() => {
    const stats = new Map<string, { count: number; avgChange: number; totalCap: number }>();
    
    stocks.forEach(stock => {
      if (!stats.has(stock.industry)) {
        stats.set(stock.industry, { count: 0, avgChange: 0, totalCap: 0 });
      }
      const stat = stats.get(stock.industry)!;
      stat.count += 1;
      stat.avgChange += stock.changePercent;
      stat.totalCap += stock.marketCap;
    });

    // 計算平均漲幅
    stats.forEach(stat => {
      stat.avgChange = stat.avgChange / stat.count;
    });

    return stats;
  }, [stocks]);

  return (
    <div className="space-y-4">
      {/* 產業篩選按鈕 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedIndustry(null)}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
            selectedIndustry === null
              ? "bg-blue-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          全部 ({stocks.length})
        </button>
        {industries.map(industry => {
          const stat = industryStats.get(industry);
          return (
            <button
              key={industry}
              onClick={() => setSelectedIndustry(industry)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                selectedIndustry === industry
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {industry} ({stat?.count})
            </button>
          );
        })}
      </div>

      {/* 熱力圖容器 */}
      <Card className="p-4 bg-white border-2 border-gray-200">
        <svg
          width="100%"
          height={containerHeight}
          viewBox={`0 0 ${containerWidth} ${containerHeight}`}
          className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg"
        >
          {/* 背景網格 */}
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#f0f0f0" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={containerWidth} height={containerHeight} fill="url(#grid)" />

          {/* 繪製矩形 */}
          {nodes.map(node => {
            const isHovered = hoveredSymbol === node.id;
            const color = getChangeColor(node.changePercent);
            const opacity = isHovered ? 1 : 0.85;

            return (
              <g key={node.id}>
                {/* 矩形背景 */}
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  fill={color}
                  opacity={opacity}
                  stroke={isHovered ? "#000" : "#999"}
                  strokeWidth={isHovered ? 2 : 1}
                  className="transition-all duration-200 cursor-pointer hover:opacity-100"
                  onMouseEnter={() => setHoveredSymbol(node.id)}
                  onMouseLeave={() => setHoveredSymbol(null)}
                  onClick={() => {
                    const stock = stocks.find(s => s.symbol === node.id);
                    if (stock && onSelectStock) onSelectStock(stock);
                  }}
                />

                {/* 文字標籤 */}
                {node.width > 80 && node.height > 60 && (
                  <>
                    {/* 股票代號 */}
                    <text
                      x={node.x + node.width / 2}
                      y={node.y + node.height / 2 - 15}
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="bold"
                      fill="#000"
                      className="pointer-events-none"
                    >
                      {node.symbol}
                    </text>

                    {/* 股票名稱 */}
                    <text
                      x={node.x + node.width / 2}
                      y={node.y + node.height / 2 + 5}
                      textAnchor="middle"
                      fontSize="12"
                      fill="#333"
                      className="pointer-events-none"
                    >
                      {node.name}
                    </text>

                    {/* 漲跌幅 */}
                    <text
                      x={node.x + node.width / 2}
                      y={node.y + node.height / 2 + 25}
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="bold"
                      fill={node.changePercent >= 0 ? "#10b981" : "#dc2626"}
                      className="pointer-events-none"
                    >
                      {node.changePercent > 0 ? "+" : ""}{node.changePercent.toFixed(2)}%
                    </text>
                  </>
                )}

                {/* 懸停時顯示詳細信息 */}
                {isHovered && (
                  <g>
                    {/* 背景框 */}
                    <rect
                      x={node.x + 5}
                      y={node.y + 5}
                      width="180"
                      height="100"
                      fill="#fff"
                      stroke="#333"
                      strokeWidth="1"
                      rx="4"
                      opacity="0.95"
                    />

                    {/* 信息文字 */}
                    <text
                      x={node.x + 15}
                      y={node.y + 25}
                      fontSize="12"
                      fontWeight="bold"
                      fill="#000"
                    >
                      {node.symbol} - {node.name}
                    </text>
                    <text
                      x={node.x + 15}
                      y={node.y + 45}
                      fontSize="11"
                      fill="#333"
                    >
                      漲跌: {node.changePercent > 0 ? "+" : ""}{node.changePercent.toFixed(2)}%
                    </text>
                    <text
                      x={node.x + 15}
                      y={node.y + 60}
                      fontSize="11"
                      fill="#333"
                    >
                      市值: {formatMarketCap(node.marketCap)}
                    </text>
                    <text
                      x={node.x + 15}
                      y={node.y + 75}
                      fontSize="11"
                      fill="#666"
                    >
                      產業: {node.industry}
                    </text>
                    <text
                      x={node.x + 15}
                      y={node.y + 90}
                      fontSize="10"
                      fill="#999"
                    >
                      點擊查看詳情
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </Card>

      {/* 圖例說明 */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="font-semibold mb-3">漲跌幅色彩對應</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-red-600 rounded"></div>
              <span>下跌 ≥ 3%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-orange-400 rounded"></div>
              <span>下跌 1-3%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-orange-200 rounded"></div>
              <span>下跌 0-1%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-300 rounded"></div>
              <span>持平</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-green-200 rounded"></div>
              <span>上漲 0-1%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-green-400 rounded"></div>
              <span>上漲 1-3%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-green-600 rounded"></div>
              <span>上漲 ≥ 3%</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-semibold mb-3">產業統計</h3>
          <div className="space-y-2 text-sm max-h-64 overflow-y-auto">
            {Array.from(industryStats.entries()).map(([industry, stat]) => (
              <div key={industry} className="flex justify-between items-center">
                <span className="font-medium">{industry}</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">({stat.count})</span>
                  <span
                    className={`font-semibold ${
                      stat.avgChange >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {stat.avgChange > 0 ? "+" : ""}{stat.avgChange.toFixed(2)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
