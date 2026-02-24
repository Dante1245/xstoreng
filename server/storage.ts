import { db } from "./db";
import {
  users, trades, walletTransactions, withdrawals, chatMessages, auditLogs, platformRates, gadgetListings, platformWallets, verificationCodes, orders,
  Trade, InsertTrade, Withdrawal, InsertWithdrawal, ChatMessage, InsertChatMessage,
  WalletTransaction, PlatformRate, GadgetListing, InsertGadgetListing, PlatformWallet, InsertPlatformWallet, VerificationCode, Order, InsertOrder
} from "@shared/schema";
import { User } from "@shared/models/auth";
import { eq, desc, and, isNull, gt, sql, inArray } from "drizzle-orm";

export interface IStorage {
  getUsers(): Promise<(User & { role?: string })[]>;
  updateUserRole(id: string, role: string): Promise<User & { role?: string }>;
  getWalletBalance(userId: string): Promise<number>;
  getWalletTransactions(userId: string): Promise<WalletTransaction[]>;
  getTrades(userId?: string): Promise<Trade[]>;
  getTrade(id: number): Promise<Trade | undefined>;
  createTrade(trade: InsertTrade & { userId: string }): Promise<Trade>;
  updateTradeStatus(id: number, status: string, adminOrRepId?: string): Promise<Trade>;
  getWithdrawals(userId?: string): Promise<Withdrawal[]>;
  createWithdrawal(withdrawal: InsertWithdrawal & { userId: string }): Promise<Withdrawal>;
  updateWithdrawalStatus(id: number, status: string, rejectionReason?: string, adminId?: string): Promise<Withdrawal>;
  getTradeMessages(tradeId: number): Promise<ChatMessage[]>;
  createMessage(message: InsertChatMessage & { tradeId: number, senderId: string }): Promise<ChatMessage>;
  getRates(): Promise<PlatformRate[]>;
  updateRate(assetName: string, buyRate: string, sellRate: string, category?: string): Promise<PlatformRate>;
  getAdminStats(): Promise<{ totalVolume: number, pendingWithdrawals: number, activeUsers: number, activeTrades: number }>;
  getGadgetListings(userId?: string): Promise<GadgetListing[]>;
  getGadgetListing(id: number): Promise<GadgetListing | undefined>;
  getGadgetListingsByIds(ids: number[]): Promise<GadgetListing[]>;
  createGadgetListing(listing: InsertGadgetListing & { userId: string }): Promise<GadgetListing>;
  updateGadgetListingStatus(id: number, status: string): Promise<GadgetListing>;
  updateGadgetListing(id: number, data: Partial<InsertGadgetListing> & { status?: string }): Promise<GadgetListing>;
  adminCreditWallet(userId: string, amount: string, description: string, adminId: string): Promise<WalletTransaction>;
  debitWallet(userId: string, amount: string, description: string): Promise<WalletTransaction>;
  getPlatformWallets(): Promise<PlatformWallet[]>;
  createPlatformWallet(wallet: InsertPlatformWallet): Promise<PlatformWallet>;
  updatePlatformWallet(id: number, data: Partial<InsertPlatformWallet>): Promise<PlatformWallet>;
  deletePlatformWallet(id: number): Promise<void>;
  getUserProfile(id: string): Promise<User | undefined>;
  updateUserProfile(id: string, data: Partial<{
    firstName: string; lastName: string; username: string;
    phoneNumber: string; email: string; nationality: string; profilePhoto: string;
  }>): Promise<User>;
  createVerificationCode(userId: string, channel: string, destination: string, code: string, expiresAt: Date): Promise<VerificationCode>;
  getValidVerificationCode(userId: string, channel: string, code: string): Promise<VerificationCode | undefined>;
  consumeVerificationCode(id: number): Promise<void>;
  setEmailVerified(userId: string): Promise<void>;
  setPhoneVerified(userId: string): Promise<void>;
  isUsernameTaken(username: string, excludeUserId?: string): Promise<boolean>;
  createOrder(order: InsertOrder & { userId: string }): Promise<Order>;
  getOrders(userId?: string): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  updateOrderPayment(id: number, data: { paymentMethod?: string; paymentStatus?: string; paystackReference?: string; status?: string }): Promise<Order>;
}

export class DatabaseStorage implements IStorage {
  async getUsers() {
    return await db.select().from(users).orderBy(desc(users.createdAt)) as (User & { role?: string })[];
  }

  async updateUserRole(id: string, role: string) {
    const [user] = await db.update(users as any).set({ role }).where(eq(users.id, id)).returning();
    return user as (User & { role?: string });
  }

  async getWalletBalance(userId: string) {
    const result = await db.execute(sql`
      SELECT COALESCE(SUM(CASE WHEN type = 'credit' THEN CAST(amount AS NUMERIC) ELSE -CAST(amount AS NUMERIC) END), 0) as balance
      FROM wallet_transactions WHERE user_id = ${userId}
    `);
    return parseFloat(String(result.rows?.[0]?.balance ?? "0"));
  }

  async getWalletTransactions(userId: string) {
    return await db.select().from(walletTransactions)
      .where(eq(walletTransactions.userId, userId))
      .orderBy(desc(walletTransactions.createdAt));
  }

  async getTrades(userId?: string) {
    if (userId) {
      return await db.select().from(trades).where(eq(trades.userId, userId)).orderBy(desc(trades.createdAt));
    }
    return await db.select().from(trades).orderBy(desc(trades.createdAt));
  }

  async getTrade(id: number) {
    const [trade] = await db.select().from(trades).where(eq(trades.id, id));
    return trade;
  }

  async createTrade(trade: InsertTrade & { userId: string }) {
    const [newTrade] = await db.insert(trades).values(trade).returning();
    return newTrade;
  }

  async updateTradeStatus(id: number, status: string, adminOrRepId?: string) {
    return await db.transaction(async (tx) => {
      const [updated] = await tx.update(trades).set({ status, updatedAt: new Date() }).where(eq(trades.id, id)).returning();
      
      if (status === 'approved') {
        await tx.insert(walletTransactions).values({
          userId: updated.userId,
          type: 'credit',
          amount: updated.ngnAmount.toString(),
          referenceId: `trade_${updated.id}`,
          description: `Trade ${updated.id} approved for ${updated.assetName}`,
          status: 'completed'
        });
      }
      
      if (adminOrRepId) {
        await tx.insert(auditLogs).values({
          adminId: adminOrRepId,
          action: 'update_trade_status',
          details: { tradeId: id, status }
        });
      }
      
      return updated;
    });
  }

  async getWithdrawals(userId?: string) {
    if (userId) {
      return await db.select().from(withdrawals).where(eq(withdrawals.userId, userId)).orderBy(desc(withdrawals.createdAt));
    }
    return await db.select().from(withdrawals).orderBy(desc(withdrawals.createdAt));
  }

  async createWithdrawal(withdrawal: InsertWithdrawal & { userId: string }) {
    return await db.transaction(async (tx) => {
      const balanceResult = await tx.execute(sql`
        SELECT COALESCE(SUM(CASE WHEN type = 'credit' THEN CAST(amount AS NUMERIC) ELSE -CAST(amount AS NUMERIC) END), 0) as balance
        FROM wallet_transactions
        WHERE user_id = ${withdrawal.userId}
        FOR UPDATE
      `);
      const balance = parseFloat(String(balanceResult.rows?.[0]?.balance ?? "0"));
      const reqAmount = parseFloat(withdrawal.amount.toString());
      if (balance < reqAmount) {
        throw new Error("Insufficient balance");
      }

      const [newWithdrawal] = await tx.insert(withdrawals).values(withdrawal).returning();
      
      await tx.insert(walletTransactions).values({
        userId: newWithdrawal.userId,
        type: 'debit',
        amount: newWithdrawal.amount.toString(),
        referenceId: `with_${newWithdrawal.id}`,
        description: `Withdrawal request ${newWithdrawal.id}`,
        status: 'pending'
      });
      
      return newWithdrawal;
    });
  }

  async updateWithdrawalStatus(id: number, status: string, rejectionReason?: string, adminId?: string) {
    return await db.transaction(async (tx) => {
      const [updated] = await tx.update(withdrawals).set({ status, rejectionReason, updatedAt: new Date() }).where(eq(withdrawals.id, id)).returning();
      
      if (status === 'rejected') {
        await tx.insert(walletTransactions).values({
          userId: updated.userId,
          type: 'credit',
          amount: updated.amount.toString(),
          referenceId: `with_refund_${updated.id}`,
          description: `Refund for rejected withdrawal ${updated.id}`,
          status: 'completed'
        });
      } else if (status === 'paid') {
        await tx.update(walletTransactions).set({ status: 'completed' })
          .where(and(eq(walletTransactions.referenceId, `with_${updated.id}`), eq(walletTransactions.type, 'debit')));
      }
      
      if (adminId) {
        await tx.insert(auditLogs).values({
          adminId,
          action: 'update_withdrawal_status',
          details: { withdrawalId: id, status, rejectionReason }
        });
      }
      
      return updated;
    });
  }

  async getTradeMessages(tradeId: number) {
    return await db.select().from(chatMessages).where(eq(chatMessages.tradeId, tradeId)).orderBy(chatMessages.createdAt);
  }

  async createMessage(message: InsertChatMessage & { tradeId: number, senderId: string }) {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    return newMessage;
  }

  async getRates() {
    return await db.select().from(platformRates);
  }

  async updateRate(assetName: string, buyRate: string, sellRate: string, category?: string) {
    const values: any = { assetName, buyRate, sellRate };
    if (category) values.category = category;
    const [rate] = await db.insert(platformRates)
      .values(values)
      .onConflictDoUpdate({
        target: platformRates.assetName,
        set: { buyRate, sellRate, updatedAt: new Date(), ...(category ? { category } : {}) }
      })
      .returning();
    return rate;
  }

  async getAdminStats() {
    const [volumeResult, pendingResult, usersResult, activeResult] = await Promise.all([
      db.execute(sql`SELECT COALESCE(SUM(CAST(ngn_amount AS NUMERIC)), 0) as total FROM trades WHERE status IN ('completed', 'approved')`),
      db.execute(sql`SELECT COUNT(*)::int as count FROM withdrawals WHERE status = 'pending'`),
      db.execute(sql`SELECT COUNT(*)::int as count FROM users`),
      db.execute(sql`SELECT COUNT(*)::int as count FROM trades WHERE status IN ('pending', 'reviewing', 'verified')`),
    ]);
    return {
      totalVolume: parseFloat(String(volumeResult.rows?.[0]?.total ?? "0")),
      pendingWithdrawals: parseInt(String(pendingResult.rows?.[0]?.count ?? "0")),
      activeUsers: parseInt(String(usersResult.rows?.[0]?.count ?? "0")),
      activeTrades: parseInt(String(activeResult.rows?.[0]?.count ?? "0")),
    };
  }

  async getGadgetListings(userId?: string) {
    if (userId) {
      return await db.select().from(gadgetListings).where(eq(gadgetListings.userId, userId)).orderBy(desc(gadgetListings.createdAt));
    }
    return await db.select().from(gadgetListings).orderBy(desc(gadgetListings.createdAt));
  }

  async getGadgetListing(id: number) {
    const [listing] = await db.select().from(gadgetListings).where(eq(gadgetListings.id, id));
    return listing;
  }

  async getGadgetListingsByIds(ids: number[]) {
    if (ids.length === 0) return [];
    return await db.select().from(gadgetListings).where(inArray(gadgetListings.id, ids));
  }

  async createGadgetListing(listing: InsertGadgetListing & { userId: string }) {
    const [newListing] = await db.insert(gadgetListings).values(listing).returning();
    return newListing;
  }

  async updateGadgetListingStatus(id: number, status: string) {
    const [updated] = await db.update(gadgetListings).set({ status, updatedAt: new Date() }).where(eq(gadgetListings.id, id)).returning();
    return updated;
  }

  async updateGadgetListing(id: number, data: Partial<InsertGadgetListing> & { status?: string }) {
    const [updated] = await db.update(gadgetListings).set({ ...data, updatedAt: new Date() }).where(eq(gadgetListings.id, id)).returning();
    return updated;
  }

  async adminCreditWallet(userId: string, amount: string, description: string, adminId: string) {
    return await db.transaction(async (tx) => {
      const [walletTx] = await tx.insert(walletTransactions).values({
        userId,
        type: 'credit',
        amount,
        referenceId: `admin_credit_${Date.now()}`,
        description,
        status: 'completed'
      }).returning();

      await tx.insert(auditLogs).values({
        adminId,
        action: 'admin_credit_wallet',
        details: { userId, amount, description }
      });

      return walletTx;
    });
  }
  async debitWallet(userId: string, amount: string, description: string) {
    return await db.transaction(async (tx) => {
      const balanceResult = await tx.execute(sql`
        SELECT COALESCE(SUM(CASE WHEN type = 'credit' THEN CAST(amount AS NUMERIC) ELSE -CAST(amount AS NUMERIC) END), 0) as balance
        FROM wallet_transactions
        WHERE user_id = ${userId}
        FOR UPDATE
      `);
      const balance = parseFloat(String(balanceResult.rows?.[0]?.balance ?? "0"));
      const reqAmount = parseFloat(amount);
      if (balance < reqAmount) {
        throw new Error("Insufficient balance");
      }

      const [walletTx] = await tx.insert(walletTransactions).values({
        userId,
        type: 'debit',
        amount,
        referenceId: `purchase_${Date.now()}`,
        description,
        status: 'completed'
      }).returning();
      return walletTx;
    });
  }

  async getPlatformWallets() {
    return await db.select().from(platformWallets).orderBy(desc(platformWallets.createdAt));
  }

  async createPlatformWallet(wallet: InsertPlatformWallet) {
    const [newWallet] = await db.insert(platformWallets).values(wallet).returning();
    return newWallet;
  }

  async updatePlatformWallet(id: number, data: Partial<InsertPlatformWallet>) {
    const [updated] = await db.update(platformWallets).set({ ...data, updatedAt: new Date() }).where(eq(platformWallets.id, id)).returning();
    return updated;
  }

  async deletePlatformWallet(id: number) {
    await db.delete(platformWallets).where(eq(platformWallets.id, id));
  }

  async getUserProfile(id: string) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUserProfile(id: string, data: Partial<{
    firstName: string; lastName: string; username: string;
    phoneNumber: string; email: string; nationality: string; profilePhoto: string;
  }>) {
    const updateData: any = { ...data, updatedAt: new Date() };
    const [updated] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    return updated;
  }

  async createVerificationCode(userId: string, channel: string, destination: string, code: string, expiresAt: Date) {
    const [vc] = await db.insert(verificationCodes).values({
      userId, channel, destination, code, expiresAt
    }).returning();
    return vc;
  }

  async getValidVerificationCode(userId: string, channel: string, code: string) {
    const [vc] = await db.select().from(verificationCodes)
      .where(and(
        eq(verificationCodes.userId, userId),
        eq(verificationCodes.channel, channel),
        eq(verificationCodes.code, code),
        isNull(verificationCodes.consumedAt),
        gt(verificationCodes.expiresAt, new Date())
      ));
    return vc;
  }

  async consumeVerificationCode(id: number) {
    await db.update(verificationCodes).set({ consumedAt: new Date() }).where(eq(verificationCodes.id, id));
  }

  async setEmailVerified(userId: string) {
    await db.update(users).set({ emailVerified: true, updatedAt: new Date() } as any).where(eq(users.id, userId));
  }

  async setPhoneVerified(userId: string) {
    await db.update(users).set({ phoneVerified: true, updatedAt: new Date() } as any).where(eq(users.id, userId));
  }

  async isUsernameTaken(username: string, excludeUserId?: string) {
    const results = await db.select().from(users).where(eq(users.username, username));
    if (excludeUserId) {
      return results.some(u => u.id !== excludeUserId);
    }
    return results.length > 0;
  }

  async createOrder(order: InsertOrder & { userId: string }) {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async getOrders(userId?: string) {
    if (userId) {
      return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    }
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: number) {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async updateOrderPayment(id: number, data: { paymentMethod?: string; paymentStatus?: string; paystackReference?: string; status?: string }) {
    const [updated] = await db.update(orders).set({ ...data, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
