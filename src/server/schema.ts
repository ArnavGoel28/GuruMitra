import { boolean, date, index, integer, json, jsonb, pgTable, primaryKey, text, timestamp, bigint } from "drizzle-orm/pg-core";

const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updated = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();
const owner = () => text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });

// Identity tables, in the shape Better Auth expects.
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role", { enum: ["teacher", "student", "admin"] }),
  language: text("language").notNull().default("English"),
  suspended: boolean("suspended").notNull().default(false),
  createdAt: created(),
  updatedAt: updated(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: owner(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("session_user").on(t.userId)]);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  userId: owner(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("account_user").on(t.userId)]);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("verification_identifier").on(t.identifier)]);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

// One lesson in the teacher's repeating week. weekday: 1 = Monday.
export const slot = pgTable("slot", {
  id: text("id").primaryKey(),
  userId: owner(),
  weekday: integer("weekday").notNull(),
  start: text("start").notNull(),
  className: text("class_name").notNull(),
  subject: text("subject").notNull(),
}, (t) => [index("slot_user").on(t.userId, t.weekday)]);

export const document = pgTable("document", {
  id: text("id").primaryKey(),
  userId: owner(),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  content: jsonb("content").notNull(),
  // Set on a lesson plan written for one lesson on one day.
  slotId: text("slot_id").references(() => slot.id, { onDelete: "set null" }),
  forDate: date("for_date"),
  createdAt: created(),
  updatedAt: updated(),
}, (t) => [index("document_user").on(t.userId, t.updatedAt)]);

export const conversation = pgTable("conversation", {
  id: text("id").primaryKey(),
  userId: owner(),
  title: text("title").notNull(),
  // json rather than jsonb keeps key order, which the model's prompt cache depends on.
  messages: json("messages").notNull(),
  updatedAt: updated(),
}, (t) => [index("conversation_user").on(t.userId, t.updatedAt)]);

// Request counters. subject is a user ID or "everyone"; period is a minute or a day.
export const usage = pgTable("usage", {
  subject: text("subject").notNull(),
  period: text("period").notNull(),
  count: integer("count").notNull(),
}, (t) => [primaryKey({ columns: [t.subject, t.period] })]);
