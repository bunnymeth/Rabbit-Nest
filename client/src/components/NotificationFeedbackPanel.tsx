import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CuteRabbit, RabbitMessenger } from "@/components/CuteRabbit";
import { useNotificationFeedback, type EnergyConversionItem } from "@/hooks/useNotificationFeedback";
import { Trash2, Plus } from "lucide-react";

/**
 * 通知回饋系統設定面板
 * 允許用戶自定義換算物品與啟用/禁用系統
 */
export function NotificationFeedbackPanel() {
  const {
    settings,
    toggleEnabled,
    addConversion,
    removeConversion,
    updateConversion,
    generateFunnyMessage,
  } = useNotificationFeedback();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState<Partial<EnergyConversionItem>>({
    name: "",
    amount: 100,
    emoji: "🎁",
  });

  const handleAddConversion = () => {
    if (newItem.name && newItem.amount) {
      addConversion({
        id: `custom-${Date.now()}`,
        name: newItem.name,
        amount: newItem.amount,
        emoji: newItem.emoji,
      });
      setNewItem({ name: "", amount: 100, emoji: "🎁" });
      setShowAddForm(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 標題與開關 */}
      <div className="flex items-center justify-between bg-gradient-to-r from-pink-50 to-purple-50 p-6 rounded-lg border border-pink-200">
        <div className="flex items-center gap-4">
          <CuteRabbit expression="excited" size="small" animated />
          <div>
            <h2 className="text-2xl font-bold text-gray-800">🐰 有趣的通知回饋系統</h2>
            <p className="text-sm text-gray-600 mt-1">
              將您的交易績效轉化為趣味成就，讓兔兔帶著消息來報告！
            </p>
          </div>
        </div>
        <Button
          onClick={toggleEnabled}
          className={`px-6 py-2 rounded-lg font-semibold transition-all ${
            settings.enabled
              ? "bg-green-500 hover:bg-green-600 text-white"
              : "bg-gray-300 hover:bg-gray-400 text-white"
          }`}
        >
          {settings.enabled ? "✓ 已啟用" : "未啟用"}
        </Button>
      </div>

      {settings.enabled && (
        <>
          {/* 預覽示例 */}
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-gray-800 mb-4">📊 效果預覽</h3>
            <div className="space-y-3">
              <RabbitMessenger
                message={generateFunnyMessage(250)}
                subMessage="當您賺取 ¥250 時"
                expression="happy"
              />
              <RabbitMessenger
                message="🐰 波動中...兔兔正在吃芒果乾補充體力... (虧損 ¥150)"
                subMessage="當您虧損 ¥150 時"
                expression="eating"
              />
            </div>
          </Card>

          {/* 換算物品列表 */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">💰 能量換算設定</h3>
              <Button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600"
              >
                <Plus size={18} />
                添加物品
              </Button>
            </div>

            {/* 添加新物品表單 */}
            {showAddForm && (
              <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-3">
                <input
                  type="text"
                  placeholder="物品名稱 (例如：便當、香菸)"
                  value={newItem.name || ""}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="多少元 = 1 個該物品"
                    value={newItem.amount || ""}
                    onChange={(e) => setNewItem({ ...newItem, amount: parseInt(e.target.value) })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="表情符號"
                    value={newItem.emoji || ""}
                    onChange={(e) => setNewItem({ ...newItem, emoji: e.target.value })}
                    maxLength={2}
                    className="w-16 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-center"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleAddConversion}
                    className="flex-1 bg-green-500 hover:bg-green-600"
                  >
                    確認
                  </Button>
                  <Button
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 bg-gray-400 hover:bg-gray-500"
                  >
                    取消
                  </Button>
                </div>
              </div>
            )}

            {/* 物品列表 */}
            <div className="space-y-2">
              {settings.conversions.map((conversion) => (
                <div
                  key={conversion.id}
                  className="flex items-center justify-between bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{conversion.emoji}</span>
                    <div>
                      <p className="font-semibold text-gray-800">{conversion.name}</p>
                      <p className="text-sm text-gray-600">¥{conversion.amount} = 1 個</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => removeConversion(conversion.id)}
                    variant="ghost"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          {/* 說明文字 */}
          <Card className="p-4 bg-yellow-50 border-yellow-200">
            <p className="text-sm text-gray-700">
              💡 <strong>提示：</strong>
              當您完成交易時，系統會自動計算您的盈虧，並通過兔兔帶著趣味消息來提醒您。您可以自定義換算物品，讓交易數據更有趣！
            </p>
          </Card>
        </>
      )}

      {!settings.enabled && (
        <Card className="p-6 text-center bg-gray-50">
          <CuteRabbit expression="thinking" size="medium" animated={false} className="mx-auto mb-4" />
          <p className="text-gray-600">
            點擊上方按鈕啟用「有趣的通知回饋系統」，讓兔兔帶著消息來報告您的交易成果！
          </p>
        </Card>
      )}
    </div>
  );
}
