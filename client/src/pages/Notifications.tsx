import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Trash2, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";
import { useState } from "react";

interface Notification {
  id: string;
  type: "SIGNAL" | "ALERT" | "REVIEW" | "INFO";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: string;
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
    type: "ALERT",
    title: "風險警告",
    message: "您的聯發科持倉下跌 3%，建議檢查止損設置",
    timestamp: "2026-04-24 09:45",
    read: false,
  },
  {
    id: "3",
    type: "REVIEW",
    title: "每日績效檢討",
    message: "今日交易 4 筆，勝率 75%，總損益 +$150。詳細報告已生成。",
    timestamp: "2026-04-23 15:30",
    read: true,
    action: "查看報告",
  },
  {
    id: "4",
    type: "INFO",
    title: "系統通知",
    message: "新論文已添加到推薦列表：深度學習在股票預測中的應用",
    timestamp: "2026-04-23 12:00",
    read: true,
  },
  {
    id: "5",
    type: "SIGNAL",
    title: "新交易信號",
    message: "中華電 (2412) 突破上升趨勢線，長期持有信號",
    timestamp: "2026-04-23 08:15",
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
    default:
      return "bg-gray-50 border-l-4 border-l-gray-600";
  }
}

export default function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications);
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

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">通知中心</h1>
            <p className="text-muted-foreground mt-2">
              {unreadCount > 0 ? `您有 ${unreadCount} 條未讀通知` : "所有通知已讀"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} variant="outline">
              標記全部為已讀
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          <Button
            variant={filter === "ALL" ? "default" : "outline"}
            onClick={() => setFilter("ALL")}
          >
            全部通知
          </Button>
          <Button
            variant={filter === "UNREAD" ? "default" : "outline"}
            onClick={() => setFilter("UNREAD")}
          >
            未讀 ({unreadCount})
          </Button>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length === 0 ? (
            <Card className="p-12 text-center">
              <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                {filter === "UNREAD" ? "沒有未讀通知" : "沒有通知"}
              </p>
            </Card>
          ) : (
            filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={`p-4 ${getNotificationColor(notification.type)} ${
                  !notification.read ? "ring-2 ring-accent" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="pt-1">{getNotificationIcon(notification.type)}</div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-foreground">{notification.title}</h3>
                      {!notification.read && (
                        <Badge variant="default" className="text-xs">
                          新
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{notification.message}</p>
                    <p className="text-xs text-muted-foreground">{notification.timestamp}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {notification.action && (
                      <Button size="sm" variant="default">
                        {notification.action}
                      </Button>
                    )}
                    {!notification.read && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAsRead(notification.id)}
                      >
                        標記為已讀
                      </Button>
                    )}
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Notification Settings */}
        <Card className="p-6 bg-accent/5 border-accent/20">
          <h3 className="font-bold text-lg mb-4">通知設定</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">交易信號通知</p>
                <p className="text-sm text-muted-foreground">當出現新交易信號時通知</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">LINE 推送通知</p>
                <p className="text-sm text-muted-foreground">將通知發送至您的 LINE 帳戶</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">每日績效報告</p>
                <p className="text-sm text-muted-foreground">每日收盤後發送績效檢討報告</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>
          </div>
          <Button className="mt-4" variant="default">
            保存設定
          </Button>
        </Card>
      </div>
    </DashboardLayout>
  );
}
