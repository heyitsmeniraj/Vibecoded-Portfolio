"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Project {
  id: string;
  category: string;
  image: string;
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
  const [corePages, setCorePages] = useState<CorePagesData | null>(null);
  const [customPages, setCustomPages] = useState<CustomPage[]>([]);
  const [mediaFiles, setMediaFiles] = useState<{ name: string; url: string }[]>([]);
  const [loadingData, setLoadingData] = useState(false);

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

  // Uploading states
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check auth on mount
  useEffect(() => {
    const savedToken = sessionStorage.getItem('admin_token');
    const storedPasscode = localStorage.getItem('custom_admin_passcode') || 'admin123';
    if (savedToken === storedPasscode) {
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects();
      fetchPages();
      fetchMedia();
    }
  }, [isAuthenticated]);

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
      setPasscodeError('Invalid passcode. Try "admin123"');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_token');
    setIsAuthenticated(false);
    showToast('Logged out successfully', 'info');
  };

  // Data fetching functions
  const fetchProjects = async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      if (Array.isArray(data)) setProjects(data);
    } catch (err) {
      showToast('Failed to fetch projects', 'error');
    } finally {
      setLoadingData(false);
    }
  };

  const fetchPages = async () => {
    try {
      const res = await fetch('/api/pages');
      const data = await res.json();
      if (data.core) setCorePages(data.core);
      if (data.custom) setCustomPages(data.custom);
    } catch (err) {
      showToast('Failed to fetch pages data', 'error');
    }
  };

  const fetchMedia = async () => {
    try {
      const res = await fetch('/api/upload');
      const data = await res.json();
      if (data.files) setMediaFiles(data.files);
    } catch (err) {
      showToast('Failed to fetch media assets', 'error');
    }
  };

  // File Upload Handlers
  const handleFileUpload = async (file: File): Promise<string | null> => {
    setIsUploading(true);
    setUploadProgress(`Uploading ${file.name}...`);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.url) {
        showToast('Image uploaded successfully!', 'success');
        fetchMedia();
        return data.url;
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (err: any) {
      showToast(err.message || 'Image upload failed', 'error');
      return null;
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>, targetField?: 'project' | 'page') => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const url = await handleFileUpload(file);
    if (url) {
      if (targetField === 'project' && editingProject) {
        setEditingProject({ ...editingProject, image: url });
      } else if (targetField === 'page' && editingPage) {
        setEditingPage({ ...editingPage, bannerImage: url });
      }
    }
  };

  const handleDeleteMedia = async (filename: string) => {
    if (!confirm(`Are you sure you want to delete "${filename}"?`)) return;
    try {
      const res = await fetch(`/api/upload?file=${encodeURIComponent(filename)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast('Media file deleted', 'info');
        fetchMedia();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to delete file', 'error');
    }
  };

  // Project CRUD
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?.id || !editingProject.category || !editingProject.image) {
      showToast('Please fill in required fields (ID, Category, Image)', 'error');
      return;
    }

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProject),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Project "${editingProject.id}" saved successfully!`, 'success');
        setIsProjectModalOpen(false);
        setEditingProject(null);
        fetchProjects();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to save project', 'error');
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm(`Delete project "${id}"? This action cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast('Project deleted', 'info');
        fetchProjects();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to delete project', 'error');
    }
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

  // Core Pages Save
  const handleSaveCorePages = async () => {
    if (!corePages) return;
    try {
      const resHome = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'core', pageKey: 'home', data: corePages.home }),
      });
      const resWork = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'core', pageKey: 'work', data: corePages.work }),
      });

      if (resHome.ok && resWork.ok) {
        showToast('Core pages content updated successfully!', 'success');
        fetchPages();
      } else {
        throw new Error('Failed to update core pages');
      }
    } catch (err: any) {
      showToast(err.message || 'Error saving core pages', 'error');
    }
  };

  // Custom Page CRUD
  const handleSaveCustomPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage?.slug) {
      showToast('Page Slug is required', 'error');
      return;
    }

    try {
      const res = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'custom', customPage: editingPage }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Custom page "/page/${editingPage.slug}" saved!`, 'success');
        setIsPageModalOpen(false);
        setEditingPage(null);
        fetchPages();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to save page', 'error');
    }
  };

  const handleDeleteCustomPage = async (slug: string) => {
    if (!confirm(`Delete dynamic page "/page/${slug}"?`)) return;
    try {
      const res = await fetch(`/api/pages?slug=${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Page "/page/${slug}" deleted`, 'info');
        fetchPages();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to delete page', 'error');
    }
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
                placeholder="Enter passcode (Default: admin123)"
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
            {/* Quick Metrics */}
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
                <div className="text-xs text-zinc-400 mt-2">Saved in public/uploads</div>
              </div>
            </div>

            {/* Quick Actions Panel */}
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
                  onClick={() => setActiveTab('media')}
                  className="px-5 py-2.5 bg-white/10 border border-white/20 text-white font-semibold text-xs rounded-lg uppercase tracking-wider hover:bg-white/20 transition"
                >
                  📤 Upload Images
                </button>
              </div>
            </div>

            {/* Recent Projects Preview */}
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

            {/* Projects Table / Grid */}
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
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-light">Core Site Pages Content</h2>
                  <p className="text-xs text-zinc-400 font-light">Edit text on Home & Services pages</p>
                </div>
                <button
                  onClick={handleSaveCorePages}
                  className="px-6 py-2.5 bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-zinc-200 transition"
                >
                  Save Core Content
                </button>
              </div>

              {corePages && (
                <div className="space-y-8">
                  {/* Home Hero Subtitle */}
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

                  {/* Services Header */}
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
            {/* Upload Zone */}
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
                <p className="text-xs text-zinc-400 mb-6">Supports JPG, PNG, WEBP, GIF (Saved automatically to server)</p>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="px-6 py-3 bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-lg hover:bg-zinc-200 transition disabled:opacity-50"
                >
                  {isUploading ? uploadProgress || 'Uploading...' : 'Choose Image File'}
                </button>
              </div>
            </div>

            {/* Media Gallery */}
            <div>
              <h2 className="text-xl font-light mb-4">Uploaded Asset Library ({mediaFiles.length})</h2>
              {mediaFiles.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 font-light text-sm bg-zinc-900/30 rounded-xl border border-white/5">
                  No images uploaded yet.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {mediaFiles.map((item) => (
                    <div key={item.name} className="bg-zinc-900/60 border border-white/10 rounded-xl overflow-hidden group">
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
                            Copy URL
                          </button>
                          <button
                            onClick={() => handleDeleteMedia(item.name)}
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

              {/* Main Image Selection */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Image URL / Asset Path *</label>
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
                      onChange={(e) => handleDirectUpload(e, 'project')}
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
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        translations: {
                          ...editingProject.translations!,
                          en: { ...editingProject.translations?.en!, projectTitle: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Description (EN)</label>
                  <textarea
                    rows={3}
                    value={editingProject.translations?.en?.projectDesc || ''}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        translations: {
                          ...editingProject.translations!,
                          en: { ...editingProject.translations?.en!, projectDesc: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Software / Tools (EN)</label>
                  <input
                    type="text"
                    value={editingProject.translations?.en?.softwareList || ''}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        translations: {
                          ...editingProject.translations!,
                          en: { ...editingProject.translations?.en!, softwareList: e.target.value },
                        },
                      })
                    }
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
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        translations: {
                          ...editingProject.translations!,
                          jp: { ...editingProject.translations?.jp!, projectTitle: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Description (JP)</label>
                  <textarea
                    rows={3}
                    value={editingProject.translations?.jp?.projectDesc || ''}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        translations: {
                          ...editingProject.translations!,
                          jp: { ...editingProject.translations?.jp!, projectDesc: e.target.value },
                        },
                      })
                    }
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

              {/* Banner Image */}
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
                      onChange={(e) => handleDirectUpload(e, 'page')}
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
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        translations: {
                          ...editingPage.translations!,
                          en: { ...editingPage.translations?.en!, title: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Subtitle (EN)</label>
                  <input
                    type="text"
                    value={editingPage.translations?.en?.subtitle || ''}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        translations: {
                          ...editingPage.translations!,
                          en: { ...editingPage.translations?.en!, subtitle: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Main Content Paragraphs (EN)</label>
                  <textarea
                    rows={5}
                    value={editingPage.translations?.en?.content || ''}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        translations: {
                          ...editingPage.translations!,
                          en: { ...editingPage.translations?.en!, content: e.target.value },
                        },
                      })
                    }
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
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        translations: {
                          ...editingPage.translations!,
                          jp: { ...editingPage.translations?.jp!, title: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Subtitle (JP)</label>
                  <input
                    type="text"
                    value={editingPage.translations?.jp?.subtitle || ''}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        translations: {
                          ...editingPage.translations!,
                          jp: { ...editingPage.translations?.jp!, subtitle: e.target.value },
                        },
                      })
                    }
                    className="w-full bg-zinc-900 border border-white/15 rounded p-2 text-sm focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Main Content Paragraphs (JP)</label>
                  <textarea
                    rows={5}
                    value={editingPage.translations?.jp?.content || ''}
                    onChange={(e) =>
                      setEditingPage({
                        ...editingPage,
                        translations: {
                          ...editingPage.translations!,
                          jp: { ...editingPage.translations?.jp!, content: e.target.value },
                        },
                      })
                    }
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
