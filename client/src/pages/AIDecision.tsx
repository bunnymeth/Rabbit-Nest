import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, TrendingUp, TrendingDown, Zap, Loader2 } from "lucide-react";
import { useState } from "react";
import { useAIRecommendations } from "@/hooks/useAIDecision";

interface Recommendation {
  symbol: string;
  name: string;
  action: "BUY" | "SELL" | "HOLD";
  confidence: number;
  reason: string;
  target: number;
  current: number;
  type: "DAY_TRADE" | "LONG_TERM";
}

const mockRecommendations: Recommendation[] = [
  {
    symbol: "2330",
    name: "台積電",
    action: "BUY",
    confidence: 0.92,
    reason: "突破上升趨勢線，成交量放大，技術面強勢",
    target: 650,
    current: 625,
    type: "DAY_TRADE",
  },
  {
    symbol: "2454",
    name: "聯發科",
    action: "SELL",
    confidence: 0.85,
    reason: "高位震盪，成交量萎縮，空頭信號明顯",
    target: 1200,
    current: 1285,
    type: "LONG_TERM",
  },
  {
    symbol: "2412",
    name: "中華電",
    action: "HOLD",
    confidence: 0.78,
    reason: "盤整區間內，等待突破信號",
    target: 36.5,
    current: 35.5,
    type: "LONG_TERM",
  },
];

function getActionColor(action: string) {
  switch (action) {
    case "BUY":
      return "bg-green-100 text-green-800";
    case "SELL":
      return "bg-red-100 text-red-800";
    default:
      return "bg-yellow-100 text-yellow-800";
  }
}

function getActionIcon(action: string) {
  switch (action) {
    case "BUY":
      return <TrendingUp className="w-4 h-4" />;
    case "SELL":
      return <TrendingDown className="w-4 h-4" />;
    default:
      return <AlertCircle className="w-4 h-4" />;
  }
}

export default function AIDecision() {
  const [strategy, setStrategy] = useState<"DAY_TRADE" | "LONG_TERM">("DAY_TRADE");
  const { data: recommendations = [], isLoading } = useAIRecommendations(strategy);
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">AI 決策機器人</h1>
          <p className="text-muted-foreground mt-2">基於機器學習與技術分析的交易建議</p>
        </div>

        {/* Strategy Selector */}
        <div className="flex gap-2">
          <Button 
            variant={strategy === "DAY_TRADE" ? "default" : "outline"} 
            className="gap-2"
            onClick={() => setStrategy("DAY_TRADE")}
          >
            <Zap className="w-4 h-4" />
            當沖策略
          </Button>
          <Button 
            variant={strategy === "LONG_TERM" ? "default" : "outline"}
            onClick={() => setStrategy("LONG_TERM")}
          >
            長期持有
          </Button>
          <Button variant="outline">做多/做空分析</Button>
        </div>

        {/* Recommendations Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">今日推薦</h2>
            {isLoading && <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />}
          </div>
          
          {recommendations.map((rec) => (
            <Card key={rec.symbol} className="p-6 border-l-4 border-l-accent">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Stock Info */}
                <div>
                  <p className="text-sm text-muted-foreground">股票</p>
                  <p className="text-lg font-bold text-foreground">{rec.name}</p>
                  <p className="text-xs text-muted-foreground">{rec.symbol}</p>
                </div>

                {/* Action */}
                <div>
                  <p className="text-sm text-muted-foreground">建議</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`${getActionColor(rec.action)} gap-1`}>
                      {getActionIcon(rec.action)}
                      {rec.action}
                    </Badge>
                    <span className="text-sm font-semibold text-foreground">
                      信心度: {(rec.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Price Info */}
                <div>
                  <p className="text-sm text-muted-foreground">價格目標</p>
                  <div className="mt-1">
                    <p className="text-lg font-bold text-foreground">${rec.target}</p>
                    <p className="text-xs text-muted-foreground">現價: ${rec.current}</p>
                  </div>
                </div>

                {/* Type */}
                <div>
                  <p className="text-sm text-muted-foreground">策略類型</p>
                  <Badge variant="outline" className="mt-1">
                    {rec.type === "DAY_TRADE" ? "當沖" : "長期"}
                  </Badge>
                </div>
              </div>

              {/* Reason */}
              <div className="mt-4 p-3 bg-muted rounded-lg">
                <p className="text-sm font-semibold text-foreground mb-1">分析原因</p>
                <p className="text-sm text-muted-foreground">{rec.reason}</p>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="default">
                  追蹤此信號
                </Button>
                <Button size="sm" variant="outline">
                  查看詳細分析
                </Button>
              </div>
            </Card>
          ))}
          
          {recommendations.length === 0 && !isLoading && (
            <Card className="p-6 text-center">
              <p className="text-muted-foreground">暫無推薦信號</p>
            </Card>
          )}
        </div>

        {/* Strategy Explanation */}
        <Card className="p-6 bg-accent/5 border-accent/20">
          <h3 className="font-bold text-lg mb-3">AI 決策邏輯</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-accent">•</span>
              <span>技術面分析：K線形態、支撐阻力、移動平均線</span>
            </li>
            <li className="flex gap-2">
              <span className="text-accent">•</span>
              <span>量價關係：成交量變化、價量配合度</span>
            </li>
            <li className="flex gap-2">
              <span className="text-accent">•</span>
              <span>機器學習模型：基於歷史數據訓練的預測模型</span>
            </li>
            <li className="flex gap-2">
              <span className="text-accent">•</span>
              <span>風險評估：波動率、最大回撤、夏普比率</span>
            </li>
          </ul>
        </Card>
      </div>
    </DashboardLayout>
  );
}
