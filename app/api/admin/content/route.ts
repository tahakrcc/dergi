import { eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { articles, issues, siteSettings } from "../../../../db/schema";
import { getAdminUser } from "../../../../lib/admin-auth";
import { loadContent, seedDefaultsIfEmpty } from "../../../../lib/content";

async function authorize() {
  const result = await getAdminUser();
  return result.authorized;
}

export async function GET() {
  if (!(await authorize())) return Response.json({ error: "Yetkisiz erişim" }, { status: 403 });
  await seedDefaultsIfEmpty();
  return Response.json(await loadContent());
}

export async function PUT(request: Request) {
  if (!(await authorize())) return Response.json({ error: "Yetkisiz erişim" }, { status: 403 });
  await seedDefaultsIfEmpty();
  const body = await request.json() as Record<string, unknown>;
  const action = String(body.action ?? "");
  const db = getDb();

  if (action === "settings") {
    const siteTitle = String(body.siteTitle ?? "").trim();
    const about = String(body.about ?? "").trim();
    if (!siteTitle || !about) return Response.json({ error: "Başlık ve hakkımızda metni zorunlu" }, { status: 400 });
    await db.insert(siteSettings).values({ id: 1, siteTitle, about }).onConflictDoUpdate({ target: siteSettings.id, set: { siteTitle, about, updatedAt: new Date().toISOString() } });
  } else if (action === "issue:add") {
    const year = Number(body.year);
    const season = String(body.season ?? "").trim();
    const title = String(body.title ?? "").trim();
    const theme = String(body.theme ?? "").trim();
    const status = String(body.status ?? "Taslak").trim();
    if (!year || !season || !title || !theme) return Response.json({ error: "Sayı alanları eksik" }, { status: 400 });
    await db.insert(issues).values({ id: crypto.randomUUID(), year, season, title, theme, status, sortOrder: Date.now() });
  } else if (action === "issue:delete") {
    await db.delete(issues).where(eq(issues.id, String(body.id ?? "")));
  } else if (action === "article:add") {
    const issueId = String(body.issueId ?? "");
    const category = String(body.category ?? "").trim();
    const author = String(body.author ?? "").trim();
    const title = String(body.title ?? "").trim();
    const excerpt = String(body.excerpt ?? "").trim();
    if (!issueId || !category || !author || !title) return Response.json({ error: "Yazı alanları eksik" }, { status: 400 });
    await db.insert(articles).values({ id: crypto.randomUUID(), issueId, category, author, title, excerpt });
  } else if (action === "article:delete") {
    await db.delete(articles).where(eq(articles.id, String(body.id ?? "")));
  } else {
    return Response.json({ error: "Bilinmeyen işlem" }, { status: 400 });
  }

  return Response.json(await loadContent());
}
