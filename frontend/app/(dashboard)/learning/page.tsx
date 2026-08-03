'use client';

import { useEffect, useState } from 'react';
import { articlesApi } from '@/lib/api';
import Link from 'next/link';
import { Search, Clock, BookOpen, Tag, ChevronRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Article {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  tags: string[];
  readTimeMin: number;
  createdAt: string;
}

interface Category {
  name: string;
  count: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Income Tax Basics': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  '80C': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
  '80D': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  'NPS': 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  'HRA': 'bg-teal-500/20 text-teal-300 border-teal-500/30',
  'Capital Gains': 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  'House Property': 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  'Tax Planning': 'bg-green-500/20 text-green-300 border-green-500/30',
};

export default function LearningPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [artRes, catRes] = await Promise.all([
          articlesApi.list({ category: selectedCat || undefined }),
          articlesApi.getCategories(),
        ]);
        setArticles(artRes.data.data || []);
        setCategories(catRes.data.data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedCat]);

  const filtered = articles.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.summary.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">Learning Center</h1>
        <p className="text-muted-foreground">Deep-dive into Indian Income Tax concepts with curated articles</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-56 flex-shrink-0">
          <div className="glass rounded-2xl p-4 border border-white/10">
            <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">Categories</h3>
            <div className="space-y-1">
              <button onClick={() => setSelectedCat('')}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${!selectedCat ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
                All Articles ({categories.reduce((s, c) => s + c.count, 0)})
              </button>
              {categories.map((cat) => (
                <button key={cat.name} onClick={() => setSelectedCat(cat.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${selectedCat === cat.name ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Articles */}
        <div className="flex-1">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all" />
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="glass rounded-xl h-40 border border-white/10 animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No articles found</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filtered.map((article) => (
                <Link key={article.id} href={`/learning/${article.slug}`}
                  className="glass rounded-xl p-5 border border-white/10 hover:border-indigo-500/40 transition-all card-hover group">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[article.category] || 'bg-slate-500/20 text-slate-300 border-slate-500/30'}`}>
                      {article.category}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm mb-2 group-hover:text-indigo-300 transition-colors leading-snug">{article.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">{article.summary}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{article.readTimeMin} min read</span>
                    <span className="flex items-center gap-1 text-indigo-400 group-hover:gap-2 transition-all">Read <ChevronRight className="w-3 h-3" /></span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
