import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { getLoginUrl } from "@/const";
import DashboardLayout from "@/components/DashboardLayout";
import { NotificationFeedbackPanel } from "@/components/NotificationFeedbackPanel";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background to-card">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold text-foreground mb-4">Deep Taiwan Stock AI Trading</h1>
          <p className="text-muted-foreground mb-8">Intelligent trading decisions powered by AI and machine learning</p>
          <Button
            onClick={() => {
              window.location.href = getLoginUrl();
            }}
            size="lg"
            className="w-full"
          >
            Sign in to Continue
          </Button>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.name}!</h1>
            <p className="text-muted-foreground mt-2">Your AI-powered trading dashboard</p>
          </div>
        </div>

        {/* 🐰 通知回饋系統 - 顯眼位置 */}
        <NotificationFeedbackPanel />

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Total Trades", value: "0", icon: "📊" },
            { label: "Win Rate", value: "0%", icon: "📈" },
            { label: "Total P&L", value: "$0", icon: "💰" },
            { label: "Active Signals", value: "0", icon: "🎯" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card border border-border rounded-lg p-4">
              <div className="text-2xl mb-2">{stat.icon}</div>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Coming Soon Features */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-bold text-foreground mb-4">Platform Features</h2>
          <ul className="space-y-3 text-muted-foreground">
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Real-time Taiwan Stock Market Data
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> AI-Powered Trading Recommendations
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Machine Learning Strategy Analysis
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> ArXiv Research Paper Integration
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> Daily Performance Review & AI Insights
            </li>
            <li className="flex items-center gap-3">
              <span className="text-accent">✓</span> LINE Notifications & Google Sheets Sync
            </li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
}
