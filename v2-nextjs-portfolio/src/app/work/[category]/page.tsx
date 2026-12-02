import CategoryClient from './CategoryClient';

export function generateStaticParams() {
  return [
    { category: 'environment-design' },
    { category: 'product-visualization' },
    { category: 'architectural-visualization' }
  ];
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const resolvedParams = await params;
  return <CategoryClient category={resolvedParams.category} />;
}
