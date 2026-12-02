import type { MagazineContent } from "./content-types";

export const defaultContent: MagazineContent = {
  siteTitle: "Rölatif",
  about: "Rölatif Dergi, lisans öğrencilerinin teorik bilgilerini akademik uygulama ile birleştirmelerine imkân tanıyan; yazım, tasarım, yayın yönetimi ve editoryal süreçlerde deneyim kazandıran yarı akademik bir yayın organıdır.",
  issues: [
    { id: "issue-2026-1", year: 2026, season: "Bahar", title: "Sayı 01", theme: "Sınırlar ve Karşılaşmalar", status: "Hazırlanıyor", sortOrder: 30, pdfUrl: "/rolatif-yayin-ilkeleri-ve-yazar-onam.pdf", pdfName: "rolatif-yayin-ilkeleri-ve-yazar-onam.pdf" },
    { id: "issue-2025-2", year: 2025, season: "Güz", title: "Örnek Arşiv", theme: "Kent, Hafıza ve Gündelik Hayat", status: "Örnek içerik", sortOrder: 20 },
    { id: "issue-2025-1", year: 2025, season: "Bahar", title: "Örnek Arşiv", theme: "Toplumun Değişen Yüzleri", status: "Örnek içerik", sortOrder: 10 },
  ],
  articles: [
    { id: "article-1", issueId: "issue-2026-1", category: "Editoryal", title: "Birbirine Göre Konumlanmak", author: "Rölatif Dergi", excerpt: "İlk sayının yaklaşımını anlatan örnek editoryal kayıt." },
    { id: "article-2", issueId: "issue-2025-2", category: "Sosyoloji", title: "Kentte Hatırlamanın İzleri", author: "Örnek Yazar", excerpt: "Kentsel hafıza üzerine temsili yazı özeti." },
    { id: "article-3", issueId: "issue-2025-1", category: "Felsefe", title: "Değişim ve Süreklilik", author: "Örnek Yazar", excerpt: "Toplumsal dönüşüm kavramlarını ele alan temsili içerik." },
  ],
};

export const principles = [
  { title: "Kurumsal Kimlik ve Yayın Amacı", text: "Rölatif Dergi, lisans öğrencilerinin çalışmalarını içeren yarı akademik bir yayın organıdır. Her akademik dönemde bir sayı çıkarmak üzere planlanmıştır." },
  { title: "Yayın Kapsamı ve Disiplinler", text: "Tarih, Coğrafya, Sosyoloji, Sanat Tarihi, Felsefe, Psikoloji ve ilişkili alt dallardan makale, kitap incelemesi, film analizi ve denemeler kabul edilir." },
  { title: "Akademik Dil ve Nesnellik", text: "Yazarların nesnel, kanıta dayalı ve akademik bir dil kullanması; çıkarımlarını bilimsel yöntem ve kanıtlanabilir verilerle desteklemesi esastır." },
  { title: "Etik İlkeler ve Sorumluluklar", text: "Ayrımcılık, nefret söylemi ve veri tahrifatına karşı sıfır tolerans uygulanır. İnsan katılımlı araştırmalarda bilgilendirilmiş onam ve anonimlik zorunludur." },
  { title: "Yazım ve Format Standartları", text: "Makalelerde IMRAD yapısı ve APA 7 atıf standardı beklenir. Makaleler 5-25, incelemeler 2-15, denemeler 2-10 sayfa aralığında olmalıdır." },
  { title: "Editoryal Değerlendirme", text: "Çalışmalar dergi editörlerinin değerlendirmesinden geçer. İstenen düzeltmelerin bildirilen takvim içinde tamamlanması gerekir." },
  { title: "Yayım Süreci ve Sayı Planlaması", text: "Editoryal inceleme, revizyon, tema ve sayfa düzeni nedeniyle yayımlanma birkaç sayıya sarkabilir. Yazarlardan onam ve e-imza talep edilir." },
  { title: "İntihal ve Telif Politikası", text: "Kaynak gösterilmeyen kullanım intihal sayılır. Eserler benzerlik taramasından geçirilir ve aynı anda başka bir yayın organına gönderilemez." },
  { title: "Yazarlık Onam Beyannamesi", text: "Yazar; özgünlük, intihal, editoryal takvim ve düzeltme şartlarını kabul eder. Belge yazar, eser, tarih ve imza alanlarını içerir." },
];
