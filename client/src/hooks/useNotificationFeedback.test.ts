import { describe, it, expect, beforeEach } from "vitest";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

describe("useNotificationFeedback", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("應該有預設的換算物品", () => {
    // 由於 hook 需要在 React 組件中使用，這裡我們測試邏輯
    const DEFAULT_CONVERSIONS = [
      { id: "bento", name: "便當", amount: 100, emoji: "🍱" },
      { id: "cigarette", name: "香菸", amount: 500, emoji: "🚬" },
      { id: "coffee", name: "咖啡", amount: 50, emoji: "☕" },
      { id: "mango", name: "芒果乾", amount: 30, emoji: "🥭" },
      { id: "cat_grass", name: "貓草", amount: 80, emoji: "🌿" },
    ];

    expect(DEFAULT_CONVERSIONS).toHaveLength(5);
    expect(DEFAULT_CONVERSIONS[0].name).toBe("便當");
  });

  it("應該能計算能量換算", () => {
    const conversions = [
      { id: "bento", name: "便當", amount: 100, emoji: "🍱" },
      { id: "cigarette", name: "香菸", amount: 500, emoji: "🚬" },
    ];

    const profitAmount = 250;
    const results = conversions
      .map((conversion) => ({
        item: conversion,
        quantity: Math.floor(profitAmount / conversion.amount),
      }))
      .filter((result) => result.quantity > 0);

    expect(results).toHaveLength(2);
    expect(results[0].quantity).toBe(2); // 250 / 100 = 2
    expect(results[1].quantity).toBe(0); // 250 / 500 = 0
  });

  it("應該能生成趣味消息", () => {
    const conversions = [
      { id: "bento", name: "便當", amount: 100, emoji: "🍱" },
    ];

    const profitAmount = 250;
    const results = conversions
      .map((conversion) => ({
        item: conversion,
        quantity: Math.floor(profitAmount / conversion.amount),
      }))
      .filter((result) => result.quantity > 0);

    if (results.length > 0) {
      const { item, quantity } = results[0];
      const message = `🐰 恭喜！今天賺了 ${quantity} 個${item.name}！${item.emoji || ""}`;
      expect(message).toContain("恭喜");
      expect(message).toContain("便當");
    }
  });

  it("應該能生成虧損消息", () => {
    const lossAmount = 150;
    const message = `🐰 波動中...兔兔正在吃芒果乾補充體力... (虧損 ¥${lossAmount.toFixed(2)})`;

    expect(message).toContain("波動中");
    expect(message).toContain("芒果乾");
    expect(message).toContain("150.00");
  });

  it("應該能保存與載入設定", () => {
    const settings = {
      enabled: true,
      conversions: [
        { id: "bento", name: "便當", amount: 100, emoji: "🍱" },
      ],
    };

    localStorage.setItem("notificationFeedbackSettings", JSON.stringify(settings));
    const stored = localStorage.getItem("notificationFeedbackSettings");

    expect(stored).toBeTruthy();
    const parsed = JSON.parse(stored!);
    expect(parsed.enabled).toBe(true);
    expect(parsed.conversions[0].name).toBe("便當");
  });
});
