import type { Express } from "express";
import { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { isAuthenticated, setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  const checkRole = (roles: string[]) => {
    return (req: any, res: any, next: any) => {
      const userRole = req.user?.role || 'customer';
      if (!roles.includes(userRole)) {
        return res.status(403).json({ message: "Forbidden: insufficient role" });
      }
      next();
    };
  };

  setTimeout(async () => {
    try {
      const rates = await storage.getRates();
      if (rates.length === 0) {
        await storage.updateRate('BTC', '1500000', '1550000');
        await storage.updateRate('USDT', '1500', '1550');
        await storage.updateRate('Amazon', '1200', '1300');
        await storage.updateRate('iTunes', '1000', '1100');
        await storage.updateRate('iPhone 15 Pro', '1200000', '1300000');
        await storage.updateRate('MacBook Pro M3', '1800000', '1950000');
        console.log("Seeded platform rates including gadgets");
      }
    } catch (e) { console.error("Seed error", e); }
  }, 1000);
  
  app.get(api.users.list.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    const allUsers = await storage.getUsers();
    res.json(allUsers);
  });
  
  app.patch(api.users.updateRole.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    try {
      const { role } = api.users.updateRole.input.parse(req.body);
      const user = await storage.updateUserRole(req.params.id, role);
      res.json(user);
    } catch(e) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.wallet.balance.path, isAuthenticated, async (req: any, res) => {
    const balance = await storage.getWalletBalance(req.user.claims.sub);
    res.json({ balance });
  });

  app.get(api.wallet.transactions.path, isAuthenticated, async (req: any, res) => {
    const txs = await storage.getWalletTransactions(req.user.claims.sub);
    res.json(txs);
  });

  app.get(api.trades.list.path, isAuthenticated, async (req: any, res) => {
    const role = req.user.role || 'customer';
    if (role === 'customer') {
      const userTrades = await storage.getTrades(req.user.claims.sub);
      res.json(userTrades);
    } else {
      const allTrades = await storage.getTrades();
      res.json(allTrades);
    }
  });

  app.get(api.trades.get.path, isAuthenticated, async (req: any, res) => {
    const trade = await storage.getTrade(Number(req.params.id));
    if (!trade) return res.status(404).json({ message: "Trade not found" });
    
    if ((req.user.role || 'customer') === 'customer' && trade.userId !== req.user.claims.sub) {
      return res.status(403).json({ message: "Forbidden" });
    }
    res.json(trade);
  });

  app.post(api.trades.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const inputSchema = api.trades.create.input.extend({
        amount: z.coerce.number().or(z.string()),
        ngnAmount: z.coerce.number().or(z.string()),
      });
      const input = inputSchema.parse(req.body);
      const trade = await storage.createTrade({
        ...input,
        amount: input.amount.toString(),
        ngnAmount: input.ngnAmount.toString(),
        userId: req.user.claims.sub
      });
      res.status(201).json(trade);
    } catch(e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.patch(api.trades.updateStatus.path, isAuthenticated, checkRole(['admin', 'sales_rep']), async (req: any, res) => {
    try {
      const { status } = api.trades.updateStatus.input.parse(req.body);
      const trade = await storage.updateTradeStatus(Number(req.params.id), status, req.user.claims.sub);
      res.json(trade);
    } catch(e) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.withdrawals.list.path, isAuthenticated, async (req: any, res) => {
    const role = req.user.role || 'customer';
    if (role === 'customer') {
      const userWithdrawals = await storage.getWithdrawals(req.user.claims.sub);
      res.json(userWithdrawals);
    } else {
      const allWithdrawals = await storage.getWithdrawals();
      res.json(allWithdrawals);
    }
  });

  app.post(api.withdrawals.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const inputSchema = api.withdrawals.create.input.extend({
        amount: z.coerce.number().or(z.string()),
      });
      const input = inputSchema.parse(req.body);
      
      const balance = await storage.getWalletBalance(req.user.claims.sub);
      if (balance < parseFloat(input.amount.toString())) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      const withdrawal = await storage.createWithdrawal({
        ...input,
        amount: input.amount.toString(),
        userId: req.user.claims.sub
      });
      res.status(201).json(withdrawal);
    } catch(e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.patch(api.withdrawals.updateStatus.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const { status, rejectionReason } = api.withdrawals.updateStatus.input.parse(req.body);
      const withdrawal = await storage.updateWithdrawalStatus(Number(req.params.id), status, rejectionReason, req.user.claims.sub);
      res.json(withdrawal);
    } catch(e) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.chat.list.path, isAuthenticated, async (req: any, res) => {
    const messages = await storage.getTradeMessages(Number(req.params.id));
    res.json(messages);
  });

  app.post(api.chat.send.path, isAuthenticated, async (req: any, res) => {
    try {
      const { content } = api.chat.send.input.parse(req.body);
      const message = await storage.createMessage({
        tradeId: Number(req.params.id),
        senderId: req.user.claims.sub,
        content
      });
      res.status(201).json(message);
    } catch(e) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.rates.list.path, async (req, res) => {
    const rates = await storage.getRates();
    res.json(rates);
  });

  app.put(api.rates.update.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const inputSchema = api.rates.update.input.extend({
        buyRate: z.coerce.number().or(z.string()),
        sellRate: z.coerce.number().or(z.string()),
      });
      const input = inputSchema.parse(req.body);
      const rate = await storage.updateRate(req.params.assetName, input.buyRate.toString(), input.sellRate.toString());
      res.json(rate);
    } catch(e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.get(api.admin.stats.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    const stats = await storage.getAdminStats();
    res.json(stats);
  });

  return httpServer;
}
