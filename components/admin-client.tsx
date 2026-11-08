"use client";

import { useState } from "react";
import Link from "next/link";
import type { MagazineContent } from "../lib/content-types";

export function AdminClient({ initialContent, displayName, signOutPath }: { initialContent: MagazineContent; displayName: string; signOutPath: string }) {
  const [content, setContent] = useState(initialContent);
  const [tab, setTab] = useState<"general" | "issues" | "articles">("general");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function mutate(payload: Record<string, unknown>) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/content", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json() as MagazineContent & { error?: string };
      if (!response.ok) throw new Error(data.error || "İşlem başarısız");
      setContent(data); setMessage("Değişiklikler kaydedildi ve yayına yansıdı.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "İşlem başarısız"); }
    finally { setBusy(false); }
  }

  return <main className="admin-page">
    <header className="admin-header"><Link className="brand" href="/"><span className="brand-mark">R</span><span><strong>Rölatif</strong><small>dergi</small></span></Link><div><span>{displayName}</span><a href={signOutPath} target="_top">Çıkış</a></div></header>
    <div className="admin-wrap"><aside><p className="eyebrow">İçerik yönetimi</p><h1>Yönetim paneli</h1><nav><button className={tab==="general"?"active":""} onClick={()=>setTab("general")}>Genel ayarlar</button><button className={tab==="issues"?"active":""} onClick={()=>setTab("issues")}>Dergi sayıları</button><button className={tab==="articles"?"active":""} onClick={()=>setTab("articles")}>Yazılar</button></nav><Link href="/" className="site-return">← Siteyi görüntüle</Link></aside>
      <section className="admin-content">{message&&<div className="notice">{message}</div>}{tab==="general"&&<GeneralForm content={content} busy={busy} save={mutate}/>} {tab==="issues"&&<IssuePanel content={content} busy={busy} mutate={mutate}/>} {tab==="articles"&&<ArticlePanel content={content} busy={busy} mutate={mutate}/>}</section>
    </div>
  </main>;
}

function GeneralForm({content,busy,save}:{content:MagazineContent;busy:boolean;save:(payload:Record<string,unknown>)=>void}) {
  const [siteTitle,setSiteTitle]=useState(content.siteTitle); const [about,setAbout]=useState(content.about);
  return <form onSubmit={(e)=>{e.preventDefault();save({action:"settings",siteTitle,about});}}><p className="eyebrow">Genel</p><h2>Site bilgileri</h2><label>Site adı<input value={siteTitle} onChange={(e)=>setSiteTitle(e.target.value)}/></label><label>Hakkımızda metni<textarea rows={7} value={about} onChange={(e)=>setAbout(e.target.value)}/></label><button className="primary-button" disabled={busy}>{busy?"Kaydediliyor…":"Değişiklikleri kaydet"}</button></form>;
}

function IssuePanel({content,busy,mutate}:{content:MagazineContent;busy:boolean;mutate:(payload:Record<string,unknown>)=>void}) {
  return <div><p className="eyebrow">Arşiv</p><h2>Dergi sayıları</h2><div className="admin-list">{content.issues.map((issue)=><div className="admin-row" key={issue.id}><div><strong>{issue.title}</strong><small>{issue.year} · {issue.season} · {issue.theme}</small></div><button disabled={busy} onClick={()=>mutate({action:"issue:delete",id:issue.id})}>Sil</button></div>)}</div><form onSubmit={(e)=>{e.preventDefault();const form=new FormData(e.currentTarget);mutate({action:"issue:add",year:Number(form.get("year")),season:form.get("season"),title:form.get("title"),theme:form.get("theme"),status:form.get("status")});e.currentTarget.reset();}}><h3>Yeni sayı ekle</h3><div className="form-grid"><label>Yıl<input name="year" type="number" defaultValue="2026" required/></label><label>Dönem<input name="season" placeholder="Bahar" required/></label><label>Başlık<input name="title" placeholder="Sayı 02" required/></label><label>Durum<select name="status"><option>Hazırlanıyor</option><option>Yayında</option><option>Taslak</option></select></label><label className="full">Tema<input name="theme" placeholder="Sayı teması" required/></label></div><button className="primary-button" disabled={busy}>Sayı ekle</button></form></div>;
}

function ArticlePanel({content,busy,mutate}:{content:MagazineContent;busy:boolean;mutate:(payload:Record<string,unknown>)=>void}) {
  return <div><p className="eyebrow">İçerik</p><h2>Yazılar</h2><div className="admin-list">{content.articles.map((article)=><div className="admin-row" key={article.id}><div><strong>{article.title}</strong><small>{article.author} · {article.category}</small></div><button disabled={busy} onClick={()=>mutate({action:"article:delete",id:article.id})}>Sil</button></div>)}</div><form onSubmit={(e)=>{e.preventDefault();const form=new FormData(e.currentTarget);mutate({action:"article:add",issueId:form.get("issueId"),category:form.get("category"),author:form.get("author"),title:form.get("title"),excerpt:form.get("excerpt")});e.currentTarget.reset();}}><h3>Yeni yazı ekle</h3><div className="form-grid"><label className="full">Bağlı sayı<select name="issueId">{content.issues.map((issue)=><option key={issue.id} value={issue.id}>{issue.year} · {issue.title}</option>)}</select></label><label>Kategori<input name="category" required/></label><label>Yazar<input name="author" required/></label><label className="full">Başlık<input name="title" required/></label><label className="full">Kısa özet<textarea name="excerpt" rows={4}/></label></div><button className="primary-button" disabled={busy}>Yazı ekle</button></form></div>;
}
