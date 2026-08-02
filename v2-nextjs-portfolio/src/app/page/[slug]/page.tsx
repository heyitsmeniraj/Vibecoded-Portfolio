import CustomPageClient from './CustomPageClient';
import pagesData from '@/data/pages.json';

export const dynamicParams = false;

export function generateStaticParams() {
  const customPages = pagesData.custom || [];
  return customPages.map((page: any) => ({
    slug: page.slug,
  }));
}

export default async function DynamicCustomPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  return <CustomPageClient slug={resolvedParams.slug} />;
}
