export type Issue = {
  id: string;
  year: number;
  season: string;
  title: string;
  theme: string;
  status: string;
  sortOrder: number;
  pdfUrl?: string;
  pdfName?: string;
};

export type Article = {
  id: string;
  issueId: string;
  category: string;
  author: string;
  title: string;
  excerpt: string;
};

export type MagazineContent = {
  siteTitle: string;
  about: string;
  issues: Issue[];
  articles: Article[];
};
