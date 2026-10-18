const STORAGE_KEY = "rolatif-dergi-content-v1";

const defaultState = {
  siteTitle: "Rölatif",
  about: "Rölatif Dergi, Marmara Üniversitesi İnsan ve Toplum Bilimleri Fakültesi bünyesinde; öğrencilerin teorik bilgilerini yazım, tasarım, yayın yönetimi ve editoryal süreçlerle birleştirebildiği yarı akademik bir yayın organıdır.",
  issues: [
    { id: "issue-2026-1", year: 2026, season: "Bahar", title: "Sayı 01", theme: "Sınırlar ve Karşılaşmalar", status: "Hazırlanıyor", demo: true },
    { id: "issue-2025-2", year: 2025, season: "Güz", title: "Örnek Arşiv", theme: "Kent, Hafıza ve Gündelik Hayat", status: "Demo içerik", demo: true },
    { id: "issue-2025-1", year: 2025, season: "Bahar", title: "Örnek Arşiv", theme: "Toplumun Değişen Yüzleri", status: "Demo içerik", demo: true }
  ],
  articles: [
    { id: "article-1", issueId: "issue-2026-1", category: "Editoryal", title: "Birbirine Göre Konumlanmak", author: "Rölatif Dergi", excerpt: "İlk sayının yaklaşımını anlatan örnek editoryal kayıt.", demo: true },
    { id: "article-2", issueId: "issue-2025-2", category: "Sosyoloji", title: "Kentte Hatırlamanın İzleri", author: "Örnek Yazar", excerpt: "Kentsel hafıza üzerine temsili yazı özeti.", demo: true },
    { id: "article-3", issueId: "issue-2025-1", category: "Felsefe", title: "Değişim ve Süreklilik", author: "Örnek Yazar", excerpt: "Toplumsal dönüşüm kavramlarını ele alan temsili içerik.", demo: true }
  ]
};

let state = loadState();
let activeYear = "all";
let matches = [];
let currentMatch = -1;
let toastTimer;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && saved.issues && saved.articles ? saved : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState(message = "Değişiklikler kaydedildi") {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  render();
  showToast(message);
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
}

function render() {
  $$('[data-site-title]').forEach(el => el.textContent = state.siteTitle);
  document.title = `${state.siteTitle} Dergi`;
  $("#aboutText").textContent = state.about;
  renderFilters();
  renderIssues();
  renderAdminLists();
}

function renderFilters() {
  const years = [...new Set(state.issues.map(issue => issue.year))].sort((a, b) => b - a);
  const buttons = ["all", ...years].map(year => {
    const label = year === "all" ? "Tümü" : year;
    const active = String(activeYear) === String(year) ? "active" : "";
    return `<button class="${active}" data-year="${year}" type="button">${label}</button>`;
  }).join("");
  $("#yearFilters").innerHTML = buttons;
  $("#archiveYearFilters").innerHTML = buttons;
  $$('[data-year]').forEach(button => button.addEventListener("click", () => {
    activeYear = button.dataset.year;
    renderFilters();
    renderIssues();
    closeMenu();
    $("#arsiv").scrollIntoView({ behavior: "smooth" });
  }));
}

function renderIssues() {
  const visible = activeYear === "all" ? state.issues : state.issues.filter(issue => String(issue.year) === String(activeYear));
  $("#archiveCount").textContent = `${visible.length} sayı gösteriliyor`;
  $("#issueGrid").innerHTML = visible.map((issue, index) => {
    const articles = state.articles.filter(article => article.issueId === issue.id);
    const articleHtml = articles.length ? articles.map(article => `
      <div class="article-item searchable" data-search-title="${escapeHtml(article.title)}">
        <strong>${escapeHtml(article.title)}</strong>
        <small>${escapeHtml(article.category)} · ${escapeHtml(article.author)}</small>
        <span hidden>${escapeHtml(article.excerpt)}</span>
      </div>`).join("") : `<p class="empty-articles">Bu sayıya henüz yazı eklenmedi.</p>`;
    return `<article class="issue-card searchable" data-search-title="${escapeHtml(issue.title)} - ${issue.year} ${escapeHtml(issue.season)}">
      <div class="issue-number"><span>${issue.year} · ${escapeHtml(issue.season)}</span><span class="draft-badge">${escapeHtml(issue.status)}</span></div>
      <div class="issue-cover" aria-hidden="true"><b>${String(index + 1).padStart(2, "0")}</b></div>
      <h3>${escapeHtml(issue.title)}</h3>
      <p class="issue-theme">${escapeHtml(issue.theme)}</p>
      <div class="article-list">${articleHtml}</div>
    </article>`;
  }).join("") || `<p class="empty-articles">Bu yıl için sayı bulunmuyor.</p>`;
}

function renderAdminLists() {
  $("#adminIssueList").innerHTML = state.issues.map(issue => `
    <div class="admin-row"><div><strong>${escapeHtml(issue.title)}</strong><small>${issue.year} · ${escapeHtml(issue.season)} · ${escapeHtml(issue.theme)}</small></div><button type="button" data-delete-issue="${issue.id}">Sil</button></div>`).join("");
  $("#adminArticleList").innerHTML = state.articles.map(article => {
    const issue = state.issues.find(item => item.id === article.issueId);
    return `<div class="admin-row"><div><strong>${escapeHtml(article.title)}</strong><small>${escapeHtml(article.author)} · ${issue ? escapeHtml(issue.title) : "Sayı yok"}</small></div><button type="button" data-delete-article="${article.id}">Sil</button></div>`;
  }).join("");
  $("#articleIssue").innerHTML = state.issues.map(issue => `<option value="${issue.id}">${issue.year} · ${escapeHtml(issue.title)}</option>`).join("");
  $$('[data-delete-issue]').forEach(button => button.addEventListener("click", () => {
    state.issues = state.issues.filter(issue => issue.id !== button.dataset.deleteIssue);
    state.articles = state.articles.filter(article => article.issueId !== button.dataset.deleteIssue);
    saveState("Sayı ve bağlı yazılar silindi");
  }));
  $$('[data-delete-article]').forEach(button => button.addEventListener("click", () => {
    state.articles = state.articles.filter(article => article.id !== button.dataset.deleteArticle);
    saveState("Yazı silindi");
  }));
}

function openMenu() {
  $("#menuDrawer").classList.add("open");
  $("#menuDrawer").setAttribute("aria-hidden", "false");
  $("#openMenu").setAttribute("aria-expanded", "true");
  $("#scrim").classList.add("visible");
  document.body.classList.add("locked");
}

function closeMenu() {
  $("#menuDrawer").classList.remove("open");
  $("#menuDrawer").setAttribute("aria-hidden", "true");
  $("#openMenu").setAttribute("aria-expanded", "false");
  $("#scrim").classList.remove("visible");
  document.body.classList.remove("locked");
}

function openSearch(query = "") {
  closeMenu();
  $("#searchPanel").classList.add("open");
  $("#searchPanel").setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
  const input = $("#globalSearchInput");
  input.value = query;
  setTimeout(() => input.focus(), 100);
  if (query) runSearch(query);
}

function closeSearch() {
  $("#searchPanel").classList.remove("open");
  $("#searchPanel").setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
}

function clearHighlights() {
  $$("mark.search-hit").forEach(mark => mark.replaceWith(document.createTextNode(mark.textContent)));
  document.body.normalize();
  matches = [];
  currentMatch = -1;
}

function textNodesWithin(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!node.nodeValue.trim() || parent.closest("script, style, input, textarea, button, .search-panel, .admin-dialog")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  return nodes;
}

function runSearch(rawQuery) {
  if (activeYear !== "all") {
    activeYear = "all";
    renderFilters();
    renderIssues();
  }
  clearHighlights();
  const query = rawQuery.trim();
  if (query.length < 2) {
    $("#matchCount").textContent = query ? "En az 2 karakter yazın" : "Aramaya başlayın";
    $("#searchResults").innerHTML = "";
    return;
  }
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "giu");
  $$(".searchable").forEach(section => {
    textNodesWithin(section).forEach(node => {
      const text = node.nodeValue;
      regex.lastIndex = 0;
      if (!regex.test(text)) return;
      regex.lastIndex = 0;
      const fragment = document.createDocumentFragment();
      let lastIndex = 0;
      for (const match of text.matchAll(regex)) {
        fragment.append(text.slice(lastIndex, match.index));
        const mark = document.createElement("mark");
        mark.className = "search-hit";
        mark.textContent = match[0];
        fragment.append(mark);
        lastIndex = match.index + match[0].length;
      }
      fragment.append(text.slice(lastIndex));
      node.replaceWith(fragment);
    });
  });
  matches = $$("mark.search-hit");
  $("#matchCount").textContent = matches.length ? `${matches.length} yerde bulundu` : "Sonuç bulunamadı";
  const groups = new Map();
  matches.forEach((mark, index) => {
    const section = mark.closest("[data-search-title]");
    const title = section?.dataset.searchTitle || "Sayfa içeriği";
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title).push(index);
  });
  $("#searchResults").innerHTML = [...groups.entries()].map(([title, indices]) => `<button type="button" data-match-index="${indices[0]}"><strong>${escapeHtml(title)}</strong><span>${indices.length} eşleşme →</span></button>`).join("");
  $$('[data-match-index]').forEach(button => button.addEventListener("click", () => selectMatch(Number(button.dataset.matchIndex), true)));
}

function selectMatch(index, closePanel = false) {
  if (!matches.length) return;
  currentMatch = (index + matches.length) % matches.length;
  matches.forEach(mark => mark.classList.remove("current"));
  const target = matches[currentMatch];
  target.classList.add("current");
  const details = target.closest("details");
  if (details) details.open = true;
  if (closePanel) closeSearch();
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  $("#matchCount").textContent = `${currentMatch + 1} / ${matches.length} eşleşme`;
}

function openAdmin() {
  closeMenu();
  $("#adminSiteTitle").value = state.siteTitle;
  $("#adminAbout").value = state.about;
  $("#adminDialog").showModal();
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
}

$("#openMenu").addEventListener("click", openMenu);
$("#closeMenu").addEventListener("click", closeMenu);
$("#scrim").addEventListener("click", closeMenu);
$$('.drawer-links a').forEach(link => link.addEventListener("click", closeMenu));
$("#openSearch").addEventListener("click", () => openSearch());
$("#closeSearch").addEventListener("click", closeSearch);
$("#heroSearchInput").addEventListener("keydown", event => {
  if (event.key === "Enter") openSearch(event.currentTarget.value);
});
$("#globalSearchInput").addEventListener("input", event => runSearch(event.currentTarget.value));
$("#prevMatch").addEventListener("click", () => selectMatch(currentMatch - 1, true));
$("#nextMatch").addEventListener("click", () => selectMatch(currentMatch + 1, true));
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openSearch(); }
  if (event.key === "Escape" && $("#searchPanel").classList.contains("open")) closeSearch();
});

$("#openAdmin").addEventListener("click", openAdmin);
$("#footerAdmin").addEventListener("click", openAdmin);
$$('[data-admin-tab]').forEach(button => button.addEventListener("click", () => {
  $$('[data-admin-tab]').forEach(item => item.classList.toggle("active", item === button));
  $$('[data-admin-pane]').forEach(pane => pane.classList.toggle("active", pane.dataset.adminPane === button.dataset.adminTab));
}));

$("#saveGeneral").addEventListener("click", () => {
  state.siteTitle = $("#adminSiteTitle").value.trim() || "Rölatif";
  state.about = $("#adminAbout").value.trim() || defaultState.about;
  saveState();
});

$("#addIssue").addEventListener("click", () => {
  const year = Number($("#issueYear").value);
  const season = $("#issueSeason").value.trim();
  const title = $("#issueTitle").value.trim();
  const theme = $("#issueTheme").value.trim();
  if (!year || !season || !title || !theme) return showToast("Tüm sayı alanlarını doldurun");
  state.issues.unshift({ id: `issue-${Date.now()}`, year, season, title, theme, status: "Taslak", demo: false });
  saveState("Yeni sayı eklendi");
  ["#issueSeason", "#issueTitle", "#issueTheme"].forEach(id => $(id).value = "");
});

$("#addArticle").addEventListener("click", () => {
  const issueId = $("#articleIssue").value;
  const category = $("#articleCategory").value.trim();
  const author = $("#articleAuthor").value.trim();
  const title = $("#articleTitle").value.trim();
  const excerpt = $("#articleExcerpt").value.trim();
  if (!issueId || !category || !author || !title) return showToast("Zorunlu yazı alanlarını doldurun");
  state.articles.unshift({ id: `article-${Date.now()}`, issueId, category, author, title, excerpt, demo: false });
  saveState("Yeni yazı eklendi ve aramaya dahil edildi");
  ["#articleCategory", "#articleAuthor", "#articleTitle", "#articleExcerpt"].forEach(id => $(id).value = "");
});

$("#exportData").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "rolatif-dergi-verileri.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

$("#resetData").addEventListener("click", () => {
  if (!confirm("Tarayıcıdaki düzenlemeler silinsin mi?")) return;
  state = structuredClone(defaultState);
  localStorage.removeItem(STORAGE_KEY);
  render();
  showToast("Örnek veriler geri yüklendi");
});

render();
