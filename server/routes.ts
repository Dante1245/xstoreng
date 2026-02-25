import type { Express } from "express";
import { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { isAuthenticated, setupAuth, registerAuthRoutes, authStorage } from "./replit_integrations/auth";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { generateVerificationCode, sendEmailVerificationCode, sendSMSVerificationCode } from "./email";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;
      cb(null, safeName);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new Error("Invalid file type. Only JPG, PNG, and WebP are allowed."));
    }
    cb(null, true);
  }
});

function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim();
}

function validatePositiveNumber(value: string | number, fieldName: string): number {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num) || num <= 0 || !isFinite(num)) {
    throw new Error(`${fieldName} must be a positive number`);
  }
  if (num > 999999999) {
    throw new Error(`${fieldName} exceeds maximum allowed value`);
  }
  return num;
}

function validateId(id: string): number {
  const num = parseInt(id, 10);
  if (isNaN(num) || num <= 0 || !Number.isInteger(num)) {
    throw new Error("Invalid ID");
  }
  return num;
}

async function ensureIndexes() {
  const { db } = await import("./db");
  const { sql } = await import("drizzle-orm");
  const indexes = [
    sql`CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON wallet_transactions(user_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades(user_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status)`,
    sql`CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON withdrawals(user_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status)`,
    sql`CREATE INDEX IF NOT EXISTS idx_chat_messages_trade_id ON chat_messages(trade_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_gadget_listings_status ON gadget_listings(status)`,
    sql`CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id)`,
    sql`CREATE INDEX IF NOT EXISTS idx_verification_codes_user_id ON verification_codes(user_id)`,
  ];
  for (const idx of indexes) {
    try { await db.execute(idx); } catch (e: any) { console.error("Index creation failed:", e.message); }
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);
  await ensureIndexes();

  app.use("/uploads", (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    next();
  }, (await import("express")).default.static(uploadDir));

  app.post("/api/upload", isAuthenticated, (req: any, res, next) => {
    upload.array("images", 5)(req, res, (err: any) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ message: "File too large. Maximum 5MB per file." });
        }
        if (err.code === "LIMIT_FILE_COUNT") {
          return res.status(400).json({ message: "Too many files. Maximum 5 files." });
        }
        return res.status(400).json({ message: "Upload error." });
      }
      if (err) {
        return res.status(400).json({ message: err.message || "Upload failed." });
      }
      next();
    });
  }, (req: any, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No files uploaded" });
    }
    const urls = req.files.map((f: any) => `/uploads/${f.filename}`);
    res.json({ urls });
  });

  app.use("/api", (req: any, res, next) => {
    if (req.path.startsWith("/login") || req.path.startsWith("/register") || req.path.startsWith("/logout") || req.path.startsWith("/callback")) return next();
    next();
  });

  const checkRole = (roles: string[]) => {
    return (req: any, res: any, next: any) => {
      const userRole = req.user?.role || 'customer';
      if (!roles.includes(userRole)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      next();
    };
  };

  setTimeout(async () => {
    try {
      const adminEmail = 'managementsafee@gmail.com';
      const existingAdmin = await authStorage.getUserByEmail(adminEmail);
      if (!existingAdmin) {
        const hashedPw = await bcrypt.hash('1234567890', 12);
        await authStorage.upsertUser({
          email: adminEmail,
          password: hashedPw,
          firstName: 'XSPACENG',
          lastName: 'STORE',
        });
        const newAdmin = await authStorage.getUserByEmail(adminEmail);
        if (newAdmin) {
          await storage.updateUserRole(newAdmin.id, 'admin');
        }
        console.log("Seeded admin user: managementsafee@gmail.com");
      }

      const rates = await storage.getRates();
      if (rates.length === 0) {
        await storage.updateRate('BTC', '1500', '1550', 'crypto');
        await storage.updateRate('ETH', '1500', '1540', 'crypto');
        await storage.updateRate('USDT', '1500', '1550', 'crypto');
        await storage.updateRate('Amazon', '1200', '1300', 'gift_card');
        await storage.updateRate('iTunes', '1000', '1100', 'gift_card');
        await storage.updateRate('Steam', '900', '1000', 'gift_card');
        await storage.updateRate('Google Play', '800', '900', 'gift_card');
        await storage.updateRate('Visa', '1100', '1200', 'gift_card');
        await storage.updateRate('Mastercard', '1100', '1200', 'gift_card');
        await storage.updateRate('American Express', '1150', '1250', 'gift_card');
        await storage.updateRate('eBay', '900', '1000', 'gift_card');
        await storage.updateRate('Walmart', '950', '1050', 'gift_card');
        await storage.updateRate('Target', '900', '1000', 'gift_card');
        await storage.updateRate('Nike', '850', '950', 'gift_card');
        await storage.updateRate('Sephora', '850', '950', 'gift_card');
        await storage.updateRate('Nordstrom', '900', '1000', 'gift_card');
        await storage.updateRate('Best Buy', '900', '1000', 'gift_card');
        await storage.updateRate('PlayStation', '900', '1000', 'gift_card');
        await storage.updateRate('Xbox', '900', '1000', 'gift_card');
        await storage.updateRate('Nintendo', '850', '950', 'gift_card');
        await storage.updateRate('Roblox', '800', '900', 'gift_card');
        await storage.updateRate('Spotify', '850', '950', 'gift_card');
        await storage.updateRate('Netflix', '850', '950', 'gift_card');
        await storage.updateRate('Apple Music', '900', '1000', 'gift_card');
        await storage.updateRate('Razer Gold', '850', '950', 'gift_card');
        await storage.updateRate('Vanilla', '1050', '1150', 'gift_card');
        await storage.updateRate('OneVanilla', '1050', '1150', 'gift_card');
        await storage.updateRate('MyVanilla', '1000', '1100', 'gift_card');
        await storage.updateRate('Green Dot', '1000', '1100', 'gift_card');
        await storage.updateRate('Foot Locker', '800', '900', 'gift_card');
        await storage.updateRate('H&M', '800', '900', 'gift_card');
        await storage.updateRate('Macy\'s', '850', '950', 'gift_card');
        await storage.updateRate('Home Depot', '900', '1000', 'gift_card');
        await storage.updateRate('Lowe\'s', '900', '1000', 'gift_card');
        await storage.updateRate('Starbucks', '800', '900', 'gift_card');
        await storage.updateRate('Uber', '850', '950', 'gift_card');
        await storage.updateRate('DoorDash', '800', '900', 'gift_card');
        await storage.updateRate('Cash App', '1000', '1100', 'gift_card');
        await storage.updateRate('Venmo', '1000', '1100', 'gift_card');
        await storage.updateRate('PayPal', '1000', '1100', 'gift_card');
        await storage.updateRate('Hulu', '800', '900', 'gift_card');
        await storage.updateRate('Disney+', '850', '950', 'gift_card');
        await storage.updateRate('HBO Max', '850', '950', 'gift_card');
        await storage.updateRate('Fortnite', '850', '950', 'gift_card');
        await storage.updateRate('PUBG', '800', '900', 'gift_card');
        await storage.updateRate('Free Fire', '800', '900', 'gift_card');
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
    try {
      const allUsers = await storage.getUsers();
      const safeUsers = allUsers.map(({ password, ...u }) => u);
      res.json(safeUsers);
    } catch (e) { res.status(500).json({ message: "Failed to fetch users" }); }
  });
  
  app.patch(api.users.updateRole.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const { role } = api.users.updateRole.input.parse(req.body);
      const validRoles = ["customer", "sales_rep", "admin"];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      const targetUserId = req.params.id as string;
      if (targetUserId === req.user.claims.sub) {
        return res.status(400).json({ message: "Cannot change your own role" });
      }
      const user = await storage.updateUserRole(targetUserId, role);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch(e) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.wallet.balance.path, isAuthenticated, async (req: any, res) => {
    try {
      const balance = await storage.getWalletBalance(req.user.claims.sub);
      res.json({ balance });
    } catch (e) { res.status(500).json({ message: "Failed to fetch balance" }); }
  });

  app.get(api.wallet.transactions.path, isAuthenticated, async (req: any, res) => {
    try {
      const txs = await storage.getWalletTransactions(req.user.claims.sub);
      res.json(txs);
    } catch (e) { res.status(500).json({ message: "Failed to fetch transactions" }); }
  });

  app.get(api.trades.list.path, isAuthenticated, async (req: any, res) => {
    try {
      const role = req.user.role || 'customer';
      if (role === 'customer') {
        const userTrades = await storage.getTrades(req.user.claims.sub);
        res.json(userTrades);
      } else {
        const allTrades = await storage.getTrades();
        res.json(allTrades);
      }
    } catch (e) { res.status(500).json({ message: "Failed to fetch trades" }); }
  });

  app.get(api.trades.get.path, isAuthenticated, async (req: any, res) => {
    try {
      const tradeId = validateId(req.params.id);
      const trade = await storage.getTrade(tradeId);
      if (!trade) return res.status(404).json({ message: "Not found" });
      
      if ((req.user.role || 'customer') === 'customer' && trade.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(trade);
    } catch(e: any) { res.status(400).json({ message: "Invalid request" }); }
  });

  app.post(api.trades.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const inputSchema = api.trades.create.input.extend({
        amount: z.coerce.number().or(z.string()),
        ngnAmount: z.coerce.number().or(z.string()),
      });
      const input = inputSchema.parse(req.body);
      
      validatePositiveNumber(input.amount, "Amount");
      validatePositiveNumber(input.ngnAmount, "NGN Amount");
      
      const trade = await storage.createTrade({
        ...input,
        assetName: sanitizeString(input.assetName),
        amount: input.amount.toString(),
        ngnAmount: input.ngnAmount.toString(),
        userId: req.user.claims.sub
      });
      res.status(201).json(trade);
    } catch(e: any) { console.error("Trade create error:", e.message); res.status(400).json({ message: "Invalid input" }); }
  });

  app.patch(api.trades.updateStatus.path, isAuthenticated, checkRole(['admin', 'sales_rep']), async (req: any, res) => {
    try {
      const tradeId = validateId(req.params.id);
      const { status } = api.trades.updateStatus.input.parse(req.body);
      
      const validStatuses = ["pending", "reviewing", "verified", "approved", "rejected", "completed"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const trade = await storage.updateTradeStatus(tradeId, status, req.user.claims.sub);
      res.json(trade);
    } catch(e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.withdrawals.list.path, isAuthenticated, async (req: any, res) => {
    try {
      const role = req.user.role || 'customer';
      if (role === 'customer') {
        const userWithdrawals = await storage.getWithdrawals(req.user.claims.sub);
        res.json(userWithdrawals);
      } else {
        const allWithdrawals = await storage.getWithdrawals();
        res.json(allWithdrawals);
      }
    } catch (e) { res.status(500).json({ message: "Failed to fetch withdrawals" }); }
  });

  app.post(api.withdrawals.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const inputSchema = api.withdrawals.create.input.extend({
        amount: z.coerce.number().or(z.string()),
      });
      const input = inputSchema.parse(req.body);
      
      const amount = validatePositiveNumber(input.amount, "Amount");
      
      const balance = await storage.getWalletBalance(req.user.claims.sub);
      if (balance < amount) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      const sanitizedInput: any = {
        ...input,
        amount: amount.toString(),
        userId: req.user.claims.sub,
      };
      if (input.cryptoAddress) sanitizedInput.cryptoAddress = sanitizeString(input.cryptoAddress);
      if (input.bankDetails) {
        const bd = input.bankDetails as any;
        sanitizedInput.bankDetails = {
          bankName: bd.bankName ? sanitizeString(bd.bankName) : "",
          accountNumber: bd.accountNumber ? sanitizeString(bd.accountNumber) : "",
          accountName: bd.accountName ? sanitizeString(bd.accountName) : "",
        };
      }
      
      const withdrawal = await storage.createWithdrawal(sanitizedInput);
      res.status(201).json(withdrawal);
    } catch(e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.patch(api.withdrawals.updateStatus.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const withdrawalId = validateId(req.params.id);
      const { status, rejectionReason } = api.withdrawals.updateStatus.input.parse(req.body);
      
      const validStatuses = ["pending", "approved", "paid", "rejected"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const withdrawal = await storage.updateWithdrawalStatus(withdrawalId, status, rejectionReason, req.user.claims.sub);
      res.json(withdrawal);
    } catch(e: any) { res.status(400).json({ message: e.message || "Invalid input" }); }
  });

  app.get(api.chat.list.path, isAuthenticated, async (req: any, res) => {
    try {
      const tradeId = validateId(req.params.id);
      const trade = await storage.getTrade(tradeId);
      if (!trade) return res.status(404).json({ message: "Not found" });
      
      const role = req.user.role || 'customer';
      if (role === 'customer' && trade.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const messages = await storage.getTradeMessages(tradeId);
      res.json(messages);
    } catch(e: any) { res.status(400).json({ message: "Invalid request" }); }
  });

  app.post(api.chat.send.path, isAuthenticated, async (req: any, res) => {
    try {
      const tradeId = validateId(req.params.id);
      const { content } = api.chat.send.input.parse(req.body);
      
      const trade = await storage.getTrade(tradeId);
      if (!trade) return res.status(404).json({ message: "Not found" });
      
      const role = req.user.role || 'customer';
      if (role === 'customer' && trade.userId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const sanitizedContent = sanitizeString(content);
      if (!sanitizedContent || sanitizedContent.length === 0) {
        return res.status(400).json({ message: "Message cannot be empty" });
      }
      if (sanitizedContent.length > 2000) {
        return res.status(400).json({ message: "Message too long" });
      }
      
      const message = await storage.createMessage({
        tradeId,
        senderId: req.user.claims.sub,
        content: sanitizedContent
      });
      res.status(201).json(message);
    } catch(e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.rates.list.path, async (req, res) => {
    try {
      res.setHeader("Cache-Control", "public, max-age=30, s-maxage=60");
      const rates = await storage.getRates();
      res.json(rates);
    } catch (e) { res.status(500).json({ message: "Failed to fetch rates" }); }
  });

  app.put(api.rates.update.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const inputSchema = api.rates.update.input.extend({
        buyRate: z.coerce.number().or(z.string()),
        sellRate: z.coerce.number().or(z.string()),
      });
      const input = inputSchema.parse(req.body);
      
      validatePositiveNumber(input.buyRate, "Buy rate");
      validatePositiveNumber(input.sellRate, "Sell rate");
      
      const assetName = sanitizeString(req.params.assetName);
      const rate = await storage.updateRate(assetName, input.buyRate.toString(), input.sellRate.toString());
      res.json(rate);
    } catch(e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.admin.stats.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (e) { res.status(500).json({ message: "Failed to fetch stats" }); }
  });

  app.get(api.gadgets.list.path, async (req, res) => {
    try {
      res.setHeader("Cache-Control", "public, max-age=30, s-maxage=60");
      const listings = await storage.getGadgetListings();
      res.json(listings.filter(l => l.status === 'active'));
    } catch (e) { res.status(500).json({ message: "Failed to fetch gadgets" }); }
  });

  app.get(api.gadgets.myListings.path, isAuthenticated, async (req: any, res) => {
    try {
      const listings = await storage.getGadgetListings(req.user.claims.sub);
      res.json(listings);
    } catch (e) { res.status(500).json({ message: "Failed to fetch listings" }); }
  });

  app.get(api.gadgets.get.path, async (req, res) => {
    try {
      const id = validateId(req.params.id);
      const listing = await storage.getGadgetListing(id);
      if (!listing) return res.status(404).json({ message: "Not found" });
      res.json(listing);
    } catch(e: any) { res.status(400).json({ message: "Invalid request" }); }
  });

  app.post(api.gadgets.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.gadgets.create.input.parse(req.body);
      const listing = await storage.createGadgetListing({
        ...input,
        title: sanitizeString(input.title),
        brand: sanitizeString(input.brand),
        model: sanitizeString(input.model),
        description: input.description ? sanitizeString(input.description) : undefined,
        userId: req.user.claims.sub
      });
      res.status(201).json(listing);
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.patch(api.gadgets.updateStatus.path, isAuthenticated, async (req: any, res) => {
    try {
      const gadgetId = validateId(req.params.id);
      const { status } = api.gadgets.updateStatus.input.parse(req.body);
      const listing = await storage.getGadgetListing(gadgetId);
      if (!listing) return res.status(404).json({ message: "Not found" });
      if (listing.userId !== req.user.claims.sub && (req.user.role || 'customer') !== 'admin') {
        return res.status(403).json({ message: "Forbidden" });
      }
      const updated = await storage.updateGadgetListingStatus(gadgetId, status);
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.gadgets.adminList.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    try {
      const listings = await storage.getGadgetListings();
      res.json(listings);
    } catch (e) { res.status(500).json({ message: "Failed to fetch gadgets" }); }
  });

  app.put(api.gadgets.update.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const gadgetId = validateId(req.params.id);
      const input = api.gadgets.update.input.parse(req.body);
      const listing = await storage.getGadgetListing(gadgetId);
      if (!listing) return res.status(404).json({ message: "Not found" });
      const updated = await storage.updateGadgetListing(gadgetId, {
        ...input,
        title: input.title ? sanitizeString(input.title) : undefined,
        brand: input.brand ? sanitizeString(input.brand) : undefined,
        model: input.model ? sanitizeString(input.model) : undefined,
        description: input.description ? sanitizeString(input.description) : undefined,
      });
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.post(api.admin.creditWallet.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const input = api.admin.creditWallet.input.parse(req.body);
      
      validatePositiveNumber(input.amount, "Credit amount");
      
      const description = sanitizeString(input.description);
      const tx = await storage.adminCreditWallet(input.userId, input.amount, description, req.user.claims.sub);
      res.json(tx);
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.get(api.platformWallets.list.path, async (req, res) => {
    try {
      const wallets = await storage.getPlatformWallets();
      res.json(wallets.filter(w => w.isActive));
    } catch (e) { res.status(500).json({ message: "Failed to fetch wallets" }); }
  });

  app.get(api.platformWallets.adminList.path, isAuthenticated, checkRole(['admin']), async (req, res) => {
    try {
      const wallets = await storage.getPlatformWallets();
      res.json(wallets);
    } catch (e) { res.status(500).json({ message: "Failed to fetch wallets" }); }
  });

  app.post(api.platformWallets.create.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const input = api.platformWallets.create.input.parse(req.body);
      const wallet = await storage.createPlatformWallet({
        ...input,
        network: sanitizeString(input.network),
        label: sanitizeString(input.label),
        walletAddress: sanitizeString(input.walletAddress),
      });
      res.status(201).json(wallet);
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.put(api.platformWallets.update.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const walletId = validateId(req.params.id);
      const input = api.platformWallets.update.input.parse(req.body);
      const wallet = await storage.updatePlatformWallet(walletId, {
        ...input,
        network: input.network ? sanitizeString(input.network) : undefined,
        label: input.label ? sanitizeString(input.label) : undefined,
        walletAddress: input.walletAddress ? sanitizeString(input.walletAddress) : undefined,
      });
      res.json(wallet);
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.delete(api.platformWallets.delete.path, isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const walletId = validateId(req.params.id);
      await storage.deletePlatformWallet(walletId);
      res.json({ success: true });
    } catch (e: any) { res.status(400).json({ message: "Failed to delete" }); }
  });

  // === Profile Routes ===
  app.get(api.profile.get.path, isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUserProfile(req.user.claims.sub);
      if (!user) return res.status(404).json({ message: "User not found" });
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (e: any) { res.status(500).json({ message: "Failed to fetch profile" }); }
  });

  app.patch(api.profile.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.profile.update.input.parse(req.body);
      const userId = req.user.claims.sub;

      if (input.username) {
        const sanitized = sanitizeString(input.username).toLowerCase().replace(/[^a-z0-9_]/g, '');
        if (sanitized.length < 3) return res.status(400).json({ message: "Username must be at least 3 characters (letters, numbers, underscore)" });
        const taken = await storage.isUsernameTaken(sanitized, userId);
        if (taken) return res.status(400).json({ message: "Username is already taken" });
        input.username = sanitized;
      }

      if (input.email) {
        const currentUser = await storage.getUserProfile(userId);
        if (currentUser?.email !== input.email) {
          await storage.updateUserProfile(userId, { ...input } as any);
          const updated = await storage.getUserProfile(userId);
          if (updated) {
            const { password, ...safeUser } = updated;
            return res.json(safeUser);
          }
          return res.json(updated);
        }
      }

      const sanitizedInput: any = {};
      if (input.firstName) sanitizedInput.firstName = sanitizeString(input.firstName);
      if (input.lastName) sanitizedInput.lastName = sanitizeString(input.lastName);
      if (input.username) sanitizedInput.username = input.username;
      if (input.phoneNumber) sanitizedInput.phoneNumber = sanitizeString(input.phoneNumber);
      if (input.email) sanitizedInput.email = input.email;
      if (input.nationality) sanitizedInput.nationality = sanitizeString(input.nationality);
      if (input.profilePhoto) sanitizedInput.profilePhoto = input.profilePhoto;

      const updated = await storage.updateUserProfile(userId, sanitizedInput);
      const { password, ...safeUser } = updated;
      res.json(safeUser);
    } catch (e: any) { res.status(400).json({ message: "Invalid profile data" }); }
  });

  // === Email Verification Routes ===
  app.post(api.verification.sendEmail.path, isAuthenticated, async (req: any, res) => {
    try {
      const { email } = api.verification.sendEmail.input.parse(req.body);
      const userId = req.user.claims.sub;

      const user = await storage.getUserProfile(userId);
      if (!user) return res.status(404).json({ success: false, message: "User not found" });
      if (user.emailVerified && user.email === email) {
        return res.json({ success: true, message: "Email is already verified" });
      }

      await storage.updateUserProfile(userId, { email });

      const code = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await storage.createVerificationCode(userId, "email", email, code, expiresAt);

      const sent = await sendEmailVerificationCode(email, code);
      if (!sent) {
        return res.status(500).json({ success: false, message: "Failed to send verification email. Check SendGrid configuration." });
      }

      res.json({ success: true, message: "Verification code sent to your email" });
    } catch (e: any) { res.status(400).json({ success: false, message: "Invalid email address" }); }
  });

  app.post(api.verification.verifyEmail.path, isAuthenticated, async (req: any, res) => {
    try {
      const { code } = api.verification.verifyEmail.input.parse(req.body);
      const userId = req.user.claims.sub;

      const vc = await storage.getValidVerificationCode(userId, "email", code);
      if (!vc) {
        return res.status(400).json({ success: false, message: "Invalid or expired verification code" });
      }

      await storage.consumeVerificationCode(vc.id);
      await storage.setEmailVerified(userId);

      res.json({ success: true, message: "Email verified successfully" });
    } catch (e: any) { res.status(400).json({ success: false, message: "Verification failed" }); }
  });

  // === Phone Verification Routes ===
  app.post(api.verification.sendPhone.path, isAuthenticated, async (req: any, res) => {
    try {
      const { phoneNumber } = api.verification.sendPhone.input.parse(req.body);
      const userId = req.user.claims.sub;

      const user = await storage.getUserProfile(userId);
      if (!user) return res.status(404).json({ success: false, message: "User not found" });
      if (user.phoneVerified && user.phoneNumber === phoneNumber) {
        return res.json({ success: true, message: "Phone number is already verified" });
      }

      await storage.updateUserProfile(userId, { phoneNumber });

      const code = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await storage.createVerificationCode(userId, "phone", phoneNumber, code, expiresAt);

      const sent = await sendSMSVerificationCode(phoneNumber, code);
      if (!sent) {
        return res.status(500).json({ success: false, message: "SMS service not configured. Connect Twilio to enable phone verification." });
      }

      res.json({ success: true, message: "Verification code sent to your phone" });
    } catch (e: any) { res.status(400).json({ success: false, message: "Invalid phone number" }); }
  });

  app.post(api.verification.verifyPhone.path, isAuthenticated, async (req: any, res) => {
    try {
      const { code } = api.verification.verifyPhone.input.parse(req.body);
      const userId = req.user.claims.sub;

      const vc = await storage.getValidVerificationCode(userId, "phone", code);
      if (!vc) {
        return res.status(400).json({ success: false, message: "Invalid or expired verification code" });
      }

      await storage.consumeVerificationCode(vc.id);
      await storage.setPhoneVerified(userId);

      res.json({ success: true, message: "Phone number verified successfully" });
    } catch (e: any) { res.status(400).json({ success: false, message: "Verification failed" }); }
  });

  app.put("/api/admin/settings/email", isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const schema = z.object({ email: z.string().email().max(255), currentPassword: z.string().min(1) });
      const { email, currentPassword } = schema.parse(req.body);
      
      const user = await authStorage.getUser(req.user.claims.sub);
      if (!user || !user.password) return res.status(400).json({ message: "User not found" });
      
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) return res.status(401).json({ message: "Current password is incorrect" });
      
      const existing = await authStorage.getUserByEmail(email.toLowerCase());
      if (existing && existing.id !== user.id) return res.status(400).json({ message: "Email already in use" });
      
      await authStorage.updateEmail(user.id, email.toLowerCase());
      res.json({ message: "Email updated successfully" });
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  app.put("/api/admin/settings/password", isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(6).max(128) });
      const { currentPassword, newPassword } = schema.parse(req.body);
      
      const user = await authStorage.getUser(req.user.claims.sub);
      if (!user || !user.password) return res.status(400).json({ message: "User not found" });
      
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) return res.status(401).json({ message: "Current password is incorrect" });
      
      const hashed = await bcrypt.hash(newPassword, 12);
      await authStorage.updatePassword(user.id, hashed);
      res.json({ message: "Password updated successfully" });
    } catch (e: any) { res.status(400).json({ message: "Invalid input" }); }
  });

  // ─── Orders ──────────────────────────────────────────────────────────
  app.post("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = api.orders.create.input.parse(req.body);
      const cartItems = parsed.items as any[];
      if (!Array.isArray(cartItems) || cartItems.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }

      const gadgetIds = cartItems.map((item: any) => parseInt(item.gadgetId)).filter((id: number) => !isNaN(id) && id > 0);
      const gadgets = await storage.getGadgetListingsByIds(gadgetIds);
      const gadgetMap = new Map(gadgets.map(g => [g.id, g]));

      let serverTotal = 0;
      const verifiedItems = [];
      for (const item of cartItems) {
        const gid = parseInt(item.gadgetId);
        if (isNaN(gid) || gid < 1) {
          return res.status(400).json({ message: `Invalid gadget ID` });
        }
        const gadget = gadgetMap.get(gid);
        if (!gadget || gadget.status !== "active") {
          return res.status(400).json({ message: `Gadget "${item.title}" is no longer available` });
        }
        const qty = Math.max(1, parseInt(item.quantity) || 1);
        serverTotal += parseFloat(gadget.price) * qty;
        verifiedItems.push({ gadgetId: gadget.id, title: gadget.title, price: gadget.price, image: item.image, quantity: qty });
      }

      const order = await storage.createOrder({
        ...parsed,
        items: verifiedItems,
        totalAmount: serverTotal.toString(),
        userId,
      });
      res.status(201).json(order);
    } catch (e: any) { res.status(400).json({ message: e.message || "Invalid order data" }); }
  });

  app.get("/api/orders", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getOrders(userId);
      res.json(orders);
    } catch (e) { res.status(500).json({ message: "Failed to fetch orders" }); }
  });

  app.get("/api/orders/:id", isAuthenticated, async (req: any, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id) || id < 1) return res.status(400).json({ message: "Invalid order ID" });
    const order = await storage.getOrder(id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    const userId = req.user.claims.sub;
    const user = await storage.getUserProfile(userId);
    if (order.userId !== userId && user?.role !== "admin" && user?.role !== "sales_rep") {
      return res.status(403).json({ message: "Not authorized" });
    }
    res.json(order);
  });

  app.post("/api/orders/:id/pay/wallet", isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id) || id < 1) return res.status(400).json({ message: "Invalid order ID" });
      const order = await storage.getOrder(id);
      if (!order) return res.status(404).json({ message: "Order not found" });
      const userId = req.user.claims.sub;
      if (order.userId !== userId) return res.status(403).json({ message: "Not authorized" });
      if (order.paymentStatus === "paid") return res.status(400).json({ message: "Order already paid" });

      const balance = await storage.getWalletBalance(userId);
      const totalAmount = parseFloat(order.totalAmount);
      if (balance < totalAmount) return res.status(400).json({ message: "Insufficient wallet balance" });

      await storage.debitWallet(userId, totalAmount.toString(), `Gadget purchase - Order #${order.id}`);
      const updated = await storage.updateOrderPayment(id, { paymentMethod: "wallet", paymentStatus: "paid", status: "processing" });
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: e.message || "Payment failed" }); }
  });

  app.post("/api/orders/:id/pay/paystack", isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id) || id < 1) return res.status(400).json({ message: "Invalid order ID" });
      const order = await storage.getOrder(id);
      if (!order) return res.status(404).json({ message: "Order not found" });
      const userId = req.user.claims.sub;
      if (order.userId !== userId) return res.status(403).json({ message: "Not authorized" });
      if (order.paymentStatus === "paid") return res.status(400).json({ message: "Order already paid" });

      const { callbackUrl } = api.orders.initPaystack.input.parse(req.body);
      const user = await storage.getUserProfile(userId);
      const email = user?.email || "customer@xspaceng.store";

      const paystackKey = process.env.PAYSTACK_SECRET_KEY;
      if (!paystackKey) return res.status(500).json({ message: "Payment gateway not configured" });

      const reference = `xng_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
      const response = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: { Authorization: `Bearer ${paystackKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          amount: Math.round(parseFloat(order.totalAmount) * 100),
          reference,
          callback_url: callbackUrl,
          metadata: { orderId: order.id, userId }
        })
      });
      const data = await response.json() as any;
      if (!data.status) return res.status(400).json({ message: data.message || "Failed to initialize payment" });

      await storage.updateOrderPayment(id, { paystackReference: reference, paymentMethod: "paystack_card" });
      res.json({ authorization_url: data.data.authorization_url, reference });
    } catch (e: any) { res.status(400).json({ message: e.message || "Payment initialization failed" }); }
  });

  app.get("/api/orders/:id/pay/paystack/verify", isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id) || id < 1) return res.status(400).json({ message: "Invalid order ID" });
      const order = await storage.getOrder(id);
      if (!order) return res.status(404).json({ message: "Order not found" });
      const userId = req.user.claims.sub;
      if (order.userId !== userId) return res.status(403).json({ message: "Not authorized" });
      if (!order.paystackReference) return res.status(400).json({ message: "No payment reference found" });

      const paystackKey = process.env.PAYSTACK_SECRET_KEY;
      if (!paystackKey) return res.status(500).json({ message: "Payment gateway not configured" });

      const response = await fetch(`https://api.paystack.co/transaction/verify/${order.paystackReference}`, {
        headers: { Authorization: `Bearer ${paystackKey}` }
      });
      const data = await response.json() as any;

      if (data.status && data.data.status === "success") {
        const updated = await storage.updateOrderPayment(id, { paymentStatus: "paid", status: "processing" });
        return res.json(updated);
      }
      res.status(400).json({ message: "Payment not confirmed" });
    } catch (e: any) { res.status(400).json({ message: e.message || "Payment verification failed" }); }
  });

  // Admin orders
  app.get("/api/admin/orders", isAuthenticated, checkRole(['admin', 'sales_rep']), async (req: any, res) => {
    const allOrders = await storage.getOrders();
    res.json(allOrders);
  });

  app.patch("/api/admin/orders/:id", isAuthenticated, checkRole(['admin']), async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id) || id < 1) return res.status(400).json({ message: "Invalid order ID" });
      const { status } = api.orders.adminUpdate.input.parse(req.body);
      const updated = await storage.updateOrderPayment(id, { status });
      res.json(updated);
    } catch (e: any) { res.status(400).json({ message: e.message || "Update failed" }); }
  });

  return httpServer;
}
