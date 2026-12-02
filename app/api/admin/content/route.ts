import { isAdmin } from "../../../../lib/admin-auth";
import { addArticle, addIssue, attachIssuePdf, deleteArticle, deleteIssue, loadContent, saveSettings, seedDefaultsIfEmpty } from "../../../../lib/content";

async function authorize() {
  return isAdmin();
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

  if (action === "settings") {
    const siteTitle = String(body.siteTitle ?? "").trim();
    const about = String(body.about ?? "").trim();
    if (!siteTitle || !about) return Response.json({ error: "Başlık ve hakkımızda metni zorunlu" }, { status: 400 });
    await saveSettings(siteTitle, about);
  } else if (action === "issue:add") {
    const year = Number(body.year);
    const season = String(body.season ?? "").trim();
    const title = String(body.title ?? "").trim();
    const theme = String(body.theme ?? "").trim();
    const status = String(body.status ?? "Taslak").trim();
    if (!year || !season || !title || !theme) return Response.json({ error: "Sayı alanları eksik" }, { status: 400 });
    await addIssue({ id: crypto.randomUUID(), year, season, title, theme, status, sortOrder: Date.now() });
  } else if (action === "issue:delete") {
    await deleteIssue(String(body.id ?? ""));
  } else if (action === "issue:pdf") {
    const id = String(body.id ?? "");
    const pdfUrl = String(body.pdfUrl ?? "");
    const pdfName = String(body.pdfName ?? "").trim();
    if (!id || !pdfName || (!pdfUrl.startsWith("https://") && !pdfUrl.startsWith("/"))) {
      return Response.json({ error: "PDF bilgileri geçersiz" }, { status: 400 });
    }
    await attachIssuePdf(id, pdfUrl, pdfName);
  } else if (action === "article:add") {
    const issueId = String(body.issueId ?? "");
    const category = String(body.category ?? "").trim();
    const author = String(body.author ?? "").trim();
    const title = String(body.title ?? "").trim();
    const excerpt = String(body.excerpt ?? "").trim();
    if (!issueId || !category || !author || !title) return Response.json({ error: "Yazı alanları eksik" }, { status: 400 });
    await addArticle({ id: crypto.randomUUID(), issueId, category, author, title, excerpt });
  } else if (action === "article:delete") {
    await deleteArticle(String(body.id ?? ""));
  } else {
    return Response.json({ error: "Bilinmeyen işlem" }, { status: 400 });
  }

  return Response.json(await loadContent());
}
