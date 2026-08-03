'use client';

import { useEffect, useState } from 'react';
import { articlesApi, adminApi } from '@/lib/api';
import { Search, Plus, Trash2, Edit2, ShieldAlert, FileText, Check, X, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Article {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: string;
  tags: string[];
  readTimeMin: number;
  isPublished: boolean;
  createdAt: string;
}

const DEFAULT_ARTICLE_CONTENT = `# Title of the Article

## Section 1
Provide detailed explanation...

### Key points:
- Bullet 1
- Bullet 2

## Summary
Brief wrap up...`;

export default function AdminArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchArticles = () => {
    setLoading(true);
    articlesApi.list()
      .then((res) => {
        setArticles(res.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleStartCreate = () => {
    setEditingArticle({
      title: '',
      summary: '',
      category: 'General',
      content: DEFAULT_ARTICLE_CONTENT,
      tags: [],
      readTimeMin: 5,
      isPublished: true,
    });
    setIsEditing(true);
    setErrorMsg('');
  };

  const handleStartEdit = (a: Article) => {
    setEditingArticle(a);
    setIsEditing(true);
    setErrorMsg('');
  };

  const handleDeleteArticle = (id: string) => {
    if (!confirm('Are you sure you want to delete this article? It will be removed from the student learning library.')) return;
    
    adminApi.deleteArticle(id)
      .then(() => {
        fetchArticles();
      })
      .catch((err) => {
        alert(err.response?.data?.message || 'Failed to delete article');
      });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;

    const payload = {
      ...editingArticle,
      readTimeMin: Number(editingArticle.readTimeMin),
      tags: typeof editingArticle.tags === 'string' 
        ? (editingArticle.tags as string).split(',').map(t => t.trim()).filter(Boolean)
        : editingArticle.tags
    };

    setErrorMsg('');

    const action = editingArticle.id 
      ? adminApi.updateArticle(editingArticle.id, payload)
      : adminApi.createArticle(payload);

    action
      .then(() => {
        setIsEditing(false);
        setEditingArticle(null);
        fetchArticles();
      })
      .catch((err) => {
        setErrorMsg(err.response?.data?.message || 'Failed to save article. Please check form validation.');
      });
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight gradient-text">Article Management</h1>
          <p className="text-muted-foreground">Manage the educational content and guides in the student Learning Center.</p>
        </div>
        {!isEditing && (
          <button
            onClick={handleStartCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-sm transition-all shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" /> Create Article
          </button>
        )}
      </div>

      {isEditing && editingArticle ? (
        <form onSubmit={handleSave} className="glass p-6 rounded-xl border border-white/5 space-y-6">
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold">{editingArticle.id ? 'Edit Article' : 'New Article'}</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setIsEditing(false); setEditingArticle(null); }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-sm transition-colors"
              >
                Save Article
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm flex gap-2">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={editingArticle.title || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                  placeholder="e.g. Section 80C Deductions"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Summary</label>
                <textarea
                  required
                  rows={3}
                  value={editingArticle.summary || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, summary: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50 text-xs"
                  placeholder="Brief summary shown in article listing card..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Category</label>
                <input
                  type="text"
                  required
                  value={editingArticle.category || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, category: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                  placeholder="e.g. 80C, HRA, Capital Gains"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Read Time (min)</label>
                  <input
                    type="number"
                    required
                    value={editingArticle.readTimeMin || 5}
                    onChange={(e) => setEditingArticle({ ...editingArticle, readTimeMin: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Published</label>
                  <select
                    value={editingArticle.isPublished ? 'true' : 'false'}
                    onChange={(e) => setEditingArticle({ ...editingArticle, isPublished: e.target.value === 'true' })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50 text-white"
                  >
                    <option value="true" className="bg-neutral-900 text-white">Yes, Publish</option>
                    <option value="false" className="bg-neutral-900 text-white">Draft Mode</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={Array.isArray(editingArticle.tags) ? editingArticle.tags.join(', ') : editingArticle.tags || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, tags: e.target.value as any })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                  placeholder="basics, deduction, tax-planning"
                />
              </div>
            </div>

            {/* Markdown editor */}
            <div className="lg:col-span-2 space-y-2">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">Markdown Content</label>
              <textarea
                required
                rows={16}
                value={editingArticle.content}
                onChange={(e) => setEditingArticle({ ...editingArticle, content: e.target.value })}
                className="w-full bg-neutral-950 font-mono text-sm border border-white/10 rounded-lg p-4 focus:outline-none focus:border-amber-500/50 text-white"
                placeholder="Markdown is fully supported..."
              />
            </div>
          </div>
        </form>
      ) : (
        <div className="glass rounded-xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-muted-foreground">
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider">Article Title</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider">Category</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-center">Status</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-center">Read Time</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center">
                      <Loader2 className="w-6 h-6 text-amber-500 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : articles.length > 0 ? (
                  articles.map((a) => (
                    <tr key={a.id} className="text-sm hover:bg-white/5 transition-all">
                      <td className="py-4 px-4 max-w-sm">
                        <p className="font-semibold text-white flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-amber-400" />
                          {a.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{a.summary}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white/5 text-muted-foreground border border-white/10">
                          {a.category}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${a.isPublished ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                          {a.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center text-muted-foreground font-medium">
                        {a.readTimeMin} min
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => handleStartEdit(a)}
                            className="p-1.5 hover:bg-white/10 rounded-md text-muted-foreground hover:text-white transition-all"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteArticle(a.id)}
                            className="p-1.5 hover:bg-rose-500/20 rounded-md text-muted-foreground hover:text-rose-400 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground text-sm">
                      No educational articles found. Click "Create Article" to write one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
