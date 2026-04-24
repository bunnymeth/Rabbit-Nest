import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon, Bell, Zap, BarChart3, Link2, LogOut } from "lucide-react";
import { useState } from "react";

export default function Settings() {
  const [activeTab, setActiveTab] = useState<"account" | "notifications" | "integrations" | "strategy">(
    "account"
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">帳戶設定</h1>
          <p className="text-muted-foreground mt-2">管理您的個人資料與平台設定</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-border">
          <button
            onClick={() => setActiveTab("account")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "account"
                ? "text-accent border-b-2 border-b-accent"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <SettingsIcon className="w-4 h-4 inline mr-2" />
            帳戶資料
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "notifications"
                ? "text-accent border-b-2 border-b-accent"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Bell className="w-4 h-4 inline mr-2" />
            通知設定
          </button>
          <button
            onClick={() => setActiveTab("integrations")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "integrations"
                ? "text-accent border-b-2 border-b-accent"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Link2 className="w-4 h-4 inline mr-2" />
            整合服務
          </button>
          <button
            onClick={() => setActiveTab("strategy")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "strategy"
                ? "text-accent border-b-2 border-b-accent"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Zap className="w-4 h-4 inline mr-2" />
            策略設定
          </button>
        </div>

        {/* Content */}
        <div>
          {/* Account Tab */}
          {activeTab === "account" && (
            <div className="space-y-4">
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">個人資料</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground">姓名</label>
                    <Input defaultValue="武士邦妮" className="mt-2" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">電子郵件</label>
                    <Input defaultValue="user@example.com" type="email" className="mt-2" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">電話</label>
                    <Input placeholder="+886 9XX-XXX-XXX" className="mt-2" />
                  </div>
                  <Button className="mt-4">保存變更</Button>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">安全設定</h3>
                <div className="space-y-4">
                  <Button variant="outline" className="w-full">
                    修改密碼
                  </Button>
                  <Button variant="outline" className="w-full">
                    啟用雙因素認證
                  </Button>
                  <Button variant="outline" className="w-full">
                    查看登入歷史
                  </Button>
                </div>
              </Card>

              <Card className="p-6 border-red-200 bg-red-50">
                <h3 className="font-bold text-lg text-red-900 mb-4">危險區域</h3>
                <Button variant="destructive" className="w-full gap-2">
                  <LogOut className="w-4 h-4" />
                  登出所有設備
                </Button>
              </Card>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">通知偏好</h3>
                <div className="space-y-4">
                  {[
                    { label: "交易信號通知", description: "當出現新交易信號時" },
                    { label: "價格警告", description: "股票達到設定價格時" },
                    { label: "每日績效報告", description: "每日收盤後" },
                    { label: "風險警告", description: "持倉風險超過閾值時" },
                    { label: "新論文推薦", description: "新的相關論文發布時" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                      <input type="checkbox" defaultChecked className="w-5 h-5" />
                    </div>
                  ))}
                </div>
                <Button className="mt-4">保存設定</Button>
              </Card>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === "integrations" && (
            <div className="space-y-4">
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">LINE 通知</h3>
                <p className="text-muted-foreground mb-4">
                  將交易信號和績效報告發送到您的 LINE 帳戶
                </p>
                <Button variant="outline" className="gap-2">
                  <Link2 className="w-4 h-4" />
                  連接 LINE
                </Button>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">Google Sheets 同步</h3>
                <p className="text-muted-foreground mb-4">
                  自動將交易紀錄同步到您的 Google Sheets
                </p>
                <Button variant="outline" className="gap-2">
                  <Link2 className="w-4 h-4" />
                  授權 Google
                </Button>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">n8n 自動化</h3>
                <p className="text-muted-foreground mb-4">
                  使用 n8n 建立自定義自動化工作流程
                </p>
                <Button variant="outline" className="gap-2">
                  <Link2 className="w-4 h-4" />
                  配置 n8n
                </Button>
              </Card>
            </div>
          )}

          {/* Strategy Tab */}
          {activeTab === "strategy" && (
            <div className="space-y-4">
              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">交易策略參數</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground">最大持倉數</label>
                    <Input type="number" defaultValue="5" className="mt-2" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">止損百分比</label>
                    <Input type="number" defaultValue="2" step="0.1" className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">設定為 0 表示禁用自動止損</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">獲利目標百分比</label>
                    <Input type="number" defaultValue="5" step="0.1" className="mt-2" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">最小信心度閾值</label>
                    <Input type="number" defaultValue="70" min="0" max="100" className="mt-2" />
                    <p className="text-xs text-muted-foreground mt-1">只執行信心度高於此值的信號</p>
                  </div>
                  <Button className="mt-4">保存策略</Button>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-lg mb-4">風險管理</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground">每日最大虧損限制</label>
                    <Input type="number" defaultValue="1000" className="mt-2" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-foreground">每筆交易最大金額</label>
                    <Input type="number" defaultValue="5000" className="mt-2" />
                  </div>
                  <Button className="mt-4">保存設定</Button>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
