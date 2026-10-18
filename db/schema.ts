import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey(),
  siteTitle: text("site_title").notNull(),
  about: text("about").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const issues = sqliteTable("issues", {
  id: text("id").primaryKey(),
  year: integer("year").notNull(),
  season: text("season").notNull(),
  title: text("title").notNull(),
  theme: text("theme").notNull(),
  status: text("status").notNull().default("Taslak"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const articles = sqliteTable("articles", {
  id: text("id").primaryKey(),
  issueId: text("issue_id").notNull().references(() => issues.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  author: text("author").notNull(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
