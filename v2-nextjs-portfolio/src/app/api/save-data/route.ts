import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-static';

const CATEGORY_ORDER = [
  'architectural-visualization',
  'product-visualization',
  'environment-design',
];

function getProjectsDir() {
  return path.join(process.cwd(), 'src', 'data', 'projects');
}

function sanitizeCategoryName(category: string): string {
  return (category || 'uncategorized').replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'uncategorized';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { projects, corePages, customPages } = body;

    // Split projects by category and write each to src/data/projects/<category>.json
    if (Array.isArray(projects)) {
      const projectsDir = getProjectsDir();
      fs.mkdirSync(projectsDir, { recursive: true });

      const grouped: Record<string, unknown[]> = {};
      for (const cat of CATEGORY_ORDER) {
        grouped[cat] = [];
      }

      for (const project of projects) {
        const cat = sanitizeCategoryName(project?.category);
        if (!grouped[cat]) {
          grouped[cat] = [];
        }
        grouped[cat].push(project);
      }

      for (const [cat, items] of Object.entries(grouped)) {
        const filePath = path.join(projectsDir, `${cat}.json`);
        fs.writeFileSync(filePath, JSON.stringify(items, null, 2) + '\n', 'utf-8');
      }
    }

    // Overwrite src/data/pages.json if pages data is provided
    if (corePages || customPages) {
      const pagesPath = path.join(process.cwd(), 'src', 'data', 'pages.json');
      let currentPages: Record<string, unknown> = { core: {}, custom: [] };
      if (fs.existsSync(pagesPath)) {
        try {
          currentPages = JSON.parse(fs.readFileSync(pagesPath, 'utf-8'));
        } catch { }
      }
      const updatedPages = {
        core: corePages || currentPages.core || {},
        custom: customPages || currentPages.custom || []
      };
      fs.writeFileSync(pagesPath, JSON.stringify(updatedPages, null, 2), 'utf-8');
    }

    return NextResponse.json({ success: true, message: 'Files updated on disk' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error saving data to disk:', error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const projectsDir = getProjectsDir();
    const pagesPath = path.join(process.cwd(), 'src', 'data', 'pages.json');

    let projects: unknown[] = [];
    let pages = { core: {}, custom: [] };

    if (fs.existsSync(projectsDir)) {
      const files = fs.readdirSync(projectsDir).filter(f => f.endsWith('.json'));
      const orderedFiles = [
        ...CATEGORY_ORDER.map(c => `${c}.json`).filter(f => files.includes(f)),
        ...files.filter(f => !CATEGORY_ORDER.includes(f.replace(/\.json$/, ''))).sort(),
      ];

      for (const file of orderedFiles) {
        const raw = fs.readFileSync(path.join(projectsDir, file), 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          projects = projects.concat(parsed);
        }
      }
    }

    if (fs.existsSync(pagesPath)) {
      pages = JSON.parse(fs.readFileSync(pagesPath, 'utf-8'));
    }

    return NextResponse.json({ success: true, projects, pages });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
