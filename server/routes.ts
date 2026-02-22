import type { Express } from "express";
import { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { isAuthenticated, setupAuth, registerAuthRoutes, authStorage } from "./replit_integrations/auth";
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`)
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()));
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.use("/uploads", (await import("express")).default.static(uploadDir));

  app.post("/api/upload", isAuthenticated, upload.array("images", 5), (req: any, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }
    const urls = req.files.map((f: any) => `/uploads/${f.filename}`);
    res.json({ urls });
  });

  const loadUserRole = async (req: any, res: any, next: any) => {
    try {
      const userId = req.user?.claims?.sub;
      if (userId) {
        const dbUser = await authStorage.getUser(userId);
        req.user.role = dbUser?.role || 'customer';
      }
      next();
    } catch (e) {
      next();
    }
  };

  app.use("/api", (req: any, res, next) => {
    if (req.path.startsWith("/login") || req.path.startsWith("/callback") || req.path.startsWith("/logout")) return next();
    if (!req.user) return next();
    loadUserRole(req, res, next);
  });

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
        await storage.updateRate('BTC', '1500', '1550', 'crypto');
        await storage.updateRate('ETH', '1500', '1540', 'crypto');
        await storage.updateRate('USDT', '1500', '1550', 'crypto');
        await storage.updateRate('Amazon', '1200', '1300', 'gift_card');
        await storage.updateRate('iTunes', '1000', '1100', 'gift_card');
        await storage.updateRate('Steam', '900', '1000', 'gift_card');
        await storage.updateRate('Google Play', '800', '900', 'gift_card');
        await storage.updateRate('iPhone', '1400', '1500', 'gadget');
        await storage.updateRate('MacBook', '1350', '1450', 'gadget');
        await storage.updateRate('iPad', '1300', '1400', 'gadget');
        await storage.updateRate('Samsung', '1100', '1200', 'gadget');
        await storage.updateRate('AirPods', '1250', '1350', 'gadget');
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
      const user = await storage.updateUserRole(req.params.id as string, role);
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

  app.get(api.gadgets.list.path, async (req, res) => {
    const listings = await storage.getGadgetListings();
    res.json(listings.filter(l => l.status === 'active'));
  });

  app.get(api.gadgets.myListings.path, isAuthenticated, async (req: any, res) => {
    const listings = await storage.getGadgetListings(req.user.claims.sub);
    res.json(listings);
  });

  app.get(api.gadgets.get.path, async (req, res) => {
    const listing = await storage.getGadgetListing(Number(req.params.id));
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  });

  app.post(api.gadgets.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.gadgets.create.input.parse(req.body);
      const listing = await storage.createGadgetListing({
        ...input,
        userId: req.user.claims.sub
      });
      res.status(201).json(listing);
    } catch (e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.patch(api.gadgets.updateStatus.path, isAuthenticated, async (req: any, res) => {
    try {
      const { status } = api.gadgets.updateStatus.input.parse(req.body);
      const listing = await storage.getGadgetListing(Number(req.params.id));
      if (!listing) return res.status(404).json({ message: "Not found" });
      if (listing.userId !== req.user.claims.sub && (req.user.role || 'customer') !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateGadgetListingStatus(Number(req.params.id), status);
      res.json(updated);
    } catch (e) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.gadgets.adminList.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    const listings = await storage.getGadgetListings();
    res.json(listings);
  });

  app.put(api.gadgets.update.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const input = api.gadgets.update.input.parse(req.body);
      const listing = await storage.getGadgetListing(Number(req.params.id));
      if (!listing) return res.status(404).json({ message: "Not found" });
      const updated = await storage.updateGadgetListing(Number(req.params.id), input);
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.post(api.admin.creditWallet.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const input = api.admin.creditWallet.input.parse(req.body);
      const tx = await storage.adminCreditWallet(input.userId, input.amount, input.description, req.user.claims.sub);
      res.json(tx);
    } catch (e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.get(api.platformWallets.list.path, async (req, res) => {
    const wallets = await storage.getPlatformWallets();
    res.json(wallets.filter(w => w.isActive));
  });

  app.get(api.platformWallets.adminList.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    const wallets = await storage.getPlatformWallets();
    res.json(wallets);
  });

  app.post(api.platformWallets.create.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const input = api.platformWallets.create.input.parse(req.body);
      const wallet = await storage.createPlatformWallet(input);
      res.status(201).json(wallet);
    } catch (e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.put(api.platformWallets.update.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const input = api.platformWallets.update.input.parse(req.body);
      const wallet = await storage.updatePlatformWallet(Number(req.params.id), input);
      res.json(wallet);
    } catch (e: any) { res.status(400).json({ message: "Invalid input", error: e.errors }); }
  });

  app.delete(api.platformWallets.delete.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      await storage.deletePlatformWallet(Number(req.params.id));
      res.json({ success: true });
    } catch (e: any) { res.status(400).json({ message: "Failed to delete" }); }
  });

  return httpServer;
}
