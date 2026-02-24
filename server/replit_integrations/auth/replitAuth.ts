import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { authStorage } from "./storage";
import { z } from "zod";

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: "lax",
      maxAge: sessionTtl,
      path: "/",
    },
    name: "__sid",
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  const registerSchema = z.object({
    email: z.string().email().max(255),
    password: z.string().min(6).max(128),
    firstName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100).optional(),
  });

  const loginSchema = z.object({
    email: z.string().email().max(255),
    password: z.string().min(1).max(128),
  });

  app.post("/api/register", async (req, res) => {
    try {
      const input = registerSchema.parse(req.body);
      
      const existing = await authStorage.getUserByEmail(input.email.toLowerCase());
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const hashedPassword = await bcrypt.hash(input.password, 12);
      const user = await authStorage.upsertUser({
        email: input.email.toLowerCase(),
        password: hashedPassword,
        firstName: input.firstName || null,
        lastName: input.lastName || null,
      });

      (req.session as any).userId = user.id;
      req.session.save((err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to create session" });
        }
        const { password: _, ...safeUser } = user;
        res.status(201).json(safeUser);
      });
    } catch (e: any) {
      if (e.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input. Email must be valid and password at least 6 characters." });
      }
      res.status(400).json({ message: "Registration failed" });
    }
  });

  app.post("/api/login", async (req, res) => {
    try {
      const input = loginSchema.parse(req.body);
      
      const user = await authStorage.getUserByEmail(input.email.toLowerCase());
      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const valid = await bcrypt.compare(input.password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      (req.session as any).userId = user.id;
      req.session.save((err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to create session" });
        }
        const { password: _, ...safeUser } = user;
        res.json(safeUser);
      });
    } catch (e: any) {
      res.status(400).json({ message: "Login failed" });
    }
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      res.clearCookie("__sid");
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      res.clearCookie("__sid");
      res.redirect("/");
    });
  });

  function getBaseUrl(req: any): string {
    const forwardedHost = req.get("x-forwarded-host");
    const forwardedProto = req.get("x-forwarded-proto");
    if (forwardedHost) {
      return `${forwardedProto || "https"}://${forwardedHost}`;
    }
    const replitDomain = process.env.REPLIT_DOMAINS?.split(",")[0];
    if (replitDomain) {
      return `https://${replitDomain}`;
    }
    const host = req.get("host");
    const proto = req.protocol;
    return `${proto}://${host}`;
  }

  app.get("/api/auth/google", (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.redirect("/login?error=google_not_configured");
    }

    const state = crypto.randomBytes(32).toString("hex");
    (req.session as any).googleOauthState = state;
    req.session.save(() => {
      const baseUrl = getBaseUrl(req);
      const redirectUri = `${baseUrl}/api/auth/google/callback`;
      console.log("[Google OAuth] Base URL:", baseUrl);
      console.log("[Google OAuth] Redirect URI:", redirectUri);
      console.log("[Google OAuth] Host header:", req.get("host"));
      console.log("[Google OAuth] X-Forwarded-Host:", req.get("x-forwarded-host"));
      console.log("[Google OAuth] X-Forwarded-Proto:", req.get("x-forwarded-proto"));
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid email profile",
        state,
        access_type: "offline",
        prompt: "select_account",
      });
      res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
    });
  });

  app.get("/api/auth/google/callback", async (req, res) => {
    console.log("[Google OAuth Callback] Hit! Query params:", Object.keys(req.query));
    try {
      const { code, state } = req.query;
      const savedState = (req.session as any).googleOauthState;
      delete (req.session as any).googleOauthState;

      if (!code || !state || state !== savedState) {
        return res.redirect("/login?error=invalid_state");
      }

      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      if (!clientId || !clientSecret) {
        return res.redirect("/login?error=google_not_configured");
      }

      const redirectUri = `${getBaseUrl(req)}/api/auth/google/callback`;
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: code as string,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      if (!tokenRes.ok) {
        return res.redirect("/login?error=google_token_failed");
      }

      const tokenData = await tokenRes.json();

      if (!tokenData.access_token) {
        return res.redirect("/login?error=google_token_failed");
      }

      const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      if (!userInfoRes.ok) {
        return res.redirect("/login?error=google_userinfo_failed");
      }

      const googleUser = await userInfoRes.json();
      const email = googleUser.email?.toLowerCase();
      if (!email) {
        return res.redirect("/login?error=google_no_email");
      }

      if (tokenData.id_token) {
        try {
          const idPayload = JSON.parse(
            Buffer.from(tokenData.id_token.split(".")[1], "base64url").toString()
          );
          if (idPayload.aud !== clientId || idPayload.iss !== "https://accounts.google.com") {
            return res.redirect("/login?error=google_token_failed");
          }
          if (idPayload.exp && idPayload.exp * 1000 < Date.now()) {
            return res.redirect("/login?error=google_token_failed");
          }
        } catch {}
      }

      let user = await authStorage.getUserByEmail(email);
      if (!user) {
        user = await authStorage.upsertUser({
          email,
          firstName: googleUser.given_name || null,
          lastName: googleUser.family_name || null,
          profileImageUrl: googleUser.picture || null,
          authProvider: "google",
          emailVerified: true,
        });
      }

      (req.session as any).userId = user.id;
      req.session.save((err) => {
        if (err) {
          return res.redirect("/login?error=session_failed");
        }
        res.redirect("/dashboard");
      });
    } catch (e) {
      res.redirect("/login?error=google_failed");
    }
  });

  app.get("/api/auth/apple", (req, res) => {
    const clientId = process.env.APPLE_CLIENT_ID;
    if (!clientId) {
      return res.redirect("/login?error=apple_not_configured");
    }

    const state = crypto.randomBytes(32).toString("hex");
    const nonce = crypto.randomBytes(32).toString("hex");
    (req.session as any).appleOauthState = state;
    (req.session as any).appleNonce = nonce;
    req.session.save(() => {
      const redirectUri = `${getBaseUrl(req)}/api/auth/apple/callback`;
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code id_token",
        scope: "name email",
        response_mode: "form_post",
        state,
        nonce,
      });
      res.redirect(`https://appleid.apple.com/auth/authorize?${params.toString()}`);
    });
  });

  app.post("/api/auth/apple/callback", async (req, res) => {
    try {
      const { code, state, id_token, user: appleUser } = req.body;
      const savedState = (req.session as any).appleOauthState;
      delete (req.session as any).appleOauthState;
      delete (req.session as any).appleNonce;

      if (!code || !state || state !== savedState) {
        return res.redirect("/login?error=invalid_state");
      }

      const clientId = process.env.APPLE_CLIENT_ID;
      const clientSecret = process.env.APPLE_CLIENT_SECRET;
      if (!clientId || !clientSecret) {
        return res.redirect("/login?error=apple_not_configured");
      }

      const redirectUri = `${getBaseUrl(req)}/api/auth/apple/callback`;
      const tokenRes = await fetch("https://appleid.apple.com/auth/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: code as string,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      if (!tokenRes.ok) {
        return res.redirect("/login?error=apple_token_failed");
      }

      const tokenData = await tokenRes.json();
      let email: string | null = null;
      let firstName: string | null = null;
      let lastName: string | null = null;

      const tokenToVerify = tokenData.id_token || id_token;
      if (tokenToVerify) {
        try {
          const payload = JSON.parse(
            Buffer.from(tokenToVerify.split(".")[1], "base64url").toString()
          );
          if (payload.iss !== "https://appleid.apple.com") {
            return res.redirect("/login?error=apple_token_failed");
          }
          if (payload.aud !== clientId) {
            return res.redirect("/login?error=apple_token_failed");
          }
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            return res.redirect("/login?error=apple_token_failed");
          }
          email = payload.email?.toLowerCase() || null;
        } catch {
          return res.redirect("/login?error=apple_token_failed");
        }
      }

      if (appleUser) {
        try {
          const parsed = typeof appleUser === "string" ? JSON.parse(appleUser) : appleUser;
          firstName = parsed.name?.firstName || null;
          lastName = parsed.name?.lastName || null;
        } catch {}
      }

      if (!email) {
        return res.redirect("/login?error=apple_no_email");
      }

      let user = await authStorage.getUserByEmail(email);
      if (!user) {
        user = await authStorage.upsertUser({
          email,
          firstName,
          lastName,
          authProvider: "apple",
          emailVerified: true,
        });
      }

      (req.session as any).userId = user.id;
      req.session.save((err) => {
        if (err) {
          return res.redirect("/login?error=session_failed");
        }
        res.redirect("/dashboard");
      });
    } catch (e) {
      res.redirect("/login?error=apple_failed");
    }
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await authStorage.getUser(userId);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  (req as any).user = {
    claims: { sub: user.id },
    role: user.role,
    dbUser: user,
  };
  next();
};
