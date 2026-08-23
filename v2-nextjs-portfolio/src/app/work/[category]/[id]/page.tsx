import ProjectClient from './ProjectClient';
import projectsData from '@/data/projects.json';

export const dynamicParams = false;

export function generateStaticParams() {
  return projectsData.map((project) => ({
    category: project.category,
    id: project.id,
  }));
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string, category: string }> }) {
  const resolvedParams = await params;
  return <ProjectClient id={resolvedParams.id} category={resolvedParams.category} />;
}
