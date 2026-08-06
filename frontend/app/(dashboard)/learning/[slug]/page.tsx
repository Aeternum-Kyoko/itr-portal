'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { articlesApi } from '@/lib/api';
import Link from 'next/link';
import { ArrowLeft, Clock, BookOpen } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  category: string;
  tags: string[];
  readTimeMin: number;
  createdAt: string;
}

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    articlesApi.getBySlug(slug)
      .then(res => setArticle(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
      const el = contentRef.current;
      if (!el) return;
      const total = el.scrollHeight - window.innerHeight;
      const scrolled = window.scrollY;
      setScrollProgress(total > 0 ? Math.min(100, (scrolled / total) * 100) : 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article]);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!article) return (
    <div className="p-8 text-center text-muted-foreground">
      <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
      <p>Article not found</p>
    </div>
  );

  return (
    <div className="p-8 max-w-3xl mx-auto animate-fade-in" ref={contentRef}>
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-white/5 z-50">
        <div className="h-full bg-primary transition-all" style={{ width: `${scrollProgress}%` }} />
      </div>

      <Link href="/learning" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Learning Center
      </Link>

      <div className="glass rounded-2xl p-8 border border-white/10 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">{article.category}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="w-3 h-3" />{article.readTimeMin} min read</span>
          <span className="text-xs text-muted-foreground">{formatDate(article.createdAt)}</span>
        </div>
        <h1 className="text-2xl font-bold mb-3">{article.title}</h1>
        <p className="text-muted-foreground">{article.summary}</p>
      </div>

      <div className="glass rounded-2xl p-8 border border-white/10">
        <div className="prose prose-invert max-w-none
          [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mt-6 [&_h1]:mb-4 [&_h1]:gradient-text
          [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-4 [&_h2]:text-foreground
          [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-3 [&_h3]:text-indigo-300
          [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_p]:mb-4
          [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:text-muted-foreground [&_ul]:mb-4
          [&_ol]:list-decimal [&_ol]:ml-6 [&_ol]:text-muted-foreground [&_ol]:mb-4
          [&_li]:mb-1
          [&_strong]:text-foreground [&_strong]:font-semibold
          [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-indigo-500/20 [&_code]:text-indigo-300 [&_code]:text-sm [&_code]:font-mono
          [&_pre]:p-4 [&_pre]:rounded-lg [&_pre]:bg-black/30 [&_pre]:overflow-x-auto
          [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-500 [&_blockquote]:pl-4 [&_blockquote]:my-4 [&_blockquote]:text-muted-foreground [&_blockquote]:italic
          [&_table]:w-full [&_table]:my-4
          [&_th]:px-3 [&_th]:py-2 [&_th]:border [&_th]:border-white/10 [&_th]:text-left [&_th]:font-semibold [&_th]:text-foreground [&_th]:bg-white/5
          [&_td]:px-3 [&_td]:py-2 [&_td]:border [&_td]:border-white/10 [&_td]:text-sm [&_td]:text-muted-foreground
          [&_a]:text-indigo-400 [&_a]:underline [&_a]:hover:text-indigo-300
        ">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {article.content}
          </ReactMarkdown>
        </div>
      </div>

      {article.tags.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {article.tags.map(tag => (
            <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-muted-foreground">#{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
}
