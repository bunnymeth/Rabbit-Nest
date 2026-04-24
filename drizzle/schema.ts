import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// 交易紀錄表
export const trades = mysqlTable("trades", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stockCode: varchar("stockCode", { length: 10 }).notNull(), // 股票代碼
  stockName: varchar("stockName", { length: 50 }).notNull(), // 股票名稱
  tradeType: mysqlEnum("tradeType", ["long", "short"]).notNull(), // 做多或做空
  entryPrice: decimal("entryPrice", { precision: 10, scale: 2 }).notNull(), // 進場價格
  entryTime: timestamp("entryTime").notNull(), // 進場時間
  exitPrice: decimal("exitPrice", { precision: 10, scale: 2 }), // 出場價格
  exitTime: timestamp("exitTime"), // 出場時間
  quantity: int("quantity").notNull(), // 交易數量
  profitLoss: decimal("profitLoss", { precision: 12, scale: 2 }), // 損益
  profitLossPercent: decimal("profitLossPercent", { precision: 8, scale: 4 }), // 損益百分比
  status: mysqlEnum("status", ["open", "closed"]).default("open").notNull(),
  notes: text("notes"), // 交易備註
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Trade = typeof trades.$inferSelect;
export type InsertTrade = typeof trades.$inferInsert;

// 策略信號表
export const strategySignals = mysqlTable("strategy_signals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  stockCode: varchar("stockCode", { length: 10 }).notNull(),
  stockName: varchar("stockName", { length: 50 }).notNull(),
  signalType: mysqlEnum("signalType", ["buy", "sell", "hold", "strong_buy", "strong_sell"]).notNull(),
  confidence: decimal("confidence", { precision: 5, scale: 2 }).notNull(), // 信心度 0-100
  reason: text("reason"), // 信號原因
  strategy: varchar("strategy", { length: 50 }), // 策略名稱
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StrategySignal = typeof strategySignals.$inferSelect;
export type InsertStrategySignal = typeof strategySignals.$inferInsert;

// 日報表
export const dailyReviews = mysqlTable("daily_reviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  reviewDate: timestamp("reviewDate").notNull(), // 檢討日期
  totalTrades: int("totalTrades").default(0), // 當日交易筆數
  winTrades: int("winTrades").default(0), // 獲利筆數
  lossTrades: int("lossTrades").default(0), // 虧損筆數
  totalProfitLoss: decimal("totalProfitLoss", { precision: 12, scale: 2 }).default("0.00"), // 當日總損益
  winRate: decimal("winRate", { precision: 5, scale: 2 }).default("0.00"), // 勝率
  aiReview: text("aiReview"), // AI 檢討報告
  improvements: text("improvements"), // 改善建議
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DailyReview = typeof dailyReviews.$inferSelect;
export type InsertDailyReview = typeof dailyReviews.$inferInsert;

// ArXiv 論文表
export const arxivPapers = mysqlTable("arxiv_papers", {
  id: int("id").autoincrement().primaryKey(),
  arxivId: varchar("arxivId", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  authors: text("authors"), // JSON 格式存儲作者列表
  summary: text("summary"),
  category: varchar("category", { length: 50 }),
  publishedDate: timestamp("publishedDate"),
  pdfUrl: varchar("pdfUrl", { length: 255 }),
  relevanceScore: decimal("relevanceScore", { precision: 5, scale: 2 }), // 相關性評分
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ArxivPaper = typeof arxivPapers.$inferSelect;
export type InsertArxivPaper = typeof arxivPapers.$inferInsert;

// 用戶偏好設定表
export const userPreferences = mysqlTable("user_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  lineNotificationEnabled: boolean("lineNotificationEnabled").default(true),
  lineUserId: varchar("lineUserId", { length: 255 }), // LINE 用戶 ID
  googleSheetsEnabled: boolean("googleSheetsEnabled").default(false),
  googleSheetsUrl: varchar("googleSheetsUrl", { length: 500 }),
  dailyReviewTime: varchar("dailyReviewTime", { length: 10 }).default("16:00"), // 每日檢討時間
  preferredStrategies: text("preferredStrategies"), // JSON 格式存儲偏好策略
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;

// 通知記錄表
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  type: mysqlEnum("type", ["signal", "review", "alert", "info"]).notNull(),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;