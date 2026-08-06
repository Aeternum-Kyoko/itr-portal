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
  'Income Tax Basics': 'bg-primary/15 text-primary',
  '80C': 'bg-primary/15 text-primary',
  '80D': 'bg-primary/15 text-primary',
  'NPS': 'bg-primary/15 text-primary',
  'HRA': 'bg-primary/15 text-primary',
  'Capital Gains': 'bg-primary/15 text-primary',
  'House Property': 'bg-primary/15 text-primary',
  'Tax Planning': 'bg-primary/15 text-primary',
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
    <div className="p-6 lg:p-12 page-fade">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Learning Center</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Deep-dive into Indian Income Tax concepts with curated articles</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-56 flex-shrink-0">
          <div className="glass-card rounded-2xl p-4">
            <h3 className="text-[11px] font-medium mb-3 text-muted-foreground uppercase tracking-wide">Categories</h3>
            <div className="space-y-1">
              <button onClick={() => setSelectedCat('')}
                className={`w-full text-left px-3 py-2 rounded-lg text-[13px] transition-colors ${!selectedCat ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'}`}>
                All Articles ({categories.reduce((s, c) => s + c.count, 0)})
              </button>
              {categories.map((cat) => (
                <button key={cat.name} onClick={() => setSelectedCat(cat.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-[13px] transition-colors ${selectedCat === cat.name ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'}`}>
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
              className="w-full pl-9 pr-4 py-2.5 bg-secondary border border-border rounded-xl text-[13px] focus:outline-none focus:border-primary transition-colors" />
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1,2,3,4].map(i => <div key={i} className="glass-card rounded-xl h-40 animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <BookOpen className="w-8 h-8 mx-auto mb-3" />
              <p className="text-[13px]">No articles found</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filtered.map((article) => (
                <Link key={article.id} href={`/learning/${article.slug}`}
                  className="glass-card rounded-xl p-5 hover:border-primary/30 transition-colors group">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[article.category] || 'bg-secondary text-muted-foreground'}`}>
                      {article.category}
                    </span>
                  </div>
                  <h3 className="font-medium text-[14px] mb-2 text-foreground group-hover:text-primary transition-colors leading-snug">{article.title}</h3>
                  <p className="text-[12px] text-muted-foreground leading-relaxed mb-3 line-clamp-2">{article.summary}</p>
                  <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{article.readTimeMin} min read</span>
                    <span className="flex items-center gap-1 text-primary group-hover:gap-2 transition-all">Read <ChevronRight className="w-3 h-3" /></span>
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
