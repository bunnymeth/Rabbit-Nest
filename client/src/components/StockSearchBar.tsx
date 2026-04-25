import React, { useState, useCallback, useEffect } from "react";
import { Search, X, Clock, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent?: number;
}

interface StockSearchBarProps {
  stocks: Stock[];
  onSelectStock: (stock: Stock) => void;
  onSearch?: (query: string) => void;
}

export const StockSearchBar: React.FC<StockSearchBarProps> = ({
  stocks,
  onSelectStock,
  onSearch,
}) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState<Stock[]>([]);
  const [filteredResults, setFilteredResults] = useState<Stock[]>([]);

  // 從 localStorage 讀取搜索歷史
  useEffect(() => {
    const saved = localStorage.getItem("stockSearchHistory");
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse search history:", e);
      }
    }
  }, []);

  // 搜索邏輯
  const handleSearch = useCallback(
    (searchQuery: string) => {
      setQuery(searchQuery);

      if (searchQuery.trim() === "") {
        setFilteredResults([]);
        setIsOpen(false);
        return;
      }

      const query_lower = searchQuery.toLowerCase();
      const results = stocks.filter(
        (stock) =>
          stock.symbol.toLowerCase().includes(query_lower) ||
          stock.name.toLowerCase().includes(query_lower)
      );

      setFilteredResults(results);
      setIsOpen(true);
      onSearch?.(searchQuery);
    },
    [stocks, onSearch]
  );

  // 選擇股票
  const handleSelectStock = (stock: Stock) => {
    // 添加到搜索歷史
    const newHistory = [
      stock,
      ...searchHistory.filter((s) => s.symbol !== stock.symbol),
    ].slice(0, 5);
    setSearchHistory(newHistory);
    localStorage.setItem("stockSearchHistory", JSON.stringify(newHistory));

    // 回調
    onSelectStock(stock);
    setQuery("");
    setIsOpen(false);
  };

  // 清除搜索
  const handleClear = () => {
    setQuery("");
    setFilteredResults([]);
    setIsOpen(false);
  };

  // 清除搜索歷史
  const handleClearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("stockSearchHistory");
  };

  return (
    <div className="relative w-full">
      {/* 搜索欄 */}
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Search size={20} />
        </div>
        <Input
          type="text"
          placeholder="搜索股票代碼或名稱... (例如: 2330 或 台積電)"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => {
            if (query.trim() === "" && searchHistory.length > 0) {
              setIsOpen(true);
            } else if (query.trim() !== "") {
              setIsOpen(true);
            }
          }}
          className="pl-10 pr-10 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* 搜索結果下拉框 */}
      {isOpen && (
        <Card className="absolute top-full left-0 right-0 mt-2 z-50 max-h-96 overflow-y-auto shadow-lg">
          {/* 搜索結果 */}
          {query.trim() !== "" && filteredResults.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                <p className="text-sm font-semibold text-gray-600">
                  搜索結果 ({filteredResults.length})
                </p>
              </div>
              <div className="divide-y divide-gray-200">
                {filteredResults.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => handleSelectStock(stock)}
                    className="w-full px-4 py-3 hover:bg-blue-50 transition-colors text-left flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">
                        {stock.symbol} - {stock.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        ${stock.price?.toFixed(2) || "0.00"}
                      </p>
                    </div>
                    <div
                      className={`text-right ${
                        stock.change >= 0 ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      <p className="font-semibold">
                        {stock.change >= 0 ? "+" : ""}{stock.change?.toFixed(2) || "0.00"}
                      </p>
                      <p className="text-sm">
                        {(stock.changePercent ?? 0) >= 0 ? "+" : ""}
                        {(stock.changePercent ?? 0).toFixed(2)}%
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 沒有搜索結果 */}
          {query.trim() !== "" && filteredResults.length === 0 && (
            <div className="px-4 py-6 text-center text-gray-500">
              <p>找不到符合「{query}」的股票</p>
              <p className="text-sm mt-1">請檢查代碼或名稱是否正確</p>
            </div>
          )}

          {/* 搜索歷史 */}
          {query.trim() === "" && searchHistory.length > 0 && (
            <div>
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                  <Clock size={16} />
                  最近搜索
                </p>
                <button
                  onClick={handleClearHistory}
                  className="text-xs text-gray-500 hover:text-gray-700"
                >
                  清除
                </button>
              </div>
              <div className="divide-y divide-gray-200">
                {searchHistory.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => handleSelectStock(stock)}
                    className="w-full px-4 py-3 hover:bg-blue-50 transition-colors text-left flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">
                        {stock.symbol} - {stock.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        ${stock.price?.toFixed(2) || "0.00"}
                      </p>
                    </div>
                    <div
                      className={`text-right ${
                        stock.change >= 0 ? "text-red-600" : "text-green-600"
                      }`}
                    >
                      <p className="font-semibold">
                        {stock.change >= 0 ? "+" : ""}{stock.change?.toFixed(2) || "0.00"}
                      </p>
                      <p className="text-sm">
                        {(stock.changePercent ?? 0) >= 0 ? "+" : ""}
                        {(stock.changePercent ?? 0).toFixed(2)}%
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 提示信息 */}
          {query.trim() === "" && searchHistory.length === 0 && (
            <div className="px-4 py-6 text-center text-gray-500">
              <p className="flex items-center justify-center gap-2">
                <TrendingUp size={18} />
                開始搜索您持有的股票
              </p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
