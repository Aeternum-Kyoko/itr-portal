'use client';

import { useEffect, useState } from 'react';
import { casesApi, gstCasesApi } from '@/lib/api';
import Link from 'next/link';
import { Search, Filter, Zap, ChevronRight, BookOpen, ArrowUpDown, ChevronLeft, ChevronRight as CR } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DifficultyPill } from '@/components/shared/DifficultyPill';
import { EmptyState } from '@/components/shared/PageHeader';

interface PracticeCase {
  id: string;
  title: string;
  description: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  assessmentYear: string;
  points: number;
  tags: string[];
}

interface GstCase {
  id: string;
  title: string;
  description: string;
  returnType: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  financialYear: string;
  businessType: string;
  points: number;
  tags: string[];
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'points', label: 'Highest Points' },
  { value: 'difficulty', label: 'Difficulty' },
] as const;

const PAGE_SIZE = 9;

export default function PracticePage() {
  const [tab, setTab] = useState<'all' | 'itr' | 'gst'>('all');
  const [itrCases, setItrCases] = useState<PracticeCase[]>([]);
  const [gstCases, setGstCases] = useState<GstCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [sort, setSort] = useState<typeof SORT_OPTIONS[number]['value']>('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const loadCases = async () => {
      setLoading(true);
      try {
        const [itrRes, gstRes] = await Promise.all([
          casesApi.list({ difficulty: difficulty || undefined }),
          gstCasesApi?.list?.({ difficulty: difficulty || undefined }) ?? Promise.resolve({ data: { data: [] } }),
        ]);
        setItrCases(itrRes.data.data || []);
        setGstCases(gstRes.data?.data || []);
      } finally {
        setLoading(false);
      }
    };
    loadCases();
  }, [difficulty]);

  useEffect(() => { setPage(1); }, [tab, filter, difficulty, sort]);

  const sortCases = <T extends { difficulty: string; points: number; id: string }>(arr: T[]): T[] => {
    const sorted = [...arr];
    if (sort === 'points') sorted.sort((a, b) => b.points - a.points);
    else if (sort === 'difficulty') sorted.sort((a, b) => {
      const order = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };
      return order[a.difficulty as keyof typeof order] - order[b.difficulty as keyof typeof order];
    });
    return sorted;
  };

  const filterCases = <T extends { title: string; description: string; tags: string[] }>(arr: T[]): T[] =>
    arr.filter(c =>
      c.title.toLowerCase().includes(filter.toLowerCase()) ||
      c.description.toLowerCase().includes(filter.toLowerCase()) ||
      c.tags.some(t => t.toLowerCase().includes(filter.toLowerCase()))
    );

  const getFilteredCases = () => {
    if (tab === 'itr') return sortCases(filterCases(itrCases));
    if (tab === 'gst') return sortCases(filterCases(gstCases));
    return [...sortCases(filterCases(itrCases)), ...sortCases(filterCases(gstCases))];
  };

  const allFiltered = getFilteredCases() as any[];
  const totalPages = Math.ceil(allFiltered.length / PAGE_SIZE);
  const paged = allFiltered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="p-6 lg:p-12 page-fade">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Practice Cases</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Choose a scenario and practice filing your Income Tax Returns or GST Returns</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="mb-6">
        <TabsList>
          <TabsTrigger value="all">All Cases ({itrCases.length + gstCases.length})</TabsTrigger>
          <TabsTrigger value="itr">ITR Filing ({itrCases.length})</TabsTrigger>
          <TabsTrigger value="gst">GST Filing ({gstCases.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search cases by title or tag..."
            className="w-full pl-9 pr-4 py-2.5 bg-secondary border border-border rounded-xl text-[13px] focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {['', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((d) => (
            <button key={d} onClick={() => setDifficulty(d)}
              className={`px-3 py-2 text-[12px] rounded-lg border transition-colors ${difficulty === d ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:border-muted-foreground/40'}`}>
              {d || 'All Levels'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
          <select value={sort} onChange={(e) => setSort(e.target.value as any)}
            className="px-3 py-2 text-[12px] rounded-lg border border-border bg-secondary text-foreground focus:outline-none focus:border-primary">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="glass-card rounded-2xl h-48 animate-pulse" />)}
        </div>
      ) : paged.length === 0 ? (
        <EmptyState icon={BookOpen} title="No practice cases found" description="Try adjusting your filters or search query" />
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paged.map((c: any) => {
              const isGst = c.returnType !== undefined;
              return (
                <Link key={c.id} href={isGst ? `/practice/gst/${c.id}` : `/practice/${c.id}`}
                  className="glass-card rounded-2xl p-6 hover:border-primary/30 transition-colors group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <DifficultyPill difficulty={c.difficulty} />
                      {isGst && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 font-medium">
                          {c.returnType?.replace('GSTR_', 'GSTR-')}
                        </span>
                      )}
                    </div>
                    <span className="flex items-center gap-1 text-[12px] text-muted-foreground font-medium tabular-nums">
                      <Zap className="w-3 h-3" />{c.points} XP
                    </span>
                  </div>
                  <h3 className="font-medium text-[15px] mb-2 text-foreground group-hover:text-primary transition-colors">{c.title}</h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed mb-4 line-clamp-2">{c.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {c.tags.slice(0, 3).map((tag: string) => (
                        <span key={tag} className="text-[11px] px-2 py-0.5 rounded bg-secondary text-muted-foreground">{tag}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-[12px] text-primary group-hover:gap-2 transition-all">
                      Start <ChevronRight className="w-3 h-3" />
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-[12px] text-muted-foreground">
                    <span>{isGst ? `FY ${c.financialYear}` : `AY ${c.assessmentYear?.replace('AY_','').replace('_','-')}`}</span>
                    {isGst && <span className="text-cyan-400">{c.businessType}</span>}
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary/40 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-lg text-[13px] font-medium transition-colors ${page === i + 1 ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:border-primary/40'}`}>
                  {i + 1}
                </button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-2 rounded-lg border border-border disabled:opacity-30 hover:border-primary/40 transition-colors">
                <CR className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
