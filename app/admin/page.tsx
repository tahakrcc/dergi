import { AdminClient } from "../../components/admin-client";
import { chatGPTSignInPath, chatGPTSignOutPath, getChatGPTUser } from "../chatgpt-auth";
import { getAdminUser } from "../../lib/admin-auth";
import { loadContent, seedDefaultsIfEmpty } from "../../lib/content";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getChatGPTUser();
  if (!user) return <AdminGate title="Yönetim paneli"><p>İçerikleri düzenlemek için ChatGPT hesabınızla giriş yapın.</p><a className="primary-link" href={chatGPTSignInPath("/admin")} target="_top">ChatGPT ile giriş yap</a></AdminGate>;

  const access = await getAdminUser();
  if (!access.authorized) return <AdminGate title="Bu hesap yetkili değil"><p>{user.email} hesabının yönetim izni bulunmuyor.</p><a href="/">Siteye dön</a></AdminGate>;

  await seedDefaultsIfEmpty();
  const content = await loadContent();
  return <AdminClient initialContent={content} displayName={user.displayName} signOutPath={chatGPTSignOutPath("/")} />;
}

function AdminGate({ title, children }: { title: string; children: React.ReactNode }) {
  return <main className="admin-gate"><div><a className="brand" href="/"><span className="brand-mark">R</span><span><strong>Rölatif</strong><small>dergi</small></span></a><p className="eyebrow">Güvenli yönetim</p><h1>{title}</h1>{children}</div></main>;
}
