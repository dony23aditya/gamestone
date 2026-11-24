import {
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing OAuth and local email/password auth.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    /** Manus OAuth identifier or a stable local_* identifier. */
    openId: varchar("openId", { length: 128 }).notNull().unique(),
    name: text("name"),
    email: varchar("email", { length: 320 }),
    passwordHash: varchar("passwordHash", { length: 255 }),
    loginMethod: varchar("loginMethod", { length: 64 }),
    role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
    accountType: mysqlEnum("accountType", ["customer", "agent"]).default("customer").notNull(),
    status: mysqlEnum("status", ["active", "suspended"]).default("active").notNull(),
    balance: int("balance").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  },
  table => [uniqueIndex("users_email_unique").on(table.email)],
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const products = mysqlTable(
  "products",
  {
    id: int("id").autoincrement().primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    subtitle: varchar("subtitle", { length: 160 }).notNull(),
    category: mysqlEnum("category", ["game", "pulsa", "data", "voucher"]).notNull(),
    provider: varchar("provider", { length: 120 }).notNull(),
    costPrice: int("costPrice").default(0).notNull(),
    price: int("price").notNull(),
    oldPrice: int("oldPrice"),
    tag: varchar("tag", { length: 80 }),
    meta: varchar("meta", { length: 160 }).notNull(),
    image: varchar("image", { length: 500 }),
    accent: varchar("accent", { length: 255 }).notNull(),
    badgeTone: mysqlEnum("badgeTone", ["amber", "cyan", "lime"]),
    active: int("active").default(1).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    uniqueIndex("products_slug_unique").on(table.slug),
    index("products_category_active_idx").on(table.category, table.active),
  ],
);

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

export const siteContent = mysqlTable(
  "siteContent",
  {
    id: int("id").autoincrement().primaryKey(),
    contentKey: varchar("contentKey", { length: 80 }).notNull(),
    value: text("value").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [uniqueIndex("site_content_key_unique").on(table.contentKey)],
);

export type SiteContent = typeof siteContent.$inferSelect;

export const orders = mysqlTable(
  "orders",
  {
    id: int("id").autoincrement().primaryKey(),
    orderNumber: varchar("orderNumber", { length: 32 }).notNull(),
    userId: int("userId").notNull(),
    productId: int("productId").notNull(),
    productTitle: varchar("productTitle", { length: 160 }).notNull(),
    productSubtitle: varchar("productSubtitle", { length: 160 }).notNull(),
    recipient: varchar("recipient", { length: 160 }).notNull(),
    serverId: varchar("serverId", { length: 80 }),
    paymentMethod: varchar("paymentMethod", { length: 32 }).notNull(),
    productAmount: int("productAmount").notNull(),
    serviceFee: int("serviceFee").notNull(),
    totalAmount: int("totalAmount").notNull(),
    status: mysqlEnum("status", [
      "PENDING PAYMENT",
      "PROCESSING",
      "SUCCESS",
      "FAILED",
    ]).default("PENDING PAYMENT").notNull(),
    note: text("note"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    uniqueIndex("orders_number_unique").on(table.orderNumber),
    index("orders_user_created_idx").on(table.userId, table.createdAt),
    index("orders_status_idx").on(table.status),
  ],
);

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export const deposits = mysqlTable(
  "deposits",
  {
    id: int("id").autoincrement().primaryKey(),
    depositNumber: varchar("depositNumber", { length: 32 }).notNull(),
    userId: int("userId").notNull(),
    method: mysqlEnum("method", ["VA", "QRIS", "TRANSFER"]).notNull(),
    amount: int("amount").notNull(),
    status: mysqlEnum("status", ["PENDING", "PAID", "FAILED", "CANCELLED"]).default("PENDING").notNull(),
    reference: varchar("reference", { length: 160 }),
    note: text("note"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    uniqueIndex("deposits_number_unique").on(table.depositNumber),
    index("deposits_user_created_idx").on(table.userId, table.createdAt),
    index("deposits_status_idx").on(table.status),
  ],
);

export type Deposit = typeof deposits.$inferSelect;
export type InsertDeposit = typeof deposits.$inferInsert;

export const ledgerEntries = mysqlTable(
  "ledgerEntries",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    direction: mysqlEnum("direction", ["CREDIT", "DEBIT"]).notNull(),
    amount: int("amount").notNull(),
    balanceBefore: int("balanceBefore").notNull(),
    balanceAfter: int("balanceAfter").notNull(),
    reason: varchar("reason", { length: 80 }).notNull(),
    referenceType: varchar("referenceType", { length: 40 }),
    referenceId: varchar("referenceId", { length: 80 }),
    note: text("note"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("ledger_user_created_idx").on(table.userId, table.createdAt)],
);

export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type InsertLedgerEntry = typeof ledgerEntries.$inferInsert;
