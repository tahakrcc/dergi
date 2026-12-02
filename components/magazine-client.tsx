"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { principles } from "../lib/default-content";
import type { Article, Issue, MagazineContent } from "../lib/content-types";
import { PdfIssueReader } from "./pdf-issue-reader";

type SearchEntry = { id: string; title: string; text: string; target: string };

function BrandMark({ className = "brand-mark" }: { className?: string }) {
  return <span className={className} aria-hidden="true"><Image src="/rolatif-mark.png" alt="" width={1106} height={1422} priority /></span>;
}

function countOccurrences(text: string, query: string) {
  if (!query) return 0;
  return text.toLocaleLowerCase("tr").split(query.toLocaleLowerCase("tr")).length - 1;
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "giu"));
  return <>{parts.map((part, index) => part.toLocaleLowerCase("tr") === query.toLocaleLowerCase("tr") ? <mark key={index}>{part}</mark> : part)}</>;
}

export function MagazineClient({ initialContent }: { initialContent: MagazineContent }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeYear, setActiveYear] = useState<number | "all">("all");
  const [current, setCurrent] = useState(0);
  const [readerIssue, setReaderIssue] = useState<Issue | null>(null);
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [loaderLeaving, setLoaderLeaving] = useState(false);

  const years = useMemo(() => [...new Set(initialContent.issues.map((issue) => issue.year))].sort((a, b) => b - a), [initialContent.issues]);
  const visibleIssues = activeYear === "all" ? initialContent.issues : initialContent.issues.filter((issue) => issue.year === activeYear);
  const searchEntries = useMemo<SearchEntry[]>(() => [
    { id: "about", title: "Hakkımızda", text: initialContent.about, target: "hakkimizda" },
    ...principles.map((item, index) => ({ id: `principle-${index}`, title: item.title, text: `${item.title} ${item.text}`, target: "ilkeler" })),
    ...initialContent.issues.map((issue) => ({ id: issue.id, title: `${issue.year} ${issue.season} · ${issue.title}`, text: `${issue.title} ${issue.theme} ${issue.status}`, target: issue.id })),
    ...initialContent.articles.map((article) => ({ id: article.id, title: article.title, text: `${article.title} ${article.author} ${article.category} ${article.excerpt}`, target: article.issueId })),
  ], [initialContent]);
  const results = useMemo(() => {
    const clean = query.trim();
    if (clean.length < 2) return [];
    return searchEntries.map((entry) => ({ ...entry, count: countOccurrences(entry.text, clean) })).filter((entry) => entry.count > 0);
  }, [query, searchEntries]);
  const occurrences = results.flatMap((result) => Array.from({ length: result.count }, () => result));

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [activeYear]);

  useEffect(() => {
    const startedAt = performance.now();
    let exitTimer = 0;
    let hideTimer = 0;
    let safetyTimer = 0;
    let closing = false;
    const closeLoader = () => {
      if (closing) return;
      closing = true;
      const minimumWait = Math.max(0, 850 - (performance.now() - startedAt));
      exitTimer = window.setTimeout(() => {
        setLoaderLeaving(true);
        hideTimer = window.setTimeout(() => setLoaderVisible(false), 450);
      }, minimumWait);
    };
    if (document.readyState === "complete") closeLoader();
    else window.addEventListener("load", closeLoader, { once: true });
    safetyTimer = window.setTimeout(closeLoader, 2600);
    return () => {
      window.removeEventListener("load", closeLoader);
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  function goTo(target: SearchEntry) {
    setActiveYear("all");
    setSearchOpen(false);
    setTimeout(() => document.getElementById(target.target)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  }

  function navigateMatch(direction: number) {
    if (!occurrences.length) return;
    const next = (current + direction + occurrences.length) % occurrences.length;
    setCurrent(next);
    goTo(occurrences[next]);
  }

  return <>
    {loaderVisible && <div className={`site-loader ${loaderLeaving ? "leaving" : ""}`} role="status" aria-live="polite">
      <div className="site-loader-orbit" aria-hidden="true" />
      <div className="site-loader-center"><BrandMark className="site-loader-mark"/><strong>{initialContent.siteTitle}</strong><small>Dergi hazırlanıyor</small><div className="site-loader-line"><span /></div></div>
    </div>}
    <header className="site-header">
      <a className="brand" href="#top"><BrandMark/><span><strong>{initialContent.siteTitle}</strong><small>dergi</small></span></a>
      <nav className="desktop-nav"><a href="#hakkimizda">Hakkımızda</a><a href="#arsiv">Sayılar</a><a href="#ilkeler">Yayın İlkeleri</a></nav>
      <div className="header-actions"><button className="round-button" aria-label="Site genelinde ara" onClick={() => setSearchOpen(true)}>⌕</button><button className="menu-button" onClick={() => setMenuOpen(true)}>Menü <span>☰</span></button></div>
    </header>

    <aside className={`drawer ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
      <div className="drawer-head"><p className="eyebrow">Keşfet</p><button className="round-button dark" onClick={() => setMenuOpen(false)}>×</button></div>
      <nav className="drawer-links">
        <a href="#hakkimizda" onClick={() => setMenuOpen(false)}><span>01</span>Hakkımızda</a><a href="#arsiv" onClick={() => setMenuOpen(false)}><span>02</span>Dergi Arşivi</a><a href="#ilkeler" onClick={() => setMenuOpen(false)}><span>03</span>Yayın İlkeleri</a><a href="/rolatif-yayin-ilkeleri-ve-yazar-onam.pdf" target="_blank"><span>04</span>Yazar Onam PDF</a>
      </nav>
      <div className="drawer-years"><p>Sayıları yıla göre filtrele</p><YearFilters years={years} value={activeYear} onChange={(year) => { setActiveYear(year); setMenuOpen(false); }} /></div>
      <a className="admin-link" href="/admin">Yönetim paneli <span>→</span></a>
    </aside>
    {menuOpen && <button className="scrim" aria-label="Menüyü kapat" onClick={() => setMenuOpen(false)} />}

    <main>
      <section className="hero" id="top"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><p className="eyebrow">Sosyal ve Beşeri Bilimler Dergisi</p><h1><span>Teorilerden pratiğe,</span><em>akademik çalışmalara</em><span>atılan ilk adım.</span></h1><p className="hero-copy">Lisans öğrencilerinin teorik bilgilerini akademik uygulama ile birleştirmelerine imkân tanıyan ve profesyonel yayıncılık süreçlerine hazırlayan yarı akademik yayın organı.</p><button className="hero-search" onClick={() => setSearchOpen(true)}><span>⌕</span><span>Dergide bir konu, yazar veya kelime ara…</span><kbd>⌘ K</kbd></button><div className="hero-meta"><span>Akademik makale</span><span>Kitap & film incelemesi</span><span>Deneme</span></div></section>

      <section className="section-grid about" id="hakkimizda" data-reveal><span className="section-index">01</span><div><p className="eyebrow">Hakkımızda</p><h2>Akademik merakı, yayıncılık pratiğiyle buluşturuyoruz.</h2></div><div className="about-copy"><p><Highlight text={initialContent.about} query={query}/></p><div className="discipline-list">{["Tarih","Coğrafya","Sosyoloji","Sanat Tarihi","Felsefe","Psikoloji"].map((item)=><span key={item}>{item}</span>)}</div></div></section>

      <section className="archive" id="arsiv"><div className="archive-intro" data-reveal><p className="eyebrow">Dergi arşivi</p><h2>Her dönem, yeni bir bakış açısı.</h2></div><div className="archive-toolbar" data-reveal><YearFilters years={years} value={activeYear} onChange={setActiveYear} dark/><span>{visibleIssues.length} sayı gösteriliyor</span></div><div className="issue-grid">{visibleIssues.map((issue,index)=><article className="issue-card" id={issue.id} key={issue.id} data-reveal><div className="issue-number"><span>{issue.year} · {issue.season}</span><span className="status-badge">{issue.status}</span></div><button className="issue-cover" onClick={()=>setReaderIssue(issue)} aria-label={`${issue.title} sayısını oku`}><b>{String(index+1).padStart(2,"0")}</b><span>Sayfaları aç →</span></button><h3><Highlight text={issue.title} query={query}/></h3><p className="issue-theme"><Highlight text={issue.theme} query={query}/></p><div className="article-list">{initialContent.articles.filter((article)=>article.issueId===issue.id).map((article)=><div className="article-item" key={article.id}><strong><Highlight text={article.title} query={query}/></strong><small>{article.category} · {article.author}</small></div>)}</div><button className="read-issue-button" onClick={()=>setReaderIssue(issue)}>Sayıyı sayfa sayfa oku <span>→</span></button></article>)}</div></section>

      <section className="section-grid principles" id="ilkeler" data-reveal><span className="section-index">02</span><div><p className="eyebrow">Yayın ilkeleri</p><h2>Lisans öğrencilerinin çalışmalarına alan açan yarı akademik yayın.</h2><a className="document-button" href="/rolatif-yayin-ilkeleri-ve-yazar-onam.pdf" target="_blank">Belgenin tamamını aç <span>↗</span></a></div><div className="principles-list">{principles.map((item,index)=><details key={item.title} open={index===0}><summary><span>{String(index+1).padStart(2,"0")}</span><Highlight text={item.title} query={query}/></summary><p><Highlight text={item.text} query={query}/></p></details>)}</div></section>
    </main>

    <footer><div className="brand"><BrandMark/><span><strong>{initialContent.siteTitle}</strong><small>dergi</small></span></div><p>Sosyal ve Beşeri Bilimler Dergisi</p><a href="/admin">Yönetim</a></footer>

    <section className={`search-panel ${searchOpen ? "open" : ""}`} aria-hidden={!searchOpen}><div className="search-shell"><div className="search-top"><p className="eyebrow">Site genelinde arama</p><button className="round-button dark" onClick={()=>setSearchOpen(false)}>×</button></div><input autoFocus={searchOpen} value={query} onChange={(event)=>{setQuery(event.target.value);setCurrent(0);}} placeholder="Aranacak kelimeyi yazın"/><div className="search-status"><strong>{query.trim().length<2?"En az 2 karakter yazın":occurrences.length?`${current+1} / ${occurrences.length} eşleşme`:"Sonuç bulunamadı"}</strong><div><button onClick={()=>navigateMatch(-1)}>↑</button><button onClick={()=>navigateMatch(1)}>↓</button></div></div><div className="search-results">{results.map((result)=><button key={result.id} onClick={()=>goTo(result)}><span><Highlight text={result.title} query={query}/></span><small>{result.count} eşleşme →</small></button>)}</div></div></section>

    {readerIssue && (readerIssue.pdfUrl ? <PdfIssueReader issue={readerIssue} siteTitle={initialContent.siteTitle} onClose={()=>setReaderIssue(null)}/> : <IssueReader issue={readerIssue} articles={initialContent.articles.filter((article)=>article.issueId===readerIssue.id)} siteTitle={initialContent.siteTitle} onClose={()=>setReaderIssue(null)} />)}
  </>;
}

function IssueReader({issue,articles,siteTitle,onClose}:{issue:Issue;articles:Article[];siteTitle:string;onClose:()=>void}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [pageIndex,setPageIndex] = useState(0);
  const pages = useMemo(() => ["cover","contents",...articles.map((article)=>article.id),"back"], [articles]);

  const goToPage = useCallback((next:number) => {
    const index = Math.max(0,Math.min(pages.length-1,next));
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({left:index*track.clientWidth,behavior:"smooth"});
    setPageIndex(index);
  }, [pages.length]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event:KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") goToPage(pageIndex-1);
      if (event.key === "ArrowRight") goToPage(pageIndex+1);
    }
    window.addEventListener("keydown",onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown",onKeyDown);
    };
  }, [onClose,pageIndex,goToPage]);

  function updatePageFromScroll() {
    const track = trackRef.current;
    if (!track?.clientWidth) return;
    setPageIndex(Math.round(track.scrollLeft/track.clientWidth));
  }

  return <section className="reader-overlay" role="dialog" aria-modal="true" aria-label={`${issue.title} dergi okuyucu`}>
    <header className="reader-header"><div><p>{siteTitle}</p><strong>{issue.title} · {issue.year} {issue.season}</strong></div><div className="reader-header-actions"><span>{pageIndex+1} / {pages.length}</span><button onClick={onClose} aria-label="Okuyucuyu kapat">×</button></div></header>
    <div className="reader-stage">
      <button className="reader-arrow previous" onClick={()=>goToPage(pageIndex-1)} disabled={pageIndex===0} aria-label="Önceki sayfa">←</button>
      <div className="reader-track" ref={trackRef} onScroll={updatePageFromScroll}>
        <article className="magazine-page cover-page"><span className="page-kicker">{issue.year} · {issue.season}</span><div className="cover-orbit"/><p className="cover-brand">{siteTitle}</p><h2>{issue.title}</h2><p>{issue.theme}</p><small>Okumak için sola kaydırın</small></article>
        <article className="magazine-page contents-page"><span className="page-kicker">İçindekiler</span><h2>Bu sayıda</h2><ol>{articles.length ? articles.map((article,index)=><li key={article.id}><span>{String(index+1).padStart(2,"0")}</span><div><strong>{article.title}</strong><small>{article.category} · {article.author}</small></div></li>) : <li><div><strong>İçerikler hazırlanıyor</strong><small>Yeni yazılar yönetim panelinden eklendiğinde burada görünecek.</small></div></li>}</ol></article>
        {articles.map((article,index)=><article className="magazine-page article-page" key={article.id}><div className="page-rule"><span>{article.category}</span><span>{String(index+3).padStart(2,"0")}</span></div><p className="article-author">{article.author}</p><h2>{article.title}</h2><p className="article-lead">{article.excerpt}</p><div className="article-columns"><p>{article.excerpt} Bu yazı, derginin disiplinlerarası yaklaşımı içinde konuyu farklı bakış açılarıyla ele alır. Tam metin yayına hazırlandığında içerik yönetim panelinden güncellenebilir.</p><p>Rölatif Dergi, akademik merakı erişilebilir bir yayın deneyimiyle buluşturur. Okur, sayfalar arasında sağa ve sola kaydırarak bu sayının bütün içeriklerini keşfedebilir.</p></div></article>)}
        <article className="magazine-page back-page"><span className="page-kicker">Son sayfa</span><div><p className="cover-brand">{siteTitle}</p><h2>Bir sonraki sayıda yeniden buluşmak üzere.</h2><p>Yayın ilkeleri ve yazar onam belgesine ana sayfadan ulaşabilirsiniz.</p></div><button onClick={onClose}>Arşive dön</button></article>
      </div>
      <button className="reader-arrow next" onClick={()=>goToPage(pageIndex+1)} disabled={pageIndex===pages.length-1} aria-label="Sonraki sayfa">→</button>
    </div>
    <div className="reader-footer"><span>Sayfayı parmağınızla sağa-sola kaydırın</span><div>{pages.map((page,index)=><button key={page} className={pageIndex===index?"active":""} onClick={()=>goToPage(index)} aria-label={`${index+1}. sayfaya git`}/>)}</div></div>
  </section>;
}

function YearFilters({years,value,onChange,dark=false}:{years:number[];value:number|"all";onChange:(year:number|"all")=>void;dark?:boolean}) {
  return <div className={`year-filters ${dark?"dark":""}`}><button className={value==="all"?"active":""} onClick={()=>onChange("all")}>Tümü</button>{years.map((year)=><button className={value===year?"active":""} key={year} onClick={()=>onChange(year)}>{year}</button>)}</div>;
}
