import { pgTable, text, serial, integer, boolean, timestamp, numeric, varchar, jsonb } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

export const TRADE_STATUSES = ["pending", "reviewing", "verified", "approved", "rejected", "completed"] as const;
export const WITHDRAWAL_STATUSES = ["pending", "approved", "paid", "rejected"] as const;
export const ASSET_CATEGORIES = ["crypto", "gift_card", "gadget"] as const;

export const walletTransactions = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  amount: numeric("amount").notNull(),
  referenceId: varchar("reference_id"),
  description: text("description").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("completed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const CARD_FORMATS = ["ecode", "physical"] as const;

export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  assetType: varchar("asset_type").notNull(),
  assetName: varchar("asset_name").notNull(),
  cardFormat: varchar("card_format", { length: 20 }),
  amount: numeric("amount").notNull(),
  ngnAmount: numeric("ngn_amount").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  proofUrl: text("proof_url").notNull(),
  assignedTo: varchar("assigned_to"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const withdrawals = pgTable("withdrawals", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  amount: numeric("amount").notNull(),
  payoutMethod: varchar("payout_method").notNull(),
  bankDetails: jsonb("bank_details"), 
  cryptoAddress: varchar("crypto_address"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  tradeId: integer("trade_id").notNull(),
  senderId: varchar("sender_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  adminId: varchar("admin_id").notNull(),
  action: text("action").notNull(),
  details: jsonb("details").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const platformRates = pgTable("platform_rates", {
  id: serial("id").primaryKey(),
  assetName: varchar("asset_name").notNull().unique(),
  category: varchar("category", { length: 20 }).notNull().default("crypto"),
  buyRate: numeric("buy_rate").notNull(),
  sellRate: numeric("sell_rate").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const GADGET_CONDITIONS = ["brand_new", "like_new", "good", "fair"] as const;
export const GADGET_LISTING_STATUSES = ["active", "sold", "pending", "rejected"] as const;

export const gadgetListings = pgTable("gadget_listings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  brand: varchar("brand", { length: 50 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  condition: varchar("condition", { length: 20 }).notNull(),
  storage: varchar("storage", { length: 50 }),
  color: varchar("color", { length: 50 }),
  price: numeric("price").notNull(),
  description: text("description"),
  features: text("features").array(),
  images: text("images").array().notNull(),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const platformWallets = pgTable("platform_wallets", {
  id: serial("id").primaryKey(),
  network: varchar("network", { length: 50 }).notNull(),
  walletAddress: text("wallet_address").notNull(),
  label: varchar("label", { length: 100 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"] as const;
export const PAYMENT_METHODS = ["wallet", "paystack_card", "paystack_transfer"] as const;

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  items: jsonb("items").notNull(),
  totalAmount: numeric("total_amount").notNull(),
  paymentMethod: varchar("payment_method", { length: 30 }),
  paymentStatus: varchar("payment_status", { length: 20 }).notNull().default("pending"),
  paystackReference: varchar("paystack_reference"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  deliveryFullName: varchar("delivery_full_name", { length: 200 }).notNull(),
  deliveryPhone: varchar("delivery_phone", { length: 30 }).notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryCity: varchar("delivery_city", { length: 100 }).notNull(),
  deliveryState: varchar("delivery_state", { length: 100 }).notNull(),
  deliveryNotes: text("delivery_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const verificationCodes = pgTable("verification_codes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  channel: varchar("channel", { length: 10 }).notNull(), // 'email' or 'phone'
  destination: varchar("destination").notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  consumedAt: timestamp("consumed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type VerificationCode = typeof verificationCodes.$inferSelect;

export const insertPlatformWalletSchema = createInsertSchema(platformWallets).omit({ id: true, createdAt: true, updatedAt: true });
export type PlatformWallet = typeof platformWallets.$inferSelect;
export type InsertPlatformWallet = z.infer<typeof insertPlatformWalletSchema>;

export const tradesRelations = relations(trades, ({ many }) => ({
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  trade: one(trades, {
    fields: [chatMessages.tradeId],
    references: [trades.id],
  }),
}));

export const insertTradeSchema = createInsertSchema(trades).omit({ id: true, createdAt: true, updatedAt: true, assignedTo: true, status: true });
export type Trade = typeof trades.$inferSelect;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type UpdateTradeRequest = Partial<Trade>;

export const insertWithdrawalSchema = createInsertSchema(withdrawals).omit({ id: true, createdAt: true, updatedAt: true, status: true, rejectionReason: true });
export type Withdrawal = typeof withdrawals.$inferSelect;
export type InsertWithdrawal = z.infer<typeof insertWithdrawalSchema>;
export type UpdateWithdrawalRequest = Partial<Withdrawal>;

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({ id: true, createdAt: true, senderId: true });
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export const insertGadgetListingSchema = createInsertSchema(gadgetListings).omit({ id: true, createdAt: true, updatedAt: true, status: true });
export type GadgetListing = typeof gadgetListings.$inferSelect;
export type InsertGadgetListing = z.infer<typeof insertGadgetListingSchema>;

export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true, status: true, paymentStatus: true, paystackReference: true });
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type PlatformRate = typeof platformRates.$inferSelect;
export const updatePlatformRateSchema = createInsertSchema(platformRates).omit({ id: true, updatedAt: true });
