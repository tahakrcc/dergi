import { neon } from "@neondatabase/serverless";
import { defaultContent } from "./default-content";
import type { Article, Issue, MagazineContent } from "./content-types";

let schemaPromise: Promise<void> | null = null;

const legacyAbout = "Rölatif Dergi, Marmara Üniversitesi İnsan ve Toplum Bilimleri Fakültesi bünyesinde; öğrencilerin teorik bilgilerini yazım, tasarım, yayın yönetimi ve editoryal süreçlerle birleştirebildiği yarı akademik bir yayın organıdır.";

function databaseUrl() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

function sqlClient() {
  const url = databaseUrl();
  if (!url) throw new Error("DATABASE_URL tanımlı değil. Vercel projesine bir Neon veritabanı bağlayın.");
  return neon(url);
}

async function ensureSchema() {
  if (schemaPromise) return schemaPromise;
  schemaPromise = (async () => {
    const sql = sqlClient();
    await sql`CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY,
      site_title TEXT NOT NULL,
      about TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await sql`CREATE TABLE IF NOT EXISTS issues (
      id TEXT PRIMARY KEY,
      year INTEGER NOT NULL,
      season TEXT NOT NULL,
      title TEXT NOT NULL,
      theme TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Taslak',
      sort_order BIGINT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
    await sql`ALTER TABLE issues ADD COLUMN IF NOT EXISTS pdf_url TEXT`;
    await sql`ALTER TABLE issues ADD COLUMN IF NOT EXISTS pdf_name TEXT`;
    await sql`CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      issue_id TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      author TEXT NOT NULL,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
  })().catch((error) => {
    schemaPromise = null;
    throw error;
  });
  return schemaPromise;
}

export async function loadContent(): Promise<MagazineContent> {
  if (!databaseUrl()) return defaultContent;
  try {
    await ensureSchema();
    const sql = sqlClient();
    const [settingsRows, issueRows, articleRows] = await Promise.all([
      sql`SELECT site_title, about FROM site_settings WHERE id = 1 LIMIT 1`,
      sql`SELECT id, year, season, title, theme, status, sort_order, pdf_url, pdf_name FROM issues ORDER BY sort_order DESC, year DESC`,
      sql`SELECT id, issue_id, category, author, title, excerpt FROM articles ORDER BY created_at ASC`,
    ]);
    const settings = settingsRows[0] as { site_title?: string; about?: string } | undefined;
    const issues = issueRows.map((row) => ({
      id: String(row.id), year: Number(row.year), season: String(row.season), title: String(row.title),
      theme: String(row.theme), status: String(row.status), sortOrder: Number(row.sort_order),
      pdfUrl: row.pdf_url ? String(row.pdf_url) : undefined,
      pdfName: row.pdf_name ? String(row.pdf_name) : undefined,
    })) satisfies Issue[];
    const articles = articleRows.map((row) => ({
      id: String(row.id), issueId: String(row.issue_id), category: String(row.category),
      author: String(row.author), title: String(row.title), excerpt: String(row.excerpt),
    })) satisfies Article[];
    return {
      siteTitle: settings?.site_title ?? defaultContent.siteTitle,
      about: settings?.about === legacyAbout ? defaultContent.about : settings?.about ?? defaultContent.about,
      issues: issues.length ? issues : defaultContent.issues,
      articles: articles.length ? articles : defaultContent.articles,
    };
  } catch (error) {
    console.error("İçerik veritabanından okunamadı, örnek içerik gösteriliyor:", error);
    return defaultContent;
  }
}

export async function seedDefaultsIfEmpty() {
  await ensureSchema();
  const sql = sqlClient();
  const existing = await sql`SELECT id FROM issues LIMIT 1`;
  if (existing.length) return;
  await sql`INSERT INTO site_settings (id, site_title, about)
    VALUES (1, ${defaultContent.siteTitle}, ${defaultContent.about}) ON CONFLICT (id) DO NOTHING`;
  for (const issue of defaultContent.issues) {
    await sql`INSERT INTO issues (id, year, season, title, theme, status, sort_order, pdf_url, pdf_name)
      VALUES (${issue.id}, ${issue.year}, ${issue.season}, ${issue.title}, ${issue.theme}, ${issue.status}, ${issue.sortOrder}, ${issue.pdfUrl ?? null}, ${issue.pdfName ?? null})
      ON CONFLICT (id) DO NOTHING`;
  }
  for (const article of defaultContent.articles) {
    await sql`INSERT INTO articles (id, issue_id, category, author, title, excerpt)
      VALUES (${article.id}, ${article.issueId}, ${article.category}, ${article.author}, ${article.title}, ${article.excerpt})
      ON CONFLICT (id) DO NOTHING`;
  }
}

export async function saveSettings(siteTitle: string, about: string) {
  await ensureSchema();
  const sql = sqlClient();
  await sql`INSERT INTO site_settings (id, site_title, about) VALUES (1, ${siteTitle}, ${about})
    ON CONFLICT (id) DO UPDATE SET site_title = EXCLUDED.site_title, about = EXCLUDED.about, updated_at = NOW()`;
}

export async function addIssue(issue: Issue) {
  await ensureSchema();
  const sql = sqlClient();
  await sql`INSERT INTO issues (id, year, season, title, theme, status, sort_order)
    VALUES (${issue.id}, ${issue.year}, ${issue.season}, ${issue.title}, ${issue.theme}, ${issue.status}, ${issue.sortOrder})`;
}

export async function deleteIssue(id: string) {
  await ensureSchema();
  const sql = sqlClient();
  await sql`DELETE FROM issues WHERE id = ${id}`;
}

export async function attachIssuePdf(id: string, pdfUrl: string, pdfName: string) {
  await ensureSchema();
  const sql = sqlClient();
  await sql`UPDATE issues SET pdf_url = ${pdfUrl}, pdf_name = ${pdfName} WHERE id = ${id}`;
}

export async function addArticle(article: Article) {
  await ensureSchema();
  const sql = sqlClient();
  await sql`INSERT INTO articles (id, issue_id, category, author, title, excerpt)
    VALUES (${article.id}, ${article.issueId}, ${article.category}, ${article.author}, ${article.title}, ${article.excerpt})`;
}

export async function deleteArticle(id: string) {
  await ensureSchema();
  const sql = sqlClient();
  await sql`DELETE FROM articles WHERE id = ${id}`;
}
