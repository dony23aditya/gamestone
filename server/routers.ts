import { z } from "zod";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import * as db from "./db";
import { hashPassword, verifyPassword } from "./localAuth";

const categorySchema = z.enum(["game", "pulsa", "data", "voucher"]);
const badgeToneSchema = z.enum(["amber", "cyan", "lime"]);
const statusSchema = z.enum(["PENDING PAYMENT", "PROCESSING", "SUCCESS", "FAILED"]);

function publicUser(user: Awaited<ReturnType<typeof db.getUserByOpenId>> | null) {
  if (!user) return null;
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

async function setSessionCookie(
  ctx: { req: Parameters<typeof getSessionCookieOptions>[0]; res: { cookie: (name: string, value: string, options: Record<string, unknown>) => void } },
  openId: string,
  name: string,
) {
  const sessionToken = await sdk.createSessionToken(openId, { name, expiresInMs: ONE_YEAR_MS });
  ctx.res.cookie(COOKIE_NAME, sessionToken, {
    ...getSessionCookieOptions(ctx.req),
    maxAge: ONE_YEAR_MS,
  });
}

const productInput = z.object({
  slug: z.string().min(2).max(120),
  title: z.string().min(2).max(160),
  subtitle: z.string().min(2).max(160),
  category: categorySchema,
  provider: z.string().min(2).max(120),
  costPrice: z.number().int().nonnegative().default(0),
  price: z.number().int().positive(),
  oldPrice: z.number().int().positive().nullable().optional(),
  tag: z.string().max(80).nullable().optional(),
  meta: z.string().min(2).max(160),
  image: z.string().max(500).nullable().optional(),
  accent: z.string().min(2).max(255),
  badgeTone: badgeToneSchema.nullable().optional(),
  active: z.boolean().default(true),
});

const productPatch = productInput.partial();

function createOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `GS-${timestamp}-${random}`;
}

function createDepositNumber() {
  return `DP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => publicUser(opts.ctx.user)),

    register: publicProcedure
      .input(
        z.object({
          name: z.string().min(2).max(100),
          email: z.string().email().max(320),
          password: z.string().min(8).max(128),
          accountType: z.enum(["customer", "agent"]).default("customer"),
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const email = input.email.trim().toLowerCase();
        const existing = await db.getUserByEmail(email);
        if (existing) {
          throw new Error("Email sudah terdaftar. Silakan masuk dengan password yang benar.");
        }
        const user = await db.createLocalUser({
          name: input.name,
          email,
          passwordHash: await hashPassword(input.password),
          accountType: input.accountType,
        });
        if (!user) throw new Error("Akun gagal dibuat.");
        await setSessionCookie(ctx, user.openId, user.name ?? input.name);
        return publicUser(user);
      }),

    login: publicProcedure
      .input(
        z.object({
          email: z.string().email().max(320),
          password: z.string().min(1).max(128),
          mode: z.enum(["user", "admin"]).optional(),
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const user = await db.getUserByEmail(input.email.trim().toLowerCase());
        if (!user?.passwordHash || user.status !== "active" || !(await verifyPassword(input.password, user.passwordHash))) {
          throw new Error("Email atau password tidak cocok.");
        }
        if (input.mode === "admin" && user.role !== "admin") {
          throw new Error("Akun ini bukan admin.");
        }
        if (input.mode === "user" && user.role === "admin") {
          throw new Error("Pilih mode Admin untuk akun ini.");
        }
        await db.upsertUser({ openId: user.openId, lastSignedIn: new Date() });
        await setSessionCookie(ctx, user.openId, user.name ?? "");
        return publicUser(await db.getUserByOpenId(user.openId));
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  catalog: router({
    list: publicProcedure
      .input(z.object({ category: categorySchema.optional() }).optional())
      .query(async ({ input }) => {
        await db.ensureSeedProducts();
        return db.listProducts({ category: input?.category });
      }),
  }),

  content: publicProcedure.query(() => db.listSiteContent()),

  orders: router({
    mine: protectedProcedure.query(({ ctx }) => db.listOrdersForUser(ctx.user.id)),

    get: protectedProcedure
      .input(z.object({ orderNumber: z.string().min(6).max(32) }))
      .query(async ({ input, ctx }) => {
        const order = await db.getOrderByNumber(input.orderNumber);
        if (!order || order.userId !== ctx.user.id) return null;
        return order;
      }),

    create: protectedProcedure
      .input(
        z.object({
          productId: z.number().int().positive(),
          recipient: z.string().min(3).max(160),
          serverId: z.string().max(80).optional(),
          paymentMethod: z.enum(["QRIS", "VA", "E-WALLET", "SALDO"]),
        }),
      )
      .mutation(async ({ input, ctx }) => {
        const product = await db.getProductById(input.productId);
        if (!product || product.active !== 1) throw new Error("Produk tidak tersedia.");
        const serviceFee = 1500;
        const orderNumber = createOrderNumber();
        const order = await db.createOrderWithBalance({
          orderNumber,
          userId: ctx.user.id,
          productId: product.id,
          productTitle: product.title,
          productSubtitle: product.subtitle,
          recipient: input.recipient,
          serverId: input.serverId || null,
          paymentMethod: input.paymentMethod,
          productAmount: product.price,
          serviceFee,
          totalAmount: product.price + serviceFee,
          status: "PENDING PAYMENT",
          note: "Simulator order. Payment gateway dan supplier live belum terhubung.",
        }, input.paymentMethod === "SALDO");

        // Keep the preview operational without pretending that a real provider was called.
        setTimeout(() => {
          void db.updateOrderStatus(order.orderNumber, "PROCESSING", "Simulator memproses order.");
        }, 500);
        setTimeout(() => {
          void db.updateOrderStatus(order.orderNumber, "SUCCESS", "Simulator fulfillment berhasil.");
        }, 1600);

        return order;
      }),

    postpaid: protectedProcedure
      .input(z.object({ service: z.enum(["PLN", "PDAM", "INTERNET"]), customerNumber: z.string().min(8).max(32), amount: z.number().int().positive(), paymentMethod: z.enum(["QRIS", "VA", "E-WALLET", "SALDO"]) }))
      .mutation(async ({ input, ctx }) => {
        const orderNumber = createOrderNumber();
        const serviceFee = 1500;
        const order = await db.createOrderWithBalance({
          orderNumber,
          userId: ctx.user.id,
          productId: 0,
          productTitle: `Tagihan ${input.service}`,
          productSubtitle: "Pascabayar simulator",
          recipient: input.customerNumber,
          serverId: null,
          paymentMethod: input.paymentMethod,
          productAmount: input.amount,
          serviceFee,
          totalAmount: input.amount + serviceFee,
          status: "PENDING PAYMENT",
          note: "Simulator pascabayar. Cek tagihan berhasil; provider live belum terhubung.",
        }, input.paymentMethod === "SALDO");
        setTimeout(() => { void db.updateOrderStatus(orderNumber, "PROCESSING", "Simulator memproses pembayaran pascabayar."); }, 500);
        setTimeout(() => { void db.updateOrderStatus(orderNumber, "SUCCESS", "Pembayaran pascabayar simulator berhasil."); }, 1600);
        return order;
      }),
  }),

  finance: router({
    deposits: router({
      mine: protectedProcedure.query(({ ctx }) => db.listDepositsForUser(ctx.user.id)),
      create: protectedProcedure.input(z.object({ method: z.enum(["VA", "QRIS", "TRANSFER"]), amount: z.number().int().min(10000).max(50000000) })).mutation(async ({ input, ctx }) => {
        const deposit = await db.createDeposit({ userId: ctx.user.id, depositNumber: createDepositNumber(), method: input.method, amount: input.amount });
        setTimeout(() => { void db.settleDeposit(deposit.depositNumber, "PAID", "Simulator deposit berhasil dikonfirmasi."); }, 1200);
        return deposit;
      }),
    }),
    ledger: protectedProcedure.query(({ ctx }) => db.listLedgerEntries(ctx.user.id)),
  }),

  admin: router({
    content: router({
      list: adminProcedure.query(() => db.listSiteContent()),
      update: adminProcedure.input(z.object({ contentKey: z.string().min(2).max(80), value: z.string().max(10000) })).mutation(({ input }) => db.upsertSiteContent(input.contentKey, input.value)),
    }),
    products: router({
      list: adminProcedure.query(async () => {
        await db.ensureSeedProducts();
        return db.listProducts({ includeInactive: true });
      }),

      create: adminProcedure
        .input(productInput)
        .mutation(({ input }) =>
          db.createProduct({
            ...input,
            active: input.active ? 1 : 0,
          }),
        ),

      update: adminProcedure
      .input(z.object({ id: z.number().int().positive(), data: productPatch }))
        .mutation(({ input }) => {
          const { active, ...data } = input.data;
          return db.updateProduct(input.id, {
            ...data,
            ...(active === undefined ? {} : { active: active ? 1 : 0 }),
          });
        }),

      remove: adminProcedure
        .input(z.object({ id: z.number().int().positive() }))
        .mutation(({ input }) => db.deleteProduct(input.id)),
    }),

    orders: router({
      list: adminProcedure.query(() => db.listAllOrders()),
      updateStatus: adminProcedure
        .input(z.object({ orderNumber: z.string().min(6).max(32), status: statusSchema }))
        .mutation(({ input }) => db.updateOrderStatus(input.orderNumber, input.status)),
    }),
    deposits: router({
      list: adminProcedure.query(() => db.listAllDeposits()),
      updateStatus: adminProcedure.input(z.object({ depositNumber: z.string().min(6).max(32), status: z.enum(["PAID", "FAILED"]) })).mutation(({ input }) => db.settleDeposit(input.depositNumber, input.status, `Status deposit diperbarui admin menjadi ${input.status}.`)),
    }),
    users: router({
      list: adminProcedure.query(() => db.listUsers()),
      update: adminProcedure.input(z.object({ id: z.number().int().positive(), role: z.enum(["user", "admin"]).optional(), accountType: z.enum(["customer", "agent"]).optional(), status: z.enum(["active", "suspended"]).optional() })).mutation(({ input }) => db.updateUserAccount(input.id, { role: input.role, accountType: input.accountType, status: input.status })),
      remove: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(({ input, ctx }) => db.deleteUserAccount(input.id, ctx.user.id)),
    }),
  }),
});

export type AppRouter = typeof appRouter;
