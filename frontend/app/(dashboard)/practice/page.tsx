'use client';

import { useEffect, useState } from 'react';
import { casesApi } from '@/lib/api';
import Link from 'next/link';
import { Search, Filter, Zap, ChevronRight, BookOpen } from 'lucide-react';
import { getDifficultyColor } from '@/lib/utils';

interface PracticeCase {
  id: string;
  title: string;
  description: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  assessmentYear: string;
  points: number;
  tags: string[];
}

export default function PracticePage() {
  const [cases, setCases] = useState<PracticeCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [difficulty, setDifficulty] = useState('');

  useEffect(() => {
    const loadCases = async () => {
      try {
        const res = await casesApi.list({ difficulty: difficulty || undefined });
        setCases(res.data.data || []);
      } finally {
        setLoading(false);
      }
    };
    loadCases();
  }, [difficulty]);

  const filtered = cases.filter(c =>
    c.title.toLowerCase().includes(filter.toLowerCase()) ||
    c.description.toLowerCase().includes(filter.toLowerCase()) ||
    c.tags.some(t => t.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">Practice Cases</h1>
        <p className="text-muted-foreground">Choose a scenario and practice filing your Income Tax Return</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search cases by title or tag..."
            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {['', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((d) => (
            <button key={d} onClick={() => setDifficulty(d)}
              className={`px-3 py-2 text-xs rounded-lg border transition-all ${difficulty === d ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}>
              {d || 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="glass rounded-2xl h-48 border border-white/10 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No practice cases found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c) => (
            <Link key={c.id} href={`/practice/${c.id}`}
              className="glass rounded-2xl p-6 border border-white/10 hover:border-indigo-500/40 transition-all card-hover group">
              <div className="flex items-start justify-between mb-3">
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getDifficultyColor(c.difficulty)}`}>
                  {c.difficulty}
                </span>
                <span className="flex items-center gap-1 text-xs text-amber-400 font-medium">
                  <Zap className="w-3 h-3" />{c.points} XP
                </span>
              </div>
              <h3 className="font-semibold text-base mb-2 group-hover:text-indigo-300 transition-colors">{c.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">{c.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {c.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 rounded bg-white/5 text-muted-foreground">{tag}</span>
                  ))}
                </div>
                <div className="flex items-center gap-1 text-xs text-indigo-400 group-hover:gap-2 transition-all">
                  Start <ChevronRight className="w-3 h-3" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-muted-foreground">
                <span>AY {c.assessmentYear.replace('AY_','').replace('_','-')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
