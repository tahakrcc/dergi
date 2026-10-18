import { asc, desc } from "drizzle-orm";
import { getDb } from "../db";
import { articles, issues, siteSettings } from "../db/schema";
import { defaultContent } from "./default-content";
import type { MagazineContent } from "./content-types";

export async function loadContent(): Promise<MagazineContent> {
  const db = getDb();
  const [settingsRows, issueRows, articleRows] = await Promise.all([
    db.select().from(siteSettings).limit(1),
    db.select().from(issues).orderBy(desc(issues.sortOrder), desc(issues.year)),
    db.select().from(articles).orderBy(asc(articles.createdAt)),
  ]);

  const settings = settingsRows[0];
  return {
    siteTitle: settings?.siteTitle ?? defaultContent.siteTitle,
    about: settings?.about ?? defaultContent.about,
    issues: issueRows.length ? issueRows.map(({ createdAt: _createdAt, ...issue }) => issue) : defaultContent.issues,
    articles: articleRows.length ? articleRows.map(({ createdAt: _createdAt, ...article }) => article) : defaultContent.articles,
  };
}

export async function seedDefaultsIfEmpty() {
  const db = getDb();
  const existing = await db.select({ id: issues.id }).from(issues).limit(1);
  if (existing.length) return;

  await db.insert(siteSettings).values({ id: 1, siteTitle: defaultContent.siteTitle, about: defaultContent.about }).onConflictDoNothing();
  await db.insert(issues).values(defaultContent.issues);
  await db.insert(articles).values(defaultContent.articles);
}
