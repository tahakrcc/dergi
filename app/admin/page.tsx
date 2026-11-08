import { AdminClient } from "../../components/admin-client";
import { adminPasswordConfigured, isAdmin } from "../../lib/admin-auth";
import { loadContent, seedDefaultsIfEmpty } from "../../lib/content";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!(await isAdmin())) {
    const params = await searchParams;
    return <AdminGate configured={adminPasswordConfigured()} error={params.error === "1"} />;
  }

  await seedDefaultsIfEmpty();
  const content = await loadContent();
  return <AdminClient initialContent={content} displayName="Yönetici" signOutPath="/api/admin/logout" />;
}

function AdminGate({ configured, error }: { configured: boolean; error: boolean }) {
  return <main className="admin-gate"><div>
    <Link className="brand" href="/"><span className="brand-mark">R</span><span><strong>Rölatif</strong><small>dergi</small></span></Link>
    <p className="eyebrow">Güvenli yönetim</p><h1>Yönetim paneli</h1>
    {!configured ? <p>Vercel proje ayarlarında <code>ADMIN_PASSWORD</code> ve <code>DATABASE_URL</code> değişkenlerini tanımlayın.</p> : <form action="/api/admin/login" method="post"><label>Yönetici şifresi<input name="password" type="password" autoComplete="current-password" required /></label>{error&&<p className="login-error">Şifre hatalı.</p>}<button className="primary-button">Giriş yap</button></form>}
    <Link className="admin-back-link" href="/">← Siteye dön</Link>
  </div></main>;
}
