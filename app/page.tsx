import { MagazineClient } from "../components/magazine-client";
import { loadContent } from "../lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await loadContent();
  return <MagazineClient initialContent={content} />;
}
