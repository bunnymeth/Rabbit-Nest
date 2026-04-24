import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Download, Filter, Loader2 } from "lucide-react";
import { useState } from "react";
import { useTrades } from "@/hooks/useTrades";

interface Trade {
  id: string;
  symbol: string;
  name: string;
  entryDate: string;
  entryPrice: number;
  exitDate: string;
  exitPrice: number;
  quantity: number;
  profit: number;
  profitRate: number;
  status: "CLOSED" | "OPEN";
  type: "LONG" | "SHORT";
}

const mockTrades: Trade[] = [
  {
    id: "1",
    symbol: "2330",
    name: "台積電",
    entryDate: "2026-04-20",
    entryPrice: 620,
    exitDate: "2026-04-21",
    exitPrice: 625,
    quantity: 10,
    profit: 50,
    profitRate: 0.81,
    status: "CLOSED",
    type: "LONG",
  },
  {
    id: "2",
    symbol: "2454",
    name: "聯發科",
    entryDate: "2026-04-21",
    entryPrice: 1290,
    exitDate: "2026-04-22",
    exitPrice: 1285,
    quantity: 5,
    profit: -25,
    profitRate: -0.39,
    status: "CLOSED",
    type: "LONG",
  },
  {
    id: "3",
    symbol: "2412",
    name: "中華電",
    entryDate: "2026-04-22",
    entryPrice: 35.5,
    exitDate: "",
    exitPrice: 36.2,
    quantity: 100,
    profit: 70,
    profitRate: 1.97,
    status: "OPEN",
    type: "LONG",
  },
];

const performanceData = [
  { date: "04-18", profit: 100, trades: 2 },
  { date: "04-19", profit: 150, trades: 3 },
  { date: "04-20", profit: 75, trades: 2 },
  { date: "04-21", profit: 200, trades: 4 },
  { date: "04-22", profit: 125, trades: 3 },
];

export default function Trades() {
  const [filterType, setFilterType] = useState<"ALL" | "OPEN" | "CLOSED">("ALL");
  const { data: apiTrades = [], isLoading } = useTrades();
  
  const trades = apiTrades.length > 0 ? apiTrades : mockTrades;
  const filteredTrades = trades.filter((trade) => {
    if (filterType === "ALL") return true;
    return trade.status === filterType;
  });

  const totalProfit = trades.reduce((sum, trade) => sum + trade.profit, 0);
  const winRate = (trades.filter((t) => t.profit > 0).length / trades.length) * 100;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">交易紀錄</h1>
          <p className="text-muted-foreground mt-2">查看所有交易歷史與績效分析</p>
        </div>

        {/* Performance Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">總損益</p>
            <p className={`text-2xl font-bold mt-2 ${totalProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
              ${totalProfit}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">勝率</p>
            <p className="text-2xl font-bold text-foreground mt-2">{winRate.toFixed(1)}%</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">總交易數</p>
            <p className="text-2xl font-bold text-foreground mt-2">{trades.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">平均獲利</p>
            <p className="text-2xl font-bold text-foreground mt-2">
              ${(totalProfit / trades.length).toFixed(0)}
            </p>
          </Card>
        </div>

        {/* Performance Chart */}
        <Card className="p-6">
          <h2 className="font-bold text-lg mb-4">績效趨勢</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: "#10b981" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Filters */}
        <div className="flex gap-2">
          <Button
            variant={filterType === "ALL" ? "default" : "outline"}
            onClick={() => setFilterType("ALL")}
          >
            全部
          </Button>
          <Button
            variant={filterType === "OPEN" ? "default" : "outline"}
            onClick={() => setFilterType("OPEN")}
          >
            進行中
          </Button>
          <Button
            variant={filterType === "CLOSED" ? "default" : "outline"}
            onClick={() => setFilterType("CLOSED")}
          >
            已結束
          </Button>
          <Button variant="outline" className="ml-auto gap-2" disabled={isLoading}>
            <Download className="w-4 h-4" />
            匯出
          </Button>
          {isLoading && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
        </div>

        {/* Trades Table */}
        <Card className="p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-semibold text-foreground">股票</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">進場日期</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">進場價</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">出場日期</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">出場價</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">損益</th>
                <th className="text-left py-3 px-4 font-semibold text-foreground">狀態</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrades.map((trade) => (
                <tr key={trade.id} className="border-b border-border hover:bg-muted/50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-semibold text-foreground">{trade.name}</p>
                      <p className="text-xs text-muted-foreground">{trade.symbol}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{typeof trade.entryDate === 'string' ? trade.entryDate : new Date(trade.entryDate).toLocaleDateString('zh-TW')}</td>
                  <td className="py-3 px-4 text-foreground">${trade.entryPrice}</td>
                  <td className="py-3 px-4 text-muted-foreground">{trade.exitDate ? (typeof trade.exitDate === 'string' ? trade.exitDate : new Date(trade.exitDate).toLocaleDateString('zh-TW')) : "-"}</td>
                  <td className="py-3 px-4 text-foreground">${trade.exitPrice}</td>
                  <td className="py-3 px-4">
                    <span className={`font-semibold ${trade.profit >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {trade.profit > 0 ? "+" : ""}{trade.profit} ({trade.profitRate.toFixed(2)}%)
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={trade.status === "OPEN" ? "default" : "secondary"}>
                      {trade.status === "OPEN" ? "進行中" : "已結束"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </DashboardLayout>
  );
}
