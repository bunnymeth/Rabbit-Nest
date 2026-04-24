/**
 * n8n Automation Service
 * Handles integration with n8n for LINE notifications and Google Sheets sync
 */

interface LineNotificationPayload {
  symbol: string;
  action: "BUY" | "SELL" | "ALERT";
  price: number;
  confidence: number;
  message: string;
}

interface GoogleSheetsPayload {
  date: string;
  totalTrades: number;
  winRate: number;
  totalProfit: number;
  trades: Array<{
    symbol: string;
    entryPrice: number;
    exitPrice: number;
    profit: number;
  }>;
}

/**
 * Send LINE notification via n8n webhook
 */
export async function sendLineNotification(
  payload: LineNotificationPayload
): Promise<{ success: boolean; messageId?: string }> {
  try {
    const webhookUrl = process.env.N8N_LINE_WEBHOOK_URL;
    if (!webhookUrl) {
      console.warn("[Automation] N8N LINE webhook URL not configured");
      return { success: false };
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        symbol: payload.symbol,
        action: payload.action,
        price: payload.price,
        confidence: payload.confidence,
        message: payload.message,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      console.error("[Automation] LINE notification failed:", response.statusText);
      return { success: false };
    }

    return { success: true, messageId: `line-${Date.now()}` };
  } catch (error) {
    console.error("[Automation] Error sending LINE notification:", error);
    return { success: false };
  }
}

/**
 * Sync daily performance to Google Sheets via n8n
 */
export async function syncToGoogleSheets(
  payload: GoogleSheetsPayload
): Promise<{ success: boolean; sheetId?: string }> {
  try {
    const webhookUrl = process.env.N8N_SHEETS_WEBHOOK_URL;
    if (!webhookUrl) {
      console.warn("[Automation] N8N Google Sheets webhook URL not configured");
      return { success: false };
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        date: payload.date,
        totalTrades: payload.totalTrades,
        winRate: payload.winRate,
        totalProfit: payload.totalProfit,
        trades: payload.trades,
        syncTime: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      console.error("[Automation] Google Sheets sync failed:", response.statusText);
      return { success: false };
    }

    return { success: true, sheetId: `sheets-${Date.now()}` };
  } catch (error) {
    console.error("[Automation] Error syncing to Google Sheets:", error);
    return { success: false };
  }
}

/**
 * Send trading signal notification
 */
export async function notifyTradingSignal(
  symbol: string,
  action: "BUY" | "SELL",
  confidence: number,
  reason: string
): Promise<{ success: boolean }> {
  return sendLineNotification({
    symbol,
    action,
    price: 0, // Price would be fetched from market data
    confidence,
    message: `${action === "BUY" ? "買入" : "賣出"}信號：${symbol}，信心度 ${(confidence * 100).toFixed(1)}%。原因：${reason}`,
  });
}

/**
 * Send daily performance report
 */
export async function sendDailyReport(
  date: string,
  stats: {
    totalTrades: number;
    winRate: number;
    totalProfit: number;
    bestTrade: { symbol: string; profit: number };
    worstTrade: { symbol: string; profit: number };
  }
): Promise<{ success: boolean }> {
  const message = `
📊 每日績效報告 - ${date}
━━━━━━━━━━━━━━━━━━━━━━
📈 總交易數：${stats.totalTrades}
🎯 勝率：${(stats.winRate * 100).toFixed(1)}%
💰 總獲利：$${stats.totalProfit.toFixed(2)}
🏆 最佳交易：${stats.bestTrade.symbol} (+$${stats.bestTrade.profit.toFixed(2)})
📉 最差交易：${stats.worstTrade.symbol} (-$${Math.abs(stats.worstTrade.profit).toFixed(2)})
  `.trim();

  return sendLineNotification({
    symbol: "DAILY_REPORT",
    action: "ALERT",
    price: stats.totalProfit,
    confidence: stats.winRate,
    message,
  });
}
