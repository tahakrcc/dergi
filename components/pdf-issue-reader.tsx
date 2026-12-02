"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import type { Issue } from "../lib/content-types";

export function PdfIssueReader({ issue, siteTitle, onClose }: { issue: Issue; siteTitle: string; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pageShellRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<number | null>(null);
  const [pdfDocument, setPdfDocument] = useState<PDFDocumentProxy | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [renderTick, setRenderTick] = useState(0);

  const goToPage = useCallback((next: number) => {
    setPageNumber((current) => Math.max(1, Math.min(pageCount || current, next)));
  }, [pageCount]);

  useEffect(() => {
    if (!issue.pdfUrl) return;
    let active = true;
    let loadingTask: ReturnType<typeof import("pdfjs-dist")["getDocument"]> | null = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        loadingTask = pdfjs.getDocument({ url: issue.pdfUrl });
        const loaded = await loadingTask.promise;
        if (!active) return;
        setPdfDocument(loaded);
        setPageCount(loaded.numPages);
        setLoading(false);
      } catch {
        if (active) { setError("PDF açılamadı. Dosyayı yeniden yüklemeyi deneyin."); setLoading(false); }
      }
    })();
    return () => {
      active = false;
      loadingTask?.destroy();
    };
  }, [issue.pdfUrl]);

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current || !pageShellRef.current) return;
    let active = true;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      const page = await pdfDocument.getPage(pageNumber);
      if (!active || !canvasRef.current || !pageShellRef.current) return;
      const baseViewport = page.getViewport({ scale: 1 });
      const shell = pageShellRef.current.getBoundingClientRect();
      const scale = Math.max(.2, Math.min((shell.width - 24) / baseViewport.width, (shell.height - 24) / baseViewport.height));
      const viewport = page.getViewport({ scale });
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) return;
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;
      renderTask = page.render({ canvasContext: context, canvas, viewport, transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0] });
      await renderTask.promise;
    })().catch((reason) => {
      if (reason?.name !== "RenderingCancelledException" && active) setError("Bu sayfa görüntülenemedi.");
    });
    return () => { active = false; renderTask?.cancel(); };
  }, [pdfDocument, pageNumber, renderTick]);

  useEffect(() => {
    const previous = documentBodyOverflow();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") goToPage(pageNumber - 1);
      if (event.key === "ArrowRight") goToPage(pageNumber + 1);
    };
    const onResize = () => setRenderTick((value) => value + 1);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [goToPage, onClose, pageNumber]);

  function finishSwipe(clientX: number) {
    if (pointerStart.current === null) return;
    const distance = clientX - pointerStart.current;
    pointerStart.current = null;
    if (Math.abs(distance) < 45) return;
    goToPage(pageNumber + (distance < 0 ? 1 : -1));
  }

  return <section className="reader-overlay pdf-reader" role="dialog" aria-modal="true" aria-label={`${issue.title} PDF okuyucu`}>
    <header className="reader-header"><div><p>{siteTitle}</p><strong>{issue.title} · {issue.year} {issue.season}</strong></div><div className="reader-header-actions">{pageCount>0&&<span>{pageNumber} / {pageCount}</span>}<a href={issue.pdfUrl} target="_blank" rel="noreferrer" aria-label="PDF dosyasını yeni sekmede aç">↗</a><button onClick={onClose} aria-label="Okuyucuyu kapat">×</button></div></header>
    <div className="reader-stage pdf-reader-stage" onPointerDown={(event)=>{pointerStart.current=event.clientX;}} onPointerUp={(event)=>finishSwipe(event.clientX)} onPointerCancel={()=>{pointerStart.current=null;}}>
      <button className="reader-arrow previous" onClick={()=>goToPage(pageNumber-1)} disabled={pageNumber===1||loading} aria-label="Önceki sayfa">←</button>
      <div className="pdf-page-shell" ref={pageShellRef}>{loading&&<div className="pdf-reader-state"><span className="pdf-spinner"/><strong>PDF hazırlanıyor…</strong></div>}{error&&<div className="pdf-reader-state error"><strong>{error}</strong><a href={issue.pdfUrl} target="_blank" rel="noreferrer">PDF’yi doğrudan aç</a></div>}<canvas ref={canvasRef} aria-label={`${pageNumber}. sayfa`} /></div>
      <button className="reader-arrow next" onClick={()=>goToPage(pageNumber+1)} disabled={pageNumber===pageCount||loading} aria-label="Sonraki sayfa">→</button>
    </div>
    <div className="reader-footer pdf-reader-footer"><span>Mobilde sayfayı sağa-sola kaydırın</span><div className="pdf-progress" aria-hidden="true"><i style={{width:pageCount?`${(pageNumber/pageCount)*100}%`:"0%"}}/></div><strong>{issue.pdfName}</strong></div>
  </section>;
}

function documentBodyOverflow() {
  const previous = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return previous;
}
