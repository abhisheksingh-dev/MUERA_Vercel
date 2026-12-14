import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { getLegalContent } from "@/lib/legal";

// Store details and partner stores are edited in the admin; refresh every 5 minutes.
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const content = getLegalContent("privacy", locale);
  return { title: content.title, description: content.description };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <LegalPage doc="privacy" locale={locale} />;
}
