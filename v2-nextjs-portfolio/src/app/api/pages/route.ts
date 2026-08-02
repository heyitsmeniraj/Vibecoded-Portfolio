import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const pagesFilePath = path.join(process.cwd(), 'src', 'data', 'pages.json');

async function readPages() {
  const data = await readFile(pagesFilePath, 'utf-8');
  return JSON.parse(data);
}

async function savePages(pagesData: any) {
  await writeFile(pagesFilePath, JSON.stringify(pagesData, null, 2), 'utf-8');
}

export async function GET(request: NextRequest) {
  try {
    const pagesData = await readPages();
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (slug) {
      const customPage = pagesData.custom?.find((p: any) => p.slug === slug);
      if (customPage) {
        return NextResponse.json(customPage);
      } else {
        return NextResponse.json({ error: 'Page not found' }, { status: 404 });
      }
    }

    return NextResponse.json(pagesData);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to read pages data', details: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const pagesData = await readPages();

    const { type, pageKey, data, customPage } = body;

    if (type === 'core') {
      // Update core page text (e.g. home, work)
      if (!pageKey || !data) {
        return NextResponse.json({ error: 'pageKey and data are required for core page updates' }, { status: 400 });
      }
      pagesData.core[pageKey] = data;
    } else if (type === 'custom') {
      // Add or update dynamic custom page
      if (!customPage || !customPage.slug) {
        return NextResponse.json({ error: 'customPage object with a valid slug is required' }, { status: 400 });
      }
      if (!pagesData.custom) {
        pagesData.custom = [];
      }
      const existingIdx = pagesData.custom.findIndex((p: any) => p.slug === customPage.slug);
      if (existingIdx !== -1) {
        pagesData.custom[existingIdx] = { ...pagesData.custom[existingIdx], ...customPage };
      } else {
        pagesData.custom.push({
          ...customPage,
          createdAt: customPage.createdAt || new Date().toISOString().split('T')[0]
        });
      }
    } else {
      return NextResponse.json({ error: 'Invalid update type. Must be "core" or "custom"' }, { status: 400 });
    }

    await savePages(pagesData);
    return NextResponse.json({ success: true, pagesData });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to save page data', details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (!slug) {
      return NextResponse.json({ error: 'Page slug is required' }, { status: 400 });
    }

    const pagesData = await readPages();
    if (pagesData.custom) {
      pagesData.custom = pagesData.custom.filter((p: any) => p.slug !== slug);
      await savePages(pagesData);
    }

    return NextResponse.json({ success: true, pagesData });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete page', details: error.message }, { status: 500 });
  }
}
