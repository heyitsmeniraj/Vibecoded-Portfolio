import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-static';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { projects, corePages, customPages } = body;

    // Overwrite src/data/projects.json if projects array is provided
    if (projects) {
      const projectsPath = path.join(process.cwd(), 'src', 'data', 'projects.json');
      fs.writeFileSync(projectsPath, JSON.stringify(projects, null, 2), 'utf-8');
    }

    // Overwrite src/data/pages.json if pages data is provided
    if (corePages || customPages) {
      const pagesPath = path.join(process.cwd(), 'src', 'data', 'pages.json');
      let currentPages: any = { core: {}, custom: [] };
      if (fs.existsSync(pagesPath)) {
        try {
          currentPages = JSON.parse(fs.readFileSync(pagesPath, 'utf-8'));
        } catch (e) {}
      }
      const updatedPages = {
        core: corePages || currentPages.core || {},
        custom: customPages || currentPages.custom || []
      };
      fs.writeFileSync(pagesPath, JSON.stringify(updatedPages, null, 2), 'utf-8');
    }

    return NextResponse.json({ success: true, message: 'Files updated on disk' });
  } catch (error: any) {
    console.error('Error saving data to disk:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const projectsPath = path.join(process.cwd(), 'src', 'data', 'projects.json');
    const pagesPath = path.join(process.cwd(), 'src', 'data', 'pages.json');

    let projects = [];
    let pages = { core: {}, custom: [] };

    if (fs.existsSync(projectsPath)) {
      projects = JSON.parse(fs.readFileSync(projectsPath, 'utf-8'));
    }
    if (fs.existsSync(pagesPath)) {
      pages = JSON.parse(fs.readFileSync(pagesPath, 'utf-8'));
    }

    return NextResponse.json({ success: true, projects, pages });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
