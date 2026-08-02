import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const projectsFilePath = path.join(process.cwd(), 'src', 'data', 'projects.json');

async function readProjects() {
  const data = await readFile(projectsFilePath, 'utf-8');
  return JSON.parse(data);
}

async function saveProjects(projects: any[]) {
  await writeFile(projectsFilePath, JSON.stringify(projects, null, 2), 'utf-8');
}

export async function GET() {
  try {
    const projects = await readProjects();
    return NextResponse.json(projects);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to read projects data', details: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const projects = await readProjects();

    if (Array.isArray(body)) {
      // Reordering or bulk update
      await saveProjects(body);
      return NextResponse.json({ success: true, projects: body });
    }

    const newOrUpdatedProject = body;
    if (!newOrUpdatedProject.id) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    const index = projects.findIndex((p: any) => p.id === newOrUpdatedProject.id);

    if (index !== -1) {
      projects[index] = { ...projects[index], ...newOrUpdatedProject };
    } else {
      projects.unshift(newOrUpdatedProject);
    }

    await saveProjects(projects);
    return NextResponse.json({ success: true, project: newOrUpdatedProject, projects });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to save project', details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    let projects = await readProjects();
    const initialCount = projects.length;
    projects = projects.filter((p: any) => p.id !== id);

    if (projects.length === initialCount) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await saveProjects(projects);
    return NextResponse.json({ success: true, projects });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete project', details: error.message }, { status: 500 });
  }
}
