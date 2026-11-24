import { createHash } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertOrder,
  InsertProduct,
  InsertUser,
  deposits,
  ledgerEntries,
  orders,
  products,
  siteContent,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";
import { DEFAULT_PRODUCTS } from "./catalogSeed";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && ENV.databaseUrl) {
    try {
      _db = drizzle(ENV.databaseUrl);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const normalized = email.trim().toLowerCase();
  const result = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createLocalUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  accountType?: "customer" | "agent";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const email = input.email.trim().toLowerCase();
  const openId = `local_${createHash("sha256").update(email).digest("hex")}`;
  await db.insert(users).values({
    openId,
    name: input.name.trim(),
    email,
    passwordHash: input.passwordHash,
    loginMethod: "email",
    role: "user",
    accountType: input.accountType ?? "customer",
    status: "active",
    balance: 0,
    lastSignedIn: new Date(),
  });
  return getUserByOpenId(openId);
}

export async function listProducts(options?: {
  category?: "game" | "pulsa" | "data" | "voucher";
  includeInactive?: boolean;
}) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [];
  if (!options?.includeInactive) conditions.push(eq(products.active, 1));
  if (options?.category) conditions.push(eq(products.category, options.category));
  return db
    .select()
    .from(products)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(products.category, products.id);
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function ensureSeedProducts() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select({ slug: products.slug }).from(products);
  const existingSlugs = new Set(existing.map(product => product.slug));
  const missing = DEFAULT_PRODUCTS.filter(product => !existingSlugs.has(product.slug));
  if (missing.length > 0) await db.insert(products).values(missing);
}

const DEFAULT_SITE_CONTENT = [
  { contentKey: "heroBanner", value: "/media/SpandukTopUpGameDinamis.png" },
  { contentKey: "heroBannerAlt", value: "GameStone Top Up Game Favoritmu" },
  { contentKey: "announcement", value: "Sistem aktif · Katalog database · Fulfillment simulator" },
  { contentKey: "catalogIntro", value: "Harga dan gambar produk dibaca dari katalog admin." },
  { contentKey: "providerNote", value: "Logo game pada katalog memakai aset produk yang dikelola admin. Provider ditampilkan sebagai referensi katalog." },
];

export async function ensureSiteContent() {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select({ contentKey: siteContent.contentKey }).from(siteContent);
  const existingKeys = new Set(existing.map(item => item.contentKey));
  const missing = DEFAULT_SITE_CONTENT.filter(item => !existingKeys.has(item.contentKey));
  if (missing.length > 0) await db.insert(siteContent).values(missing);
}

export async function listSiteContent() {
  const db = await getDb();
  if (!db) return [];
  await ensureSiteContent();
  return db.select().from(siteContent).orderBy(siteContent.contentKey);
}

export async function upsertSiteContent(contentKey: string, value: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(siteContent).values({ contentKey, value }).onDuplicateKeyUpdate({ set: { value, updatedAt: new Date() } });
  const rows = await db.select().from(siteContent).where(eq(siteContent.contentKey, contentKey)).limit(1);
  return rows[0];
}

export async function listLedgerEntries(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, userId)).orderBy(desc(ledgerEntries.createdAt));
}

export async function listDepositsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(deposits).where(eq(deposits.userId, userId)).orderBy(desc(deposits.createdAt));
}

export async function listAllDeposits() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(deposits).orderBy(desc(deposits.createdAt));
}

export async function createDeposit(input: { userId: number; depositNumber: string; method: "VA" | "QRIS" | "TRANSFER"; amount: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(deposits).values({ ...input, status: "PENDING", note: "Simulator deposit. Payment gateway live belum terhubung." });
  const rows = await db.select().from(deposits).where(eq(deposits.depositNumber, input.depositNumber)).limit(1);
  return rows[0];
}

export async function settleDeposit(depositNumber: string, status: "PAID" | "FAILED", note: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const rows = await tx.select().from(deposits).where(eq(deposits.depositNumber, depositNumber)).limit(1);
    const deposit = rows[0];
    if (!deposit || deposit.status !== "PENDING") return deposit;
    if (status === "FAILED") {
      await tx.update(deposits).set({ status, note, updatedAt: new Date() }).where(eq(deposits.id, deposit.id));
      return { ...deposit, status, note };
    }
    const userRows = await tx.select().from(users).where(eq(users.id, deposit.userId)).limit(1);
    const user = userRows[0];
    if (!user) throw new Error("User deposit tidak ditemukan");
    const after = user.balance + deposit.amount;
    await tx.update(users).set({ balance: after, updatedAt: new Date() }).where(eq(users.id, user.id));
    await tx.insert(ledgerEntries).values({ userId: user.id, direction: "CREDIT", amount: deposit.amount, balanceBefore: user.balance, balanceAfter: after, reason: "DEPOSIT", referenceType: "deposit", referenceId: deposit.depositNumber, note });
    await tx.update(deposits).set({ status, note, updatedAt: new Date() }).where(eq(deposits.id, deposit.id));
    return { ...deposit, status, note };
  });
}

export async function debitUserBalance(input: { userId: number; amount: number; referenceId: string; note: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const rows = await tx.select().from(users).where(eq(users.id, input.userId)).limit(1);
    const user = rows[0];
    if (!user || user.status !== "active") throw new Error("Akun tidak aktif.");
    if (user.balance < input.amount) throw new Error("Saldo tidak mencukupi.");
    const after = user.balance - input.amount;
    await tx.update(users).set({ balance: after, updatedAt: new Date() }).where(eq(users.id, user.id));
    await tx.insert(ledgerEntries).values({ userId: user.id, direction: "DEBIT", amount: input.amount, balanceBefore: user.balance, balanceAfter: after, reason: "ORDER", referenceType: "order", referenceId: input.referenceId, note: input.note });
    return after;
  });
}

export async function listUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ id: users.id, name: users.name, email: users.email, role: users.role, accountType: users.accountType, status: users.status, balance: users.balance, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt));
}

export async function updateUserAccount(id: number, input: { role?: "user" | "admin"; accountType?: "customer" | "agent"; status?: "active" | "suspended" }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(users).set({ ...input, updatedAt: new Date() }).where(eq(users.id, id));
  return getUserById(id);
}

export async function deleteUserAccount(id: number, currentUserId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  if (id === currentUserId) throw new Error("Akun admin yang sedang digunakan tidak dapat dihapus.");
  const user = await getUserById(id);
  if (!user) throw new Error("User tidak ditemukan.");
  if (user.role === "admin") throw new Error("Akun admin tidak dapat dihapus. Turunkan role atau suspend akun tersebut.");
  const [userOrders, userDeposits, userLedger] = await Promise.all([
    db.select({ id: orders.id }).from(orders).where(eq(orders.userId, id)).limit(1),
    db.select({ id: deposits.id }).from(deposits).where(eq(deposits.userId, id)).limit(1),
    db.select({ id: ledgerEntries.id }).from(ledgerEntries).where(eq(ledgerEntries.userId, id)).limit(1),
  ]);
  if (userOrders.length || userDeposits.length || userLedger.length) {
    throw new Error("User memiliki histori transaksi atau saldo. Gunakan Suspend agar audit tetap utuh.");
  }
  await db.delete(users).where(eq(users.id, id));
  return { success: true } as const;
}

export async function createProduct(input: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.insert(products).values(input);
  return getProductById(Number(result[0].insertId));
}

export async function updateProduct(id: number, input: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(products).set({ ...input, updatedAt: new Date() }).where(eq(products.id, id));
  return getProductById(id);
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.delete(products).where(eq(products.id, id));
  return { success: true } as const;
}

export async function createOrder(input: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(orders).values(input);
  const result = await db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, input.orderNumber))
    .limit(1);
  return result[0];
}

export async function createOrderWithBalance(input: InsertOrder, debitBalance: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    await tx.insert(orders).values(input);
    if (debitBalance) {
      const userRows = await tx.select().from(users).where(eq(users.id, input.userId)).limit(1);
      const user = userRows[0];
      if (!user || user.status !== "active") throw new Error("Akun tidak aktif.");
      if (user.balance < input.totalAmount) throw new Error("Saldo tidak mencukupi.");
      const after = user.balance - input.totalAmount;
      await tx.update(users).set({ balance: after, updatedAt: new Date() }).where(eq(users.id, user.id));
      await tx.insert(ledgerEntries).values({
        userId: user.id,
        direction: "DEBIT",
        amount: input.totalAmount,
        balanceBefore: user.balance,
        balanceAfter: after,
        reason: "ORDER",
        referenceType: "order",
        referenceId: input.orderNumber,
        note: `Pembayaran order ${input.orderNumber}`,
      });
    }
    const rows = await tx.select().from(orders).where(eq(orders.orderNumber, input.orderNumber)).limit(1);
    return rows[0];
  });
}

export async function getOrderByNumber(orderNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
  return result[0];
}

export async function listOrdersForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function listAllOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function updateOrderStatus(
  orderNumber: string,
  status: "PENDING PAYMENT" | "PROCESSING" | "SUCCESS" | "FAILED",
  note?: string,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.transaction(async tx => {
    const rows = await tx.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
    const order = rows[0];
    if (!order) throw new Error("Order tidak ditemukan.");
    const allowed: Record<(typeof orders.$inferSelect)["status"], (typeof orders.$inferSelect)["status"][]> = {
      "PENDING PAYMENT": ["PENDING PAYMENT", "PROCESSING", "FAILED"],
      PROCESSING: ["PROCESSING", "SUCCESS", "FAILED"],
      SUCCESS: ["SUCCESS"],
      FAILED: ["FAILED", "PROCESSING"],
    };
    if (!allowed[order.status].includes(status)) {
      throw new Error(`Transisi status ${order.status} ke ${status} tidak diizinkan.`);
    }
    await tx.update(orders).set({ status, note: note ?? null, updatedAt: new Date() }).where(eq(orders.id, order.id));
    return { ...order, status, note: note ?? null };
  });
}
