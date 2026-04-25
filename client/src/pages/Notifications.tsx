import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Trash2, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";
import { useState } from "react";
import { RabbitMessenger } from "@/components/CuteRabbit";
import { useNotificationFeedback } from "@/hooks/useNotificationFeedback";

interface Notification {
  id: string;
  type: "SIGNAL" | "ALERT" | "REVIEW" | "INFO" | "FEEDBACK";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: string;
  profit?: number; // 用於能量換算
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "SIGNAL",
    title: "新交易信號",
    message: "台積電 (2330) 出現強勢買入信號，當沖勝率 92%",
    timestamp: "2026-04-24 10:30",
    read: false,
    action: "查看詳情",
  },
  {
    id: "2",
    type: "FEEDBACK",
    title: "今日績效",
    message: "今日交易完成，盈利 ¥250",
    timestamp: "2026-04-24 15:30",
    read: false,
    profit: 250,
  },
  {
    id: "3",
    type: "ALERT",
    title: "風險警告",
    message: "您的聯發科持倉下跌 3%，建議檢查止損設置",
    timestamp: "2026-04-24 09:45",
    read: false,
  },
  {
    id: "4",
    type: "REVIEW",
    title: "每日績效檢討",
    message: "今日交易 4 筆，勝率 75%，總損益 +$150。詳細報告已生成。",
    timestamp: "2026-04-23 15:30",
    read: true,
    action: "查看報告",
  },
  {
    id: "5",
    type: "INFO",
    title: "系統通知",
    message: "新論文已添加到推薦列表：深度學習在股票預測中的應用",
    timestamp: "2026-04-23 12:00",
    read: true,
  },
];

function getNotificationIcon(type: string) {
  switch (type) {
    case "SIGNAL":
      return <TrendingUp className="w-5 h-5 text-green-600" />;
    case "ALERT":
      return <AlertCircle className="w-5 h-5 text-red-600" />;
    case "REVIEW":
      return <CheckCircle className="w-5 h-5 text-blue-600" />;
    case "FEEDBACK":
      return <span className="text-2xl">🐰</span>;
    default:
      return <Bell className="w-5 h-5 text-gray-600" />;
  }
}

function getNotificationColor(type: string) {
  switch (type) {
    case "SIGNAL":
      return "bg-green-50 border-l-4 border-l-green-600";
    case "ALERT":
      return "bg-red-50 border-l-4 border-l-red-600";
    case "REVIEW":
      return "bg-blue-50 border-l-4 border-l-blue-600";
    case "FEEDBACK":
      return "bg-pink-50 border-l-4 border-l-pink-600";
    default:
      return "bg-gray-50 border-l-4 border-l-gray-600";
  }
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const { settings, generateFunnyMessage } = useNotificationFeedback();
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "UNREAD") return !n.read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* 標題 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">通知中心</h1>
            <p className="text-muted-foreground mt-2">
              {unreadCount > 0 ? `您有 ${unreadCount} 條未讀通知` : "所有通知已讀"}
            </p>
          </div>
          <Badge variant="secondary" className="text-lg px-4 py-2">
            {unreadCount}
          </Badge>
        </div>

        {/* 篩選選項 */}
        <div className="flex gap-2">
          <Button
            onClick={() => setFilter("ALL")}
            variant={filter === "ALL" ? "default" : "outline"}
          >
            全部
          </Button>
          <Button
            onClick={() => setFilter("UNREAD")}
            variant={filter === "UNREAD" ? "default" : "outline"}
          >
            未讀
          </Button>
        </div>

        {/* 通知列表 */}
        <div className="space-y-3">
          {filteredNotifications.length === 0 ? (
            <Card className="p-8 text-center">
              <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">沒有通知</p>
            </Card>
          ) : (
            filteredNotifications.map((notification) => (
              <div key={notification.id}>
                {/* 兔兔報馬仔特殊處理 */}
                {notification.type === "FEEDBACK" && settings.enabled && notification.profit ? (
                  <RabbitMessenger
                    message={generateFunnyMessage(notification.profit)}
                    subMessage={notification.timestamp}
                    expression="happy"
                    onClick={() => markAsRead(notification.id)}
                  />
                ) : (
                  <Card
                    className={`p-4 cursor-pointer hover:shadow-md transition-shadow ${getNotificationColor(
                      notification.type
                    )}`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="mt-1">{getNotificationIcon(notification.type)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">{notification.title}</h3>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {notification.timestamp}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {notification.action && (
                          <Button size="sm" variant="outline">
                            {notification.action}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          }}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            ))
          )}
        </div>

        {/* 說明卡片 */}
        {settings.enabled && (
          <Card className="p-4 bg-pink-50 border-pink-200">
            <p className="text-sm text-gray-700">
              💡 <strong>兔兔報馬仔已啟用！</strong>
              當您完成交易時，兔兔會帶著趣味消息來報告您的盈虧。在「首頁」可以自定義換算物品。
            </p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
