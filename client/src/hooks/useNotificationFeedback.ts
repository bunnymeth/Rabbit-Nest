import { useState, useEffect } from "react";

export interface EnergyConversionItem {
  id: string;
  name: string;
  amount: number; // 多少元 = 1 個該物品
  emoji?: string;
}

export interface NotificationFeedbackSettings {
  enabled: boolean;
  conversions: EnergyConversionItem[];
}

const STORAGE_KEY = "notificationFeedbackSettings";

const DEFAULT_CONVERSIONS: EnergyConversionItem[] = [
  { id: "bento", name: "便當", amount: 100, emoji: "🍱" },
  { id: "cigarette", name: "香菸", amount: 500, emoji: "🚬" },
  { id: "coffee", name: "咖啡", amount: 50, emoji: "☕" },
  { id: "mango", name: "芒果乾", amount: 30, emoji: "🥭" },
  { id: "cat_grass", name: "貓草", amount: 80, emoji: "🌿" },
];

/**
 * 管理通知回饋系統的設定與邏輯
 */
export function useNotificationFeedback() {
  const [settings, setSettings] = useState<NotificationFeedbackSettings>({
    enabled: false,
    conversions: DEFAULT_CONVERSIONS,
  });

  // 從 localStorage 載入設定
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setSettings(parsed);
      } catch (error) {
        console.error("Failed to parse notification feedback settings:", error);
      }
    }
  }, []);

  // 保存設定到 localStorage
  const saveSettings = (newSettings: NotificationFeedbackSettings) => {
    setSettings(newSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
  };

  // 切換啟用/禁用
  const toggleEnabled = () => {
    saveSettings({
      ...settings,
      enabled: !settings.enabled,
    });
  };

  // 添加自定義換算物品
  const addConversion = (item: EnergyConversionItem) => {
    saveSettings({
      ...settings,
      conversions: [...settings.conversions, item],
    });
  };

  // 移除換算物品
  const removeConversion = (id: string) => {
    saveSettings({
      ...settings,
      conversions: settings.conversions.filter((c) => c.id !== id),
    });
  };

  // 更新換算物品
  const updateConversion = (id: string, updates: Partial<EnergyConversionItem>) => {
    saveSettings({
      ...settings,
      conversions: settings.conversions.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    });
  };

  // 計算能量換算結果
  const convertProfit = (profitAmount: number): { item: EnergyConversionItem; quantity: number }[] => {
    if (!settings.enabled || profitAmount <= 0) return [];

    return settings.conversions
      .map((conversion) => ({
        item: conversion,
        quantity: Math.floor(profitAmount / conversion.amount),
      }))
      .filter((result) => result.quantity > 0);
  };

  // 生成趣味消息
  const generateFunnyMessage = (profitAmount: number): string => {
    if (!settings.enabled) {
      return `今天賺了 ¥${profitAmount.toFixed(2)}`;
    }

    const conversions = convertProfit(profitAmount);
    if (conversions.length === 0) {
      return `今天賺了 ¥${profitAmount.toFixed(2)}`;
    }

    // 選擇第一個換算結果
    const { item, quantity } = conversions[0];
    return `🐰 恭喜！今天賺了 ${quantity} 個${item.name}！${item.emoji || ""}`;
  };

  // 生成虧損消息
  const generateLossMessage = (lossAmount: number): string => {
    if (!settings.enabled) {
      return `今天虧了 ¥${lossAmount.toFixed(2)}`;
    }

    return `🐰 波動中...兔兔正在吃芒果乾補充體力... (虧損 ¥${lossAmount.toFixed(2)})`;
  };

  return {
    settings,
    toggleEnabled,
    addConversion,
    removeConversion,
    updateConversion,
    convertProfit,
    generateFunnyMessage,
    generateLossMessage,
  };
}
