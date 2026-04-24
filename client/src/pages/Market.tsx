import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";
import { Search, TrendingUp, TrendingDown, Loader2, RefreshCw } from "lucide-react";
import { useState, useCallback } from "react";
import { useStocks, useStockDetail } from "@/hooks/useStocks";
import { usePolling } from "@/hooks/usePolling";

// Mock data for demonstration
const mockStocks = [
  { symbol: "2330", name: "台積電", price: 625.0, change: 2.5, volume: "45.2M", pe: 18.5 },
  { symbol: "2454", name: "聯發科", price: 1285.0, change: -1.2, volume: "12.8M", pe: 22.3 },
  { symbol: "2412", name: "中華電", price: 35.5, change: 0.8, volume: "8.5M", pe: 15.2 },
  { symbol: "1303", name: "南亞", price: 98.5, change: 3.1, volume: "5.2M", pe: 12.1 },
  { symbol: "3008", name: "聯發科", price: 1285.0, change: -1.2, volume: "12.8M", pe: 22.3 },
];

const mockChartData = [
  { time: "09:00", price: 620, volume: 1200 },
  { time: "10:00", price: 615, volume: 1500 },
  { time: "11:00", price: 625, volume: 1800 },
  { time: "12:00", price: 628, volume: 1400 },
  { time: "13:00", price: 632, volume: 2000 },
  { time: "14:00", price: 625, volume: 1600 },
  { time: "15:00", price: 630, volume: 1900 },
];

export default function Market() {
  const [selectedStock, setSelectedStock] = useState(mockStocks[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  
  // Use real API
  const { data: apiStocks = [], isLoading: stocksLoading, refetch: refetchStocks } = useStocks(searchQuery || undefined);
  const { data: chartData, refetch: refetchChart } = useStockDetail(selectedStock.symbol);
  
  // Set up auto-refresh polling
  const handleRefresh = useCallback(() => {
    refetchStocks();
    refetchChart();
  }, [refetchStocks, refetchChart]);
  
  usePolling(handleRefresh, 5000, autoRefresh);
  
  const stocks = apiStocks.length > 0 ? apiStocks : mockStocks;
  const filteredStocks = stocks.filter(
    (stock) =>
      stock.symbol.includes(searchQuery) ||
      stock.name.includes(searchQuery)
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">即時行情</h1>
          <p className="text-muted-foreground mt-2">實時台股市場數據與技術分析</p>
        </div>

        {/* Search and Filters */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="搜尋股票代號或名稱..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {stocksLoading && <Loader2 className="absolute right-3 top-3 w-5 h-5 animate-spin text-muted-foreground" />}
          </div>
          <Button variant="outline" size="icon" onClick={handleRefresh} disabled={stocksLoading}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button 
            variant={autoRefresh ? "default" : "outline"}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? "自動更新中" : "自動更新"}
          </Button>
          <Button variant="outline">進階篩選</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stock List */}
          <div className="lg:col-span-1">
            <Card className="p-4">
              <h2 className="font-bold text-lg mb-4">熱門股票</h2>
              <div className="space-y-2">
                {filteredStocks.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => setSelectedStock(stock)}
                    className={`w-full p-3 rounded-lg text-left transition-colors ${
                      selectedStock.symbol === stock.symbol
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted hover:bg-muted/80"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{stock.name}</p>
                        <p className="text-sm text-muted-foreground">{stock.symbol}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${stock.price}</p>
                        <p className={`text-sm ${stock.change >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {stock.change > 0 ? "+" : ""}{stock.change}%
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Chart and Details */}
          <div className="lg:col-span-2 space-y-4">
            {/* Price Chart */}
            <Card className="p-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-foreground">{selectedStock.name}</h2>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-3xl font-bold text-foreground">${selectedStock.price}</span>
                  <span className={`flex items-center gap-1 text-lg font-semibold ${
                    selectedStock.change >= 0 ? "text-green-600" : "text-red-600"
                  }`}>
                    {selectedStock.change > 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    {selectedStock.change > 0 ? "+" : ""}{selectedStock.change}%
                  </span>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData?.chartData || mockChartData}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="time" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorPrice)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            {/* Stock Details */}
            <Card className="p-6">
              <h3 className="font-bold text-lg mb-4">股票詳情</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">成交量</p>
                  <p className="text-lg font-semibold text-foreground">{selectedStock.volume}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">本益比</p>
                  <p className="text-lg font-semibold text-foreground">{selectedStock.pe}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">開盤價</p>
                  <p className="text-lg font-semibold text-foreground">${(selectedStock.price * 0.98).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">最高價</p>
                  <p className="text-lg font-semibold text-foreground">${(selectedStock.price * 1.02).toFixed(2)}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
