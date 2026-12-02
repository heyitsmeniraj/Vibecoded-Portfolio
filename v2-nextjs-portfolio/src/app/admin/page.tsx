"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import defaultProjectsData from '@/data/projects.json';
import defaultPagesData from '@/data/pages.json';

interface Project {
  id: string;
  category: string;
  image: string;
  images?: string[];
  nextProjectLink: string;
  translations: {
    en: {
      projectTitle: string;
      projectDesc: string;
      softwareTitle: string;
      softwareList: string;
      nextTitle: string;
      nextProject: string;
    };
    jp: {
      projectTitle: string;
      projectDesc: string;
      softwareTitle: string;
      softwareList: string;
      nextTitle: string;
      nextProject: string;
    };
  };
}

interface CustomPage {
  slug: string;
  bannerImage?: string;
  createdAt?: string;
  translations: {
    en: { title: string; subtitle: string; content: string };
    jp: { title: string; subtitle: string; content: string };
  };
}

interface CorePagesData {
  home: {
    en: { heroSubtitle: string; ctaServices: string; galleryTitle: string; galleryLink: string };
    jp: { heroSubtitle: string; ctaServices: string; galleryTitle: string; galleryLink: string };
  };
  work: {
    en: { pageTitle: string; pageSubtitle: string };
    jp: { pageTitle: string; pageSubtitle: string };
  };
  about: {
    en: { aboutTitle: string; missionTitle: string; p1: string; p2: string; p3: string; aboutCta: string; aboutImage: string };
    jp: { aboutTitle: string; missionTitle: string; p1: string; p2: string; p3: string; aboutCta: string; aboutImage: string };
  };
  contact: {
    en: { contactTitle: string; contactText: string; contactName: string; contactEmail: string; contactMessage: string; contactSend: string; formspreeUrl: string };
    jp: { contactTitle: string; contactText: string; contactName: string; contactEmail: string; contactMessage: string; contactSend: string; formspreeUrl: string };
  };
}

interface MediaItem {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export default function AdminDashboard() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  
  // Dashboard navigation state
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'pages' | 'media' | 'settings'>('overview');

  // Data states
  const [projects, setProjects] = useState<Project[]>([]);
  const [corePages, setCorePages] = useState<CorePagesData>(defaultPagesData.core as unknown as CorePagesData);
  const [customPages, setCustomPages] = useState<CustomPage[]>(defaultPagesData.custom || []);
  const [mediaFiles, setMediaFiles] = useState<MediaItem[]>([]);

  // Toasts state
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Project Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [projectSearch, setProjectSearch] = useState('');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('all');

  // Page Modal State
  const [isPageModalOpen, setIsPageModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<Partial<CustomPage> | null>(null);

  // Core Pages Subtab
  const [coreSubTab, setCoreSubTab] = useState<'home' | 'work' | 'about' | 'contact'>('contact');

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check auth & load stored data on mount
  useEffect(() => {
    const savedToken = sessionStorage.getItem('admin_token');
    const storedPasscode = localStorage.getItem('custom_admin_passcode') || 'admin123';
    if (savedToken === storedPasscode) {
      setIsAuthenticated(true);
    }
    loadAllData();
  }, []);

  const loadAllData = () => {
    // Load projects
    const storedProjects = localStorage.getItem('ukiyo_projects');
    if (storedProjects) {
      try {
        const parsed = JSON.parse(storedProjects);
        const mergedMap = new Map<string, Project>();
        (defaultProjectsData as Project[]).forEach((p) => mergedMap.set(p.id, p));
        parsed.forEach((p: Project) => mergedMap.set(p.id, p));
        setProjects(Array.from(mergedMap.values()));
      } catch (e) {
        setProjects(defaultProjectsData as Project[]);
      }
    } else {
      setProjects(defaultProjectsData as Project[]);
    }

    // Load pages
    const storedPages = localStorage.getItem('ukiyo_pages');
    if (storedPages) {
      try {
        const parsed = JSON.parse(storedPages);
        if (parsed.core) setCorePages(parsed.core);
        if (parsed.custom) {
          const mergedMap = new Map<string, CustomPage>();
          ((defaultPagesData.custom || []) as CustomPage[]).forEach((p) => mergedMap.set(p.slug, p));
          parsed.custom.forEach((p: CustomPage) => mergedMap.set(p.slug, p));
          setCustomPages(Array.from(mergedMap.values()));
        }
      } catch (e) {}
    } else {
      setCorePages(defaultPagesData.core as unknown as CorePagesData);
      setCustomPages(defaultPagesData.custom || []);
    }

    // Load media
    const storedMedia = localStorage.getItem('ukiyo_media');
    if (storedMedia) {
      try { setMediaFiles(JSON.parse(storedMedia)); } catch (e) { setMediaFiles([]); }
    }
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPasscode = localStorage.getItem('custom_admin_passcode') || 'admin123';
    if (passcode === storedPasscode) {
      sessionStorage.setItem('admin_token', storedPasscode);
      setIsAuthenticated(true);
      setPasscodeError('');
      showToast('Welcome back, Admin!', 'success');
    } else {
      setPasscodeError('Invalid passcode.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_token');
    setIsAuthenticated(false);
    showToast('Logged out successfully', 'info');
  };

  // Image Upload via FileReader (Base64)
  const handleFileUpload = (file: File, targetField?: 'project' | 'page' | 'aboutImage') => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) return;

      const newItem: MediaItem = {
        id: 'img_' + Math.random().toString(36).substring(2, 9),
        name: file.name,
        url: dataUrl,
        uploadedAt: new Date().toLocaleDateString()
      };

      const updatedMedia = [newItem, ...mediaFiles];
      setMediaFiles(updatedMedia);
      localStorage.setItem('ukiyo_media', JSON.stringify(updatedMedia));

      if (targetField === 'project' && editingProject) {
        setEditingProject({ ...editingProject, image: dataUrl });
      } else if (targetField === 'page' && editingPage) {
        setEditingPage({ ...editingPage, bannerImage: dataUrl });
      } else if (targetField === 'aboutImage' && corePages) {
        setCorePages({
          ...corePages,
          about: {
            ...corePages.about,
            en: { ...corePages.about.en, aboutImage: dataUrl },
            jp: { ...corePages.about.jp, aboutImage: dataUrl }
          }
        });
      }

      showToast(`Image "${file.name}" uploaded successfully!`, 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteMedia = (id: string) => {
    if (!confirm('Delete this uploaded image?')) return;
    const updated = mediaFiles.filter(m => m.id !== id);
    setMediaFiles(updated);
    localStorage.setItem('ukiyo_media', JSON.stringify(updated));
    showToast('Media item deleted', 'info');
  };

  // Save Projects to LocalStorage & Disk via API
  const saveProjectsState = async (newProjects: Project[]) => {
    setProjects(newProjects);
    localStorage.setItem('ukiyo_projects', JSON.stringify(newProjects));
    try {
      await fetch('/api/save-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects: newProjects })
      });
    } catch (e) {
      console.warn('Could not save projects to disk via API:', e);
    }
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?.id || !editingProject.category || !editingProject.image) {
      showToast('Please fill in required fields (ID, Category, Image)', 'error');
      return;
    }

    const updatedProjects = [...projects];
    const existingIndex = updatedProjects.findIndex(p => p.id === editingProject.id);

    if (existingIndex !== -1) {
      updatedProjects[existingIndex] = editingProject as Project;
    } else {
      updatedProjects.unshift(editingProject as Project);
    }

    saveProjectsState(updatedProjects);
    showToast(`Project "${editingProject.id}" saved to disk & ready for commit!`, 'success');
    setIsProjectModalOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (id: string) => {
    if (!confirm(`Delete project "${id}"?`)) return;
    const updated = projects.filter(p => p.id !== id);
    saveProjectsState(updated);
    showToast('Project deleted', 'info');
  };

  const openNewProjectModal = () => {
    const newId = 'proj_' + Math.random().toString(36).substring(2, 7);
    setEditingProject({
      id: newId,
      category: 'environment-design',
      image: '/assets/environmentrenders/env-1.jpg',
      nextProjectLink: '/work/product-visualization',
      translations: {
        en: {
          projectTitle: 'New Project Title',
          projectDesc: 'Enter English project description...',
          softwareTitle: 'SOFTWARE & TOOLS',
          softwareList: 'Blender  •  Affinity',
          nextTitle: 'YOU MAY ALSO LIKE',
          nextProject: 'Product Visualization →',
        },
        jp: {
          projectTitle: '新規プロジェクト名',
          projectDesc: '日本語のプロジェクト説明を入力...',
          softwareTitle: '使用ソフトウェア・ツール',
          softwareList: 'Blender  •  Affinity',
          nextTitle: 'こちらもおすすめ',
          nextProject: '製品ビジュアライゼーション →',
        },
      },
    });
    setIsProjectModalOpen(true);
  };

  // Save Pages State to LocalStorage & Disk via API
  const savePagesState = async (newCore: CorePagesData, newCustom: CustomPage[]) => {
    setCorePages(newCore);
    setCustomPages(newCustom);
    localStorage.setItem('ukiyo_pages', JSON.stringify({ core: newCore, custom: newCustom }));
    try {
      await fetch('/api/save-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ corePages: newCore, customPages: newCustom })
      });
    } catch (e) {
      console.warn('Could not save pages to disk via API:', e);
    }
  };

  const handleSaveCorePages = () => {
    savePagesState(corePages, customPages);
    showToast('Core pages content updated successfully!', 'success');
  };

  const handleSaveCustomPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage?.slug) {
      showToast('Page Slug is required', 'error');
      return;
    }

    const updatedCustomPages = [...customPages];
    const index = updatedCustomPages.findIndex(p => p.slug === editingPage.slug);

    if (index !== -1) {
      updatedCustomPages[index] = editingPage as CustomPage;
    } else {
      updatedCustomPages.push({
        ...(editingPage as CustomPage),
        createdAt: new Date().toISOString().split('T')[0]
      });
    }

    savePagesState(corePages, updatedCustomPages);
    showToast(`Page "/page/${editingPage.slug}" saved!`, 'success');
    setIsPageModalOpen(false);
    setEditingPage(null);
  };

  const handleDeleteCustomPage = (slug: string) => {
    if (!confirm(`Delete dynamic page "/page/${slug}"?`)) return;
    const updatedCustom = customPages.filter(p => p.slug !== slug);
    savePagesState(corePages, updatedCustom);
    showToast(`Page "/page/${slug}" deleted`, 'info');
  };

  const openNewPageModal = () => {
    setEditingPage({
      slug: 'new-page',
      bannerImage: '/assets/environmentrenders/env-1.jpg',
      translations: {
        en: {
          title: 'New Dynamic Page',
          subtitle: 'Subtitle for this dynamic page.',
          content: 'Write rich paragraph text for English visitors here...',
        },
        jp: {
          title: '新規ダイナミックページ',
          subtitle: 'このページのサブタイトル。',
          content: '日本語の段落テキストをここに入力してください...',
        },
      },
    });
    setIsPageModalOpen(true);
  };

  const updateEditingProjectEn = (field: string, val: string) => {
    if (!editingProject) return;
    const currentTrans = editingProject.translations || {
      en: { projectTitle: '', projectDesc: '', softwareTitle: 'SOFTWARE & TOOLS', softwareList: '', nextTitle: 'YOU MAY ALSO LIKE', nextProject: 'Product Visualization →' },
      jp: { projectTitle: '', projectDesc: '', softwareTitle: '使用ソフトウェア・ツール', softwareList: '', nextTitle: 'こちらもおすすめ', nextProject: '製品ビジュアライゼーション →' }
    };
    setEditingProject({
      ...editingProject,
      translations: {
        ...currentTrans,
        en: { ...currentTrans.en, [field]: val }
      }
    });
  };

  const updateEditingProjectJp = (field: string, val: string) => {
    if (!editingProject) return;
    const currentTrans = editingProject.translations || {
      en: { projectTitle: '', projectDesc: '', softwareTitle: 'SOFTWARE & TOOLS', softwareList: '', nextTitle: 'YOU MAY ALSO LIKE', nextProject: 'Product Visualization →' },
      jp: { projectTitle: '', projectDesc: '', softwareTitle: '使用ソフトウェア・ツール', softwareList: '', nextTitle: 'こちらもおすすめ', nextProject: '製品ビジュアライゼーション →' }
    };
    setEditingProject({
      ...editingProject,
      translations: {
        ...currentTrans,
        jp: { ...currentTrans.jp, [field]: val }
      }
    });
  };

  const updateEditingPageEn = (field: string, val: string) => {
    if (!editingPage) return;
    const currentTrans = editingPage.translations || {
      en: { title: '', subtitle: '', content: '' },
      jp: { title: '', subtitle: '', content: '' }
    };
    setEditingPage({
      ...editingPage,
      translations: {
        ...currentTrans,
        en: { ...currentTrans.en, [field]: val }
      }
    });
  };

  const updateEditingPageJp = (field: string, val: string) => {
    if (!editingPage) return;
    const currentTrans = editingPage.translations || {
      en: { title: '', subtitle: '', content: '' },
      jp: { title: '', subtitle: '', content: '' }
    };
    setEditingPage({
      ...editingPage,
      translations: {
        ...currentTrans,
        jp: { ...currentTrans.jp, [field]: val }
      }
    });
  };

  // Download JSON files export
  const exportDataFiles = () => {
    const projectsBlob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const projectsUrl = URL.createObjectURL(projectsBlob);
    const a = document.createElement('a');
    a.href = projectsUrl;
    a.download = 'projects.json';
    a.click();

    const pagesBlob = new Blob([JSON.stringify({ core: corePages, custom: customPages }, null, 2)], { type: 'application/json' });
    const pagesUrl = URL.createObjectURL(pagesBlob);
    const b = document.createElement('a');
    b.href = pagesUrl;
    b.download = 'pages.json';
    b.click();

    showToast('Exported projects.json & pages.json downloads!', 'info');
  };

  // Login Barrier View
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#070707] text-white flex flex-col justify-center items-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/10 via-transparent to-blue-900/10 pointer-events-none"></div>
        <div className="w-full max-w-md bg-zinc-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative z-10">
          <div className="text-center mb-8">
            <div className="inline-block p-3 rounded-full bg-white/5 border border-white/10 mb-4">
              <svg className="w-8 h-8 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-light tracking-tight mb-2">Ukiyo Digital Admin</h1>
            <p className="text-xs text-zinc-400 font-light">Enter passcode to access website content editor</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2 font-medium">Passcode</label>
              <input
                type="password"
                placeholder="Enter passcode"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full bg-black/60 border border-white/15 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-white transition"
              />
              {passcodeError && <p className="text-red-400 text-xs mt-2 font-light">{passcodeError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-white text-black text-sm font-semibold rounded-lg hover:bg-zinc-200 transition duration-300 tracking-wider uppercase"
            >
              Access Dashboard
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-300 transition">
              ← Return to Main Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Filtered projects
  const filteredProjects = projects.filter((p) => {
    const matchesCategory = projectCategoryFilter === 'all' || p.category === projectCategoryFilter;
    const titleEn = p.translations?.en?.projectTitle || '';
    const matchesSearch = titleEn.toLowerCase().includes(projectSearch.toLowerCase()) || p.id.toLowerCase().includes(projectSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#070707] text-white flex flex-col pt-20">
      {/* Toast Overlay */}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-lg border text-sm shadow-xl flex items-center justify-between gap-4 transition duration-300 ${
              toast.type === 'error'
                ? 'bg-red-950/90 border-red-500/50 text-red-200'
                : toast.type === 'info'
                ? 'bg-blue-950/90 border-blue-500/50 text-blue-200'
                : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Admin Header */}
      <header className="border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md px-6 md:px-12 py-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <span className="text-xs tracking-[0.2em] font-semibold uppercase px-2.5 py-1 bg-white/10 rounded border border-white/15 text-zinc-300">
            Admin Console
          </span>
          <h1 className="text-xl font-light tracking-tight">Website Dashboard</h1>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={exportDataFiles}
            className="text-xs text-zinc-300 hover:text-white px-3 py-1.5 border border-white/20 rounded-full hover:bg-white/10 transition flex items-center gap-1.5"
          >
            <span>💾 Export JSON Files</span>
          </button>
          <Link
            href="/"
            target="_blank"
            className="text-xs text-zinc-400 hover:text-white px-3 py-1.5 border border-white/10 rounded-full hover:border-white/30 transition flex items-center gap-1.5"
          >
            <span>Live Website</span>
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </Link>
          <button
            onClick={handleLogout}
            className="text-xs text-zinc-400 hover:text-red-400 px-3 py-1.5 border border-white/10 rounded-full hover:border-red-500/30 transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto w-full px-6 md:px-12 py-8 flex-1">
        {/* Navigation Tabs */}
        <nav className="flex gap-2 border-b border-white/10 mb-8 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-5 py-2.5 text-sm rounded-lg transition font-medium whitespace-nowrap ${
              activeTab === 'overview' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-5 py-2.5 text-sm rounded-lg transition font-medium whitespace-nowrap ${
              activeTab === 'projects' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            🎨 Projects ({projects.length})
          </button>
          <button
            onClick={() => setActiveTab('pages')}
            className={`px-5 py-2.5 text-sm rounded-lg transition font-medium whitespace-nowrap ${
              activeTab === 'pages' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            📄 Page Editor
          </button>
          <button
            onClick={() => setActiveTab('media')}
            className={`px-5 py-2.5 text-sm rounded-lg transition font-medium whitespace-nowrap ${
              activeTab === 'media' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            🖼️ Media & Uploads ({mediaFiles.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-5 py-2.5 text-sm rounded-lg transition font-medium whitespace-nowrap ${
              activeTab === 'settings' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            ⚙️ Security Settings
          </button>
        </nav>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-6">
                <span className="text-xs uppercase tracking-widest text-zinc-500 font-medium">Total Portfolio Items</span>
                <div className="text-4xl font-light mt-2">{projects.length}</div>
                <div className="text-xs text-zinc-400 mt-2">Environment & Product Renders</div>
              </div>
              <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-6">
                <span className="text-xs uppercase tracking-widest text-zinc-500 font-medium">Dynamic Custom Pages</span>
                <div className="text-4xl font-light mt-2">{customPages.length}</div>
                <div className="text-xs text-zinc-400 mt-2">User-Created Custom Routes</div>
              </div>
              <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-6">
                <span className="text-xs uppercase tracking-widest text-zinc-500 font-medium">Uploaded Assets</span>
                <div className="text-4xl font-light mt-2">{mediaFiles.length}</div>
                <div className="text-xs text-zinc-400 mt-2">Stored in Browser Library</div>
              </div>
            </div>

            <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6">
              <h2 className="text-lg font-light mb-4">Quick Management Actions</h2>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => {
                    setActiveTab('projects');
                    openNewProjectModal();
                  }}
                  className="px-5 py-2.5 bg-white text-black font-semibold text-xs rounded-lg uppercase tracking-wider hover:bg-zinc-200 transition"
                >
                  + Add New Portfolio Project
                </button>
                <button
                  onClick={() => {
                    setActiveTab('pages');
                    openNewPageModal();
                  }}
                  className="px-5 py-2.5 bg-white/10 border border-white/20 text-white font-semibold text-xs rounded-lg uppercase tracking-wider hover:bg-white/20 transition"
                >
                  + Add Custom Dynamic Page
                </button>
                <button
                  onClick={() => {
                    setActiveTab('pages');
                    setCoreSubTab('contact');
                  }}
                  className="px-5 py-2.5 bg-white/10 border border-white/20 text-white font-semibold text-xs rounded-lg uppercase tracking-wider hover:bg-white/20 transition"
                >
                  ✉️ Edit Contact Page
                </button>
              </div>
            </div>

            <div className="bg-zinc-900/40 border border-white/10 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-light">Recent Projects Overview</h2>
                <button
                  onClick={() => setActiveTab('projects')}
                  className="text-xs text-zinc-400 hover:text-white transition"
                >
                  View All ({projects.length}) →
                </button>
              </div>

              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                {projects.slice(0, 6).map((p) => (
                  <div key={p.id} className="border border-white/10 bg-black/40 rounded-lg overflow-hidden group">
                    <div className="h-40 relative bg-zinc-800">
                      {p.image && (
                        <Image src={p.image} alt={p.translations?.en?.projectTitle || p.id} fill className="object-cover" />
                      )}
                    </div>
                    <div className="p-4 flex justify-between items-center">
                      <div>
                        <h4 className="text-sm font-medium truncate max-w-[160px]">
                          {p.translations?.en?.projectTitle || p.id}
                        </h4>
                        <span className="text-[10px] uppercase text-zinc-500 tracking-wider">{p.category}</span>
                      </div>
                      <button
                        onClick={() => {
                          setEditingProject(p);
                          setIsProjectModalOpen(true);
                          setActiveTab('projects');
                        }}
                        className="text-xs px-2.5 py-1 border border-white/20 rounded hover:bg-white hover:text-black transition"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROJECTS MANAGER */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div className="flex flex-wrap items-center gap-4 flex-1">
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  className="bg-zinc-900 border border-white/15 rounded-lg px-4 py-2 text-sm w-full max-w-xs focus:outline-none focus:border-white"
                />
                <select
                  value={projectCategoryFilter}
                  onChange={(e) => setProjectCategoryFilter(e.target.value)}
                  className="bg-zinc-900 border border-white/15 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-white"
                >
                  <option value="all">All Categories</option>
                  <option value="environment-design">Environment Design</option>
                  <option value="product-visualization">Product Visualization</option>
                </select>
              </div>

              <button
                onClick={openNewProjectModal}
                className="px-5 py-2.5 bg-white text-black font-semibold text-xs rounded-lg uppercase tracking-wider hover:bg-zinc-200 transition"
              >
                + Add Project
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((p) => (
                <div key={p.id} className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="h-48 relative bg-zinc-800 border-b border-white/10">
                      {p.image ? (
                        <Image src={p.image} alt={p.translations?.en?.projectTitle || p.id} fill className="object-cover" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-zinc-600 text-xs">No image</div>
                      )}
                      <span className="absolute top-3 left-3 bg-black/80 backdrop-blur text-[10px] uppercase tracking-wider px-2 py-1 rounded border border-white/10">
                        {p.category}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className="text-lg font-light mb-1">{p.translations?.en?.projectTitle || p.id}</h3>
                      <p className="text-xs text-zinc-400 font-light line-clamp-2 mb-3">
                        {p.translations?.en?.projectDesc}
                      </p>
                      <div className="text-[11px] text-zinc-500 font-mono">
                        Tools: {p.translations?.en?.softwareList || 'N/A'}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex justify-between items-center border-t border-white/5 mt-4 pt-4">
                    <Link
                      href={`/work/${p.category}/${p.id}`}
                      target="_blank"
                      className="text-xs text-zinc-400 hover:text-white transition"
                    >
                      View Page ↗
                    </Link>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingProject(p);
                          setIsProjectModalOpen(true);
                        }}
                        className="px-3 py-1.5 border border-white/20 rounded text-xs hover:bg-white hover:text-black transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProject(p.id)}
                        className="px-3 py-1.5 border border-red-500/30 text-red-400 rounded text-xs hover:bg-red-500 hover:text-white transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: PAGE EDITOR */}
        {activeTab === 'pages' && (
          <div className="space-y-10">
            {/* Core Site Pages Section */}
            <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-6">
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-light">Core Site Pages Content</h2>
                  <p className="text-xs text-zinc-400 font-light">Edit text & settings for Home, Services, About, and Contact pages</p>
                </div>
                <button
                  onClick={handleSaveCorePages}
                  className="px-6 py-2.5 bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-zinc-200 transition"
                >
                  Save Core Content
                </button>
              </div>

              {/* Sub-tabs for Core Pages */}
              <div className="flex gap-2 border-b border-white/10 mb-6 pb-2">
                <button
                  onClick={() => setCoreSubTab('contact')}
                  className={`px-4 py-2 text-xs rounded transition uppercase tracking-wider font-semibold ${
                    coreSubTab === 'contact' ? 'bg-white/20 text-white border border-white/30' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ✉️ Contact Page
                </button>
                <button
                  onClick={() => setCoreSubTab('about')}
                  className={`px-4 py-2 text-xs rounded transition uppercase tracking-wider font-semibold ${
                    coreSubTab === 'about' ? 'bg-white/20 text-white border border-white/30' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ℹ️ About Page
                </button>
                <button
                  onClick={() => setCoreSubTab('home')}
                  className={`px-4 py-2 text-xs rounded transition uppercase tracking-wider font-semibold ${
                    coreSubTab === 'home' ? 'bg-white/20 text-white border border-white/30' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  🏠 Home Page
                </button>
                <button
                  onClick={() => setCoreSubTab('work')}
                  className={`px-4 py-2 text-xs rounded transition uppercase tracking-wider font-semibold ${
                    coreSubTab === 'work' ? 'bg-white/20 text-white border border-white/30' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  💼 Services (/work) Page
                </button>
              </div>

              {corePages && (
                <div className="space-y-6">
                  {/* CONTACT PAGE EDITING */}
                  {coreSubTab === 'contact' && (
                    <div className="space-y-6">
                      <div className="border border-white/10 rounded-lg p-5 bg-black/40">
                        <h3 className="text-sm font-medium mb-4 text-zinc-300">Contact Formspree Action Endpoint URL</h3>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Formspree Form URL</label>
                          <input
                            type="text"
                            value={corePages.contact?.en?.formspreeUrl || ''}
                            onChange={(e) =>
                              setCorePages({
                                ...corePages,
                                contact: {
                                  ...corePages.contact,
                                  en: { ...corePages.contact.en, formspreeUrl: e.target.value },
                                  jp: { ...corePages.contact.jp, formspreeUrl: e.target.value }
                                }
                              })
                            }
                            placeholder="e.g. https://formspree.io/f/xvznvwzk"
                            className="w-full bg-zinc-900 border border-white/15 rounded p-3 text-sm focus:outline-none focus:border-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        {/* EN Contact */}
                        <div className="border border-white/10 rounded-lg p-5 bg-black/40 space-y-4">
                          <h3 className="text-xs uppercase tracking-wider text-zinc-300 font-semibold">English Contact Text</h3>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Page Title</label>
                            <input
                              type="text"
                              value={corePages.contact?.en?.contactTitle || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    en: { ...corePages.contact.en, contactTitle: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Subtitle / Message</label>
                            <textarea
                              rows={2}
                              value={corePages.contact?.en?.contactText || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    en: { ...corePages.contact.en, contactText: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Name Input Placeholder</label>
                            <input
                              type="text"
                              value={corePages.contact?.en?.contactName || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    en: { ...corePages.contact.en, contactName: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Email Input Placeholder</label>
                            <input
                              type="text"
                              value={corePages.contact?.en?.contactEmail || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    en: { ...corePages.contact.en, contactEmail: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Send Button Text</label>
                            <input
                              type="text"
                              value={corePages.contact?.en?.contactSend || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    en: { ...corePages.contact.en, contactSend: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                        </div>

                        {/* JP Contact */}
                        <div className="border border-white/10 rounded-lg p-5 bg-black/40 space-y-4">
                          <h3 className="text-xs uppercase tracking-wider text-zinc-300 font-semibold">Japanese Contact Text (日本語)</h3>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Page Title (JP)</label>
                            <input
                              type="text"
                              value={corePages.contact?.jp?.contactTitle || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    jp: { ...corePages.contact.jp, contactTitle: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Subtitle / Message (JP)</label>
                            <textarea
                              rows={2}
                              value={corePages.contact?.jp?.contactText || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    jp: { ...corePages.contact.jp, contactText: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Name Input Placeholder (JP)</label>
                            <input
                              type="text"
                              value={corePages.contact?.jp?.contactName || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    jp: { ...corePages.contact.jp, contactName: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Email Input Placeholder (JP)</label>
                            <input
                              type="text"
                              value={corePages.contact?.jp?.contactEmail || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    jp: { ...corePages.contact.jp, contactEmail: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Send Button Text (JP)</label>
                            <input
                              type="text"
                              value={corePages.contact?.jp?.contactSend || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  contact: {
                                    ...corePages.contact,
                                    jp: { ...corePages.contact.jp, contactSend: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ABOUT PAGE EDITING */}
                  {coreSubTab === 'about' && (
                    <div className="space-y-6">
                      <div className="border border-white/10 rounded-lg p-5 bg-black/40">
                        <h3 className="text-sm font-medium mb-4 text-zinc-300">About Page Main Image</h3>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={corePages.about?.en?.aboutImage || ''}
                            onChange={(e) =>
                              setCorePages({
                                ...corePages,
                                about: {
                                  ...corePages.about,
                                  en: { ...corePages.about.en, aboutImage: e.target.value },
                                  jp: { ...corePages.about.jp, aboutImage: e.target.value }
                                }
                              })
                            }
                            className="flex-1 bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white font-mono"
                          />
                          <label className="px-4 py-2.5 bg-white/10 border border-white/20 text-xs text-white rounded cursor-pointer hover:bg-white/20 transition flex items-center">
                            <span>Upload Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'aboutImage')}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        {/* EN About */}
                        <div className="border border-white/10 rounded-lg p-5 bg-black/40 space-y-4">
                          <h3 className="text-xs uppercase tracking-wider text-zinc-300 font-semibold">English About Content</h3>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Page Title</label>
                            <input
                              type="text"
                              value={corePages.about?.en?.aboutTitle || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    en: { ...corePages.about.en, aboutTitle: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Mission Title</label>
                            <input
                              type="text"
                              value={corePages.about?.en?.missionTitle || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    en: { ...corePages.about.en, missionTitle: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Paragraph 1</label>
                            <textarea
                              rows={3}
                              value={corePages.about?.en?.p1 || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    en: { ...corePages.about.en, p1: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Paragraph 2</label>
                            <textarea
                              rows={3}
                              value={corePages.about?.en?.p2 || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    en: { ...corePages.about.en, p2: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Paragraph 3 (Floating World Description)</label>
                            <textarea
                              rows={3}
                              value={corePages.about?.en?.p3 || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    en: { ...corePages.about.en, p3: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">CTA Button Text (e.g. START A PROJECT)</label>
                            <input
                              type="text"
                              value={corePages.about?.en?.aboutCta || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    en: { ...corePages.about.en, aboutCta: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                        </div>

                        {/* JP About */}
                        <div className="border border-white/10 rounded-lg p-5 bg-black/40 space-y-4">
                          <h3 className="text-xs uppercase tracking-wider text-zinc-300 font-semibold">Japanese About Content (日本語)</h3>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Page Title (JP)</label>
                            <input
                              type="text"
                              value={corePages.about?.jp?.aboutTitle || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    jp: { ...corePages.about.jp, aboutTitle: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Mission Title (JP)</label>
                            <input
                              type="text"
                              value={corePages.about?.jp?.missionTitle || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    jp: { ...corePages.about.jp, missionTitle: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Paragraph 1 (JP)</label>
                            <textarea
                              rows={3}
                              value={corePages.about?.jp?.p1 || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    jp: { ...corePages.about.jp, p1: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Paragraph 2 (JP)</label>
                            <textarea
                              rows={3}
                              value={corePages.about?.jp?.p2 || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    jp: { ...corePages.about.jp, p2: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">Paragraph 3 (JP)</label>
                            <textarea
                              rows={3}
                              value={corePages.about?.jp?.p3 || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    jp: { ...corePages.about.jp, p3: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-zinc-400 mb-1">CTA Button Text (JP)</label>
                            <input
                              type="text"
                              value={corePages.about?.jp?.aboutCta || ''}
                              onChange={(e) =>
                                setCorePages({
                                  ...corePages,
                                  about: {
                                    ...corePages.about,
                                    jp: { ...corePages.about.jp, aboutCta: e.target.value }
                                  }
                                })
                              }
                              className="w-full bg-zinc-900 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* HOME PAGE EDITING */}
                  {coreSubTab === 'home' && (
                    <div className="border border-white/10 rounded-lg p-5 bg-black/40">
                      <h3 className="text-sm font-medium mb-4 text-zinc-300">Home Page Hero Subtitle</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">English Subtitle</label>
                          <textarea
                            rows={3}
                            value={corePages.home?.en?.heroSubtitle || ''}
                            onChange={(e) =>
                              setCorePages({
                                ...corePages,
                                home: {
                                  ...corePages.home,
                                  en: { ...corePages.home.en, heroSubtitle: e.target.value },
                                },
                              })
                            }
                            className="w-full bg-zinc-900 border border-white/15 rounded p-3 text-sm focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Japanese Subtitle (日本語)</label>
                          <textarea
                            rows={3}
                            value={corePages.home?.jp?.heroSubtitle || ''}
                            onChange={(e) =>
                              setCorePages({
                                ...corePages,
                                home: {
                                  ...corePages.home,
                                  jp: { ...corePages.home.jp, heroSubtitle: e.target.value },
                                },
                              })
                            }
                            className="w-full bg-zinc-900 border border-white/15 rounded p-3 text-sm focus:outline-none focus:border-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SERVICES PAGE EDITING */}
                  {coreSubTab === 'work' && (
                    <div className="border border-white/10 rounded-lg p-5 bg-black/40">
                      <h3 className="text-sm font-medium mb-4 text-zinc-300">Services Page (/work) Header</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">English Page Subtitle</label>
                          <input
                            type="text"
                            value={corePages.work?.en?.pageSubtitle || ''}
                            onChange={(e) =>
                              setCorePages({
                                ...corePages,
                                work: {
                                  ...corePages.work,
                                  en: { ...corePages.work.en, pageSubtitle: e.target.value },
                                },
                              })
                            }
                            className="w-full bg-zinc-900 border border-white/15 rounded p-3 text-sm focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Japanese Page Subtitle (日本語)</label>
                          <input
                            type="text"
                            value={corePages.work?.jp?.pageSubtitle || ''}
                            onChange={(e) =>
                              setCorePages({
                                ...corePages,
                                work: {
                                  ...corePages.work,
                                  jp: { ...corePages.work.jp, pageSubtitle: e.target.value },
                                },
                              })
                            }
                            className="w-full bg-zinc-900 border border-white/15 rounded p-3 text-sm focus:outline-none focus:border-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Custom Dynamic Pages Section */}
            <div className="bg-zinc-900/60 border border-white/10 rounded-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-light">Custom Dynamic Pages</h2>
                  <p className="text-xs text-zinc-400 font-light">Add new pages to your website accessible via /page/[slug]</p>
                </div>
                <button
                  onClick={openNewPageModal}
                  className="px-5 py-2.5 bg-white text-black font-semibold text-xs rounded-lg uppercase tracking-wider hover:bg-zinc-200 transition"
                >
                  + Add Custom Page
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {customPages.map((p) => (
                  <div key={p.slug} className="border border-white/10 bg-black/40 rounded-lg p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-light">{p.translations?.en?.title || p.slug}</h3>
                        <span className="text-[10px] font-mono bg-white/10 text-zinc-300 px-2 py-0.5 rounded">
                          /page/{p.slug}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 font-light line-clamp-2 mb-4">
                        {p.translations?.en?.subtitle}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-white/5">
                      <Link
                        href={`/page/${p.slug}`}
                        target="_blank"
                        className="text-xs text-zinc-400 hover:text-white transition"
                      >
                        Visit Page ↗
                      </Link>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingPage(p);
                            setIsPageModalOpen(true);
                          }}
                          className="px-3 py-1.5 border border-white/20 rounded text-xs hover:bg-white hover:text-black transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCustomPage(p.slug)}
                          className="px-3 py-1.5 border border-red-500/30 text-red-400 rounded text-xs hover:bg-red-500 hover:text-white transition"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MEDIA & UPLOADS */}
        {activeTab === 'media' && (
          <div className="space-y-8">
            <div className="bg-zinc-900/60 border border-dashed border-white/20 rounded-xl p-8 text-center hover:border-white/40 transition">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}
                className="hidden"
              />
              <div className="max-w-md mx-auto">
                <svg className="w-12 h-12 text-zinc-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="text-lg font-light mb-2">Upload Image Asset</h3>
                <p className="text-xs text-zinc-400 mb-6">Supports JPG, PNG, WEBP, GIF (Saved to Browser Asset Library)</p>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-zinc-200 transition"
                >
                  Choose Image File
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-light mb-4">Uploaded Asset Library ({mediaFiles.length})</h2>
              {mediaFiles.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 font-light text-sm bg-zinc-900/30 rounded-xl border border-white/5">
                  No images uploaded yet. Upload an image above to use it across your website.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {mediaFiles.map((item) => (
                    <div key={item.id} className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden group">
                      <div className="h-44 relative bg-zinc-800">
                        <Image src={item.url} alt={item.name} fill className="object-cover" />
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-mono truncate text-zinc-300 mb-2">{item.name}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(item.url);
                              showToast('Image URL copied to clipboard!', 'info');
                            }}
                            className="flex-1 text-[11px] py-1 border border-white/20 rounded hover:bg-white hover:text-black transition"
                          >
                            Copy Data URL
                          </button>
                          <button
                            onClick={() => handleDeleteMedia(item.id)}
                            className="px-2 text-[11px] py-1 border border-red-500/30 text-red-400 rounded hover:bg-red-500 hover:text-white transition"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SECURITY SETTINGS */}
        {activeTab === 'settings' && (
          <div className="max-w-xl bg-zinc-900/60 border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-light mb-2">Admin Security Settings</h2>
            <p className="text-xs text-zinc-400 mb-6">Change local passcode used to unlock this dashboard.</p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const newPass = (e.target as any).newPass.value;
                if (newPass && newPass.length >= 4) {
                  localStorage.setItem('custom_admin_passcode', newPass);
                  sessionStorage.setItem('admin_token', newPass);
                  showToast('Admin passcode updated successfully!', 'success');
                } else {
                  showToast('Passcode must be at least 4 characters long', 'error');
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">New Passcode</label>
                <input
                  type="password"
                  name="newPass"
                  placeholder="Enter new passcode"
                  className="w-full bg-black/60 border border-white/15 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-white"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-zinc-200 transition"
              >
                Update Passcode
              </button>
            </form>
          </div>
        )}
      </div>

      {/* PROJECT EDIT/ADD MODAL */}
      {isProjectModalOpen && editingProject && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-900 border border-white/15 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h2 className="text-xl font-light">
                {projects.some((p) => p.id === editingProject.id) ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button
                onClick={() => setIsProjectModalOpen(false)}
                className="text-zinc-400 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Project ID *</label>
                  <input
                    type="text"
                    value={editingProject.id || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, id: e.target.value })}
                    className="w-full bg-black/60 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Category *</label>
                  <select
                    value={editingProject.category || 'environment-design'}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    className="w-full bg-black/60 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white"
                  >
                    <option value="environment-design">Environment Design</option>
                    <option value="product-visualization">Product Visualization</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Image URL / Data URL *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingProject.image || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                    className="flex-1 bg-black/60 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white font-mono"
                    required
                  />
                  <label className="px-4 py-2.5 bg-white/10 border border-white/20 text-xs text-white rounded cursor-pointer hover:bg-white/20 transition flex items-center">
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'project')}
                      className="hidden"
                    />
                  </label>
                </div>
                {editingProject.image && (
                  <div className="mt-3 h-32 relative bg-black/40 border border-white/10 rounded overflow-hidden">
                    <Image src={editingProject.image} alt="Preview" fill className="object-cover" />
                  </div>
                )}
              </div>

              {/* English Fields */}
              <div className="border border-white/10 rounded-lg p-4 bg-black/30 space-y-3">
                <h4 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">English Details</h4>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Project Title (EN)</label>
                  <input
                    type="text"
                    value={editingProject.translations?.en?.projectTitle || ''}
                    onChange={(e) => updateEditingProjectEn('projectTitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Description (EN)</label>
                  <textarea
                    rows={3}
                    value={editingProject.translations?.en?.projectDesc || ''}
                    onChange={(e) => updateEditingProjectEn('projectDesc', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Software / Tools (EN)</label>
                  <input
                    type="text"
                    value={editingProject.translations?.en?.softwareList || ''}
                    onChange={(e) => updateEditingProjectEn('softwareList', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              {/* Japanese Fields */}
              <div className="border border-white/10 rounded-lg p-4 bg-black/30 space-y-3">
                <h4 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Japanese Details (日本語)</h4>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Project Title (JP)</label>
                  <input
                    type="text"
                    value={editingProject.translations?.jp?.projectTitle || ''}
                    onChange={(e) => updateEditingProjectJp('projectTitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Description (JP)</label>
                  <textarea
                    rows={3}
                    value={editingProject.translations?.jp?.projectDesc || ''}
                    onChange={(e) => updateEditingProjectJp('projectDesc', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-5 py-2 border border-white/20 rounded text-xs hover:bg-white/10 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-white text-black font-semibold text-xs rounded uppercase tracking-wider hover:bg-zinc-200 transition"
                >
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOM PAGE EDIT/ADD MODAL */}
      {isPageModalOpen && editingPage && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-900 border border-white/15 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h2 className="text-xl font-light">
                {customPages.some((p) => p.slug === editingPage.slug) ? 'Edit Dynamic Page' : 'Add Dynamic Page'}
              </h2>
              <button onClick={() => setIsPageModalOpen(false)} className="text-zinc-400 hover:text-white text-xl">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCustomPage} className="space-y-6">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Page Slug (URL identifier: /page/[slug]) *</label>
                <input
                  type="text"
                  value={editingPage.slug || ''}
                  onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                  className="w-full bg-black/60 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white font-mono"
                  placeholder="e.g. studio-philosophy"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">Banner Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingPage.bannerImage || ''}
                    onChange={(e) => setEditingPage({ ...editingPage, bannerImage: e.target.value })}
                    className="flex-1 bg-black/60 border border-white/15 rounded p-2.5 text-sm focus:outline-none focus:border-white font-mono"
                  />
                  <label className="px-4 py-2.5 bg-white/10 border border-white/20 text-xs text-white rounded cursor-pointer hover:bg-white/20 transition flex items-center">
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files[0], 'page')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* English Details */}
              <div className="border border-white/10 rounded-lg p-4 bg-black/30 space-y-3">
                <h4 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">English Page Content</h4>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Title (EN)</label>
                  <input
                    type="text"
                    value={editingPage.translations?.en?.title || ''}
                    onChange={(e) => updateEditingPageEn('title', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Subtitle (EN)</label>
                  <input
                    type="text"
                    value={editingPage.translations?.en?.subtitle || ''}
                    onChange={(e) => updateEditingPageEn('subtitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Main Content Paragraphs (EN)</label>
                  <textarea
                    rows={5}
                    value={editingPage.translations?.en?.content || ''}
                    onChange={(e) => updateEditingPageEn('content', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              {/* Japanese Details */}
              <div className="border border-white/10 rounded-lg p-4 bg-black/30 space-y-3">
                <h4 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Japanese Page Content (日本語)</h4>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Title (JP)</label>
                  <input
                    type="text"
                    value={editingPage.translations?.jp?.title || ''}
                    onChange={(e) => updateEditingPageJp('title', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Subtitle (JP)</label>
                  <input
                    type="text"
                    value={editingPage.translations?.jp?.subtitle || ''}
                    onChange={(e) => updateEditingPageJp('subtitle', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Main Content Paragraphs (JP)</label>
                  <textarea
                    rows={5}
                    value={editingPage.translations?.jp?.content || ''}
                    onChange={(e) => updateEditingPageJp('content', e.target.value)}
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsPageModalOpen(false)}
                  className="px-5 py-2 border border-white/20 rounded text-xs hover:bg-white/10 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-white text-black font-semibold text-xs rounded uppercase tracking-wider hover:bg-zinc-200 transition"
                >
                  Save Dynamic Page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
