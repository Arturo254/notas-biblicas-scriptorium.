import { index, int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const collections = mysqlTable("collections", {
  id: varchar("id", { length: 96 }).primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  accent: varchar("accent", { length: 24 }).notNull().default("amber"),
  clientUpdatedAt: timestamp("clientUpdatedAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [index("collections_user_updated_idx").on(table.userId, table.updatedAt)]);

export const bibleNotes = mysqlTable("bible_notes", {
  id: varchar("id", { length: 96 }).primaryKey(),
  userId: int("userId").notNull(),
  collectionId: varchar("collectionId", { length: 96 }),
  title: varchar("title", { length: 240 }).notNull(),
  content: text("content").notNull(),
  book: varchar("book", { length: 120 }).notNull().default(""),
  tags: json("tags").$type<string[]>().notNull(),
  diagrams: json("diagrams").$type<Array<{ id: string; name: string; code: string; createdAt: string }>>().notNull(),
  references: json("references").$type<Array<{ id: string; book: string; passage: string; note: string }>>().notNull(),
  favorite: mysqlEnum("favorite", ["false", "true"]).notNull().default("false"),
  pinned: mysqlEnum("pinned", ["false", "true"]).notNull().default("false"),
  archived: mysqlEnum("archived", ["false", "true"]).notNull().default("false"),
  clientUpdatedAt: timestamp("clientUpdatedAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [
  index("bible_notes_user_updated_idx").on(table.userId, table.updatedAt),
  index("bible_notes_user_collection_idx").on(table.userId, table.collectionId),
]);

export type Collection = typeof collections.$inferSelect;
export type InsertCollection = typeof collections.$inferInsert;
export type BibleNote = typeof bibleNotes.$inferSelect;
export type InsertBibleNote = typeof bibleNotes.$inferInsert;
