import { z } from 'zod';
import { 
  insertTradeSchema, insertWithdrawalSchema, insertChatMessageSchema, updatePlatformRateSchema,
  insertGadgetListingSchema, insertPlatformWalletSchema, insertOrderSchema,
  Trade, Withdrawal, ChatMessage, WalletTransaction, PlatformRate, GadgetListing, PlatformWallet, Order
} from './schema';
import { User } from './models/auth';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    me: {
      method: 'GET' as const,
      path: '/api/auth/user' as const,
      responses: {
        200: z.custom<User & { role: string }>(),
        401: errorSchemas.unauthorized
      }
    }
  },
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users' as const,
      responses: { 200: z.array(z.custom<User & { role: string }>()) }
    },
    updateRole: {
      method: 'PATCH' as const,
      path: '/api/users/:id/role' as const,
      input: z.object({ role: z.enum(["customer", "sales_rep", "admin"]) }),
      responses: { 200: z.custom<User & { role: string }>() }
    }
  },
  wallet: {
    balance: {
      method: 'GET' as const,
      path: '/api/wallet/balance' as const,
      responses: { 200: z.object({ balance: z.number() }) }
    },
    transactions: {
      method: 'GET' as const,
      path: '/api/wallet/transactions' as const,
      responses: { 200: z.array(z.custom<WalletTransaction>()) }
    }
  },
  trades: {
    list: {
      method: 'GET' as const,
      path: '/api/trades' as const,
      responses: { 200: z.array(z.custom<Trade>()) }
    },
    get: {
      method: 'GET' as const,
      path: '/api/trades/:id' as const,
      responses: { 200: z.custom<Trade>(), 404: errorSchemas.notFound }
    },
    create: {
      method: 'POST' as const,
      path: '/api/trades' as const,
      input: insertTradeSchema,
      responses: { 201: z.custom<Trade>(), 400: errorSchemas.validation }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/trades/:id/status' as const,
      input: z.object({ status: z.string() }),
      responses: { 200: z.custom<Trade>() }
    }
  },
  withdrawals: {
    list: {
      method: 'GET' as const,
      path: '/api/withdrawals' as const,
      responses: { 200: z.array(z.custom<Withdrawal>()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/withdrawals' as const,
      input: insertWithdrawalSchema,
      responses: { 201: z.custom<Withdrawal>(), 400: errorSchemas.validation }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/withdrawals/:id/status' as const,
      input: z.object({ status: z.string(), rejectionReason: z.string().optional() }),
      responses: { 200: z.custom<Withdrawal>() }
    }
  },
  chat: {
    list: {
      method: 'GET' as const,
      path: '/api/trades/:id/messages' as const,
      responses: { 200: z.array(z.custom<ChatMessage>()) }
    },
    send: {
      method: 'POST' as const,
      path: '/api/trades/:id/messages' as const,
      input: z.object({ content: z.string() }),
      responses: { 201: z.custom<ChatMessage>() }
    }
  },
  rates: {
    list: {
      method: 'GET' as const,
      path: '/api/rates' as const,
      responses: { 200: z.array(z.custom<PlatformRate>()) }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/rates/:assetName' as const,
      input: updatePlatformRateSchema.omit({ assetName: true }),
      responses: { 200: z.custom<PlatformRate>() }
    }
  },
  gadgets: {
    list: {
      method: 'GET' as const,
      path: '/api/gadgets' as const,
      responses: { 200: z.array(z.custom<GadgetListing>()) }
    },
    adminList: {
      method: 'GET' as const,
      path: '/api/admin/gadgets' as const,
      responses: { 200: z.array(z.custom<GadgetListing>()) }
    },
    myListings: {
      method: 'GET' as const,
      path: '/api/gadgets/mine' as const,
      responses: { 200: z.array(z.custom<GadgetListing>()) }
    },
    get: {
      method: 'GET' as const,
      path: '/api/gadgets/:id' as const,
      responses: { 200: z.custom<GadgetListing>(), 404: errorSchemas.notFound }
    },
    create: {
      method: 'POST' as const,
      path: '/api/gadgets' as const,
      input: insertGadgetListingSchema,
      responses: { 201: z.custom<GadgetListing>(), 400: errorSchemas.validation }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/gadgets/:id' as const,
      input: z.object({
        title: z.string().optional(),
        category: z.string().optional(),
        brand: z.string().optional(),
        model: z.string().optional(),
        condition: z.string().optional(),
        storage: z.string().optional(),
        color: z.string().optional(),
        price: z.string().optional(),
        description: z.string().optional(),
        features: z.array(z.string()).optional(),
        images: z.array(z.string()).optional(),
        status: z.string().optional(),
      }),
      responses: { 200: z.custom<GadgetListing>() }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/gadgets/:id/status' as const,
      input: z.object({ status: z.string() }),
      responses: { 200: z.custom<GadgetListing>() }
    }
  },
  orders: {
    create: {
      method: 'POST' as const,
      path: '/api/orders' as const,
      input: insertOrderSchema,
      responses: { 201: z.custom<Order>(), 400: errorSchemas.validation }
    },
    list: {
      method: 'GET' as const,
      path: '/api/orders' as const,
      responses: { 200: z.array(z.custom<Order>()) }
    },
    get: {
      method: 'GET' as const,
      path: '/api/orders/:id' as const,
      responses: { 200: z.custom<Order>(), 404: errorSchemas.notFound }
    },
    initPaystack: {
      method: 'POST' as const,
      path: '/api/orders/:id/pay/paystack' as const,
      input: z.object({ callbackUrl: z.string() }),
      responses: { 200: z.object({ authorization_url: z.string(), reference: z.string() }) }
    },
    verifyPaystack: {
      method: 'GET' as const,
      path: '/api/orders/:id/pay/paystack/verify' as const,
      responses: { 200: z.custom<Order>() }
    },
    payWithWallet: {
      method: 'POST' as const,
      path: '/api/orders/:id/pay/wallet' as const,
      responses: { 200: z.custom<Order>() }
    },
    adminList: {
      method: 'GET' as const,
      path: '/api/admin/orders' as const,
      responses: { 200: z.array(z.custom<Order>()) }
    },
    adminUpdate: {
      method: 'PATCH' as const,
      path: '/api/admin/orders/:id' as const,
      input: z.object({ status: z.string() }),
      responses: { 200: z.custom<Order>() }
    }
  },
  profile: {
    get: {
      method: 'GET' as const,
      path: '/api/profile' as const,
      responses: { 200: z.custom<User & { role: string }>() }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/profile' as const,
      input: z.object({
        firstName: z.string().min(1).optional(),
        lastName: z.string().min(1).optional(),
        username: z.string().min(3).max(50).optional(),
        phoneNumber: z.string().min(7).max(20).optional(),
        email: z.string().email().optional(),
        nationality: z.string().min(1).optional(),
        profilePhoto: z.string().optional(),
      }),
      responses: { 200: z.custom<User & { role: string }>() }
    }
  },
  verification: {
    sendEmail: {
      method: 'POST' as const,
      path: '/api/verification/email/send' as const,
      input: z.object({ email: z.string().email() }),
      responses: { 200: z.object({ success: z.boolean(), message: z.string() }) }
    },
    verifyEmail: {
      method: 'POST' as const,
      path: '/api/verification/email/verify' as const,
      input: z.object({ code: z.string().length(6) }),
      responses: { 200: z.object({ success: z.boolean(), message: z.string() }) }
    },
    sendPhone: {
      method: 'POST' as const,
      path: '/api/verification/phone/send' as const,
      input: z.object({ phoneNumber: z.string().min(7) }),
      responses: { 200: z.object({ success: z.boolean(), message: z.string() }) }
    },
    verifyPhone: {
      method: 'POST' as const,
      path: '/api/verification/phone/verify' as const,
      input: z.object({ code: z.string().length(6) }),
      responses: { 200: z.object({ success: z.boolean(), message: z.string() }) }
    }
  },
  admin: {
    stats: {
      method: 'GET' as const,
      path: '/api/admin/stats' as const,
      responses: { 
        200: z.object({
          totalVolume: z.number(),
          pendingWithdrawals: z.number(),
          activeUsers: z.number(),
          activeTrades: z.number()
        })
      }
    },
    creditWallet: {
      method: 'POST' as const,
      path: '/api/admin/credit-wallet' as const,
      input: z.object({
        userId: z.string(),
        amount: z.string(),
        description: z.string()
      }),
      responses: { 200: z.custom<WalletTransaction>() }
    }
  },
  platformWallets: {
    list: {
      method: 'GET' as const,
      path: '/api/platform-wallets' as const,
      responses: { 200: z.array(z.custom<PlatformWallet>()) }
    },
    adminList: {
      method: 'GET' as const,
      path: '/api/admin/platform-wallets' as const,
      responses: { 200: z.array(z.custom<PlatformWallet>()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/admin/platform-wallets' as const,
      input: insertPlatformWalletSchema,
      responses: { 201: z.custom<PlatformWallet>() }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/admin/platform-wallets/:id' as const,
      input: z.object({
        network: z.string().optional(),
        walletAddress: z.string().optional(),
        label: z.string().optional(),
        isActive: z.boolean().optional(),
      }),
      responses: { 200: z.custom<PlatformWallet>() }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/admin/platform-wallets/:id' as const,
      responses: { 200: z.object({ success: z.boolean() }) }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
