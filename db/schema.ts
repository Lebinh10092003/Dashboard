import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  email: text("email").primaryKey(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull().default("admin"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  lastSeenAt: text("last_seen_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const connectors = sqliteTable("connectors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ownerEmail: text("owner_email").notNull().references(() => users.email),
  provider: text("provider", { enum: ["facebook", "zalo"] }).notNull(),
  name: text("name").notNull(),
  externalId: text("external_id").notNull(),
  tokenCipher: text("token_cipher").notNull(),
  tokenIv: text("token_iv").notNull(),
  apiVersion: text("api_version").notNull(),
  status: text("status").notNull().default("pending"),
  lastError: text("last_error"),
  lastSyncedAt: text("last_synced_at"),
  syncInterval: integer("sync_interval").notNull().default(60),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("connectors_owner_provider_external_idx").on(table.ownerEmail, table.provider, table.externalId),
  index("connectors_owner_idx").on(table.ownerEmail),
]);

export const socialPosts = sqliteTable("social_posts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ownerEmail: text("owner_email").notNull().references(() => users.email),
  connectorId: integer("connector_id").notNull().references(() => connectors.id),
  providerPostId: text("provider_post_id").notNull(),
  provider: text("provider", { enum: ["facebook", "zalo"] }).notNull(),
  channelName: text("channel_name").notNull(),
  message: text("message").notNull().default(""),
  permalink: text("permalink").notNull().default(""),
  publishedAt: text("published_at").notNull(),
  likes: integer("likes").notNull().default(0),
  comments: integer("comments").notNull().default(0),
  shares: integer("shares").notNull().default(0),
  reach: integer("reach").notNull().default(0),
  impressions: integer("impressions").notNull().default(0),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("social_posts_connector_post_idx").on(table.connectorId, table.providerPostId),
  index("social_posts_owner_published_idx").on(table.ownerEmail, table.publishedAt),
]);

export const syncRuns = sqliteTable("sync_runs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ownerEmail: text("owner_email").notNull().references(() => users.email),
  connectorId: integer("connector_id").references(() => connectors.id),
  startedAt: text("started_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  completedAt: text("completed_at"),
  status: text("status").notNull().default("running"),
  fetchedCount: integer("fetched_count").notNull().default(0),
  error: text("error"),
}, (table) => [index("sync_runs_owner_started_idx").on(table.ownerEmail, table.startedAt)]);

export const sheetConfigs = sqliteTable("sheet_configs", {
  ownerEmail: text("owner_email").primaryKey().references(() => users.email),
  endpoint: text("endpoint").notNull(),
  sheetName: text("sheet_name").notNull().default("Dashboard MXH"),
  secretCipher: text("secret_cipher").notNull(),
  secretIv: text("secret_iv").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
