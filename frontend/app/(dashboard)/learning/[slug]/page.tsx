'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { articlesApi } from '@/lib/api';
import Link from 'next/link';
import { ArrowLeft, Clock, BookOpen } from 'lucide-react';
import { formatDate } from '@/lib/utils';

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

function renderMarkdown(content: string): string {
  return content
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-6 mb-3 text-indigo-300">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold mt-8 mb-4 text-foreground">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mt-4 mb-6 gradient-text">$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground font-semibold">$1</strong>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 text-muted-foreground mb-1">• $1</li>')
    .replace(/^(\|.+\|)$/gm, '<tr>$1</tr>')
    .replace(/\|/g, '</td><td class="px-3 py-2 border-b border-white/10 text-sm">')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-indigo-500 pl-4 my-4 text-muted-foreground italic">$1</blockquote>')
    .replace(/`(.+?)`/g, '<code class="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-sm font-mono">$1</code>')
    .replace(/\n\n/g, '</p><p class="text-muted-foreground leading-relaxed mb-4">')
    .replace(/^(?!<[h|l|t|b]).+$/gm, (line) => line ? `<p class="text-muted-foreground leading-relaxed mb-4">${line}</p>` : '');
}

export default function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    articlesApi.getBySlug(slug)
      .then(res => setArticle(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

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
    <div className="p-8 max-w-3xl mx-auto animate-fade-in">
      <Link href="/learning" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Learning Center
      </Link>

      <div className="glass rounded-2xl p-8 border border-white/10 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">{article.category}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="w-3 h-3" />{article.readTimeMin} min read</span>
        </div>
        <h1 className="text-2xl font-bold mb-3">{article.title}</h1>
        <p className="text-muted-foreground">{article.summary}</p>
      </div>

      <div className="glass rounded-2xl p-8 border border-white/10 prose-container">
        <div
          className="space-y-2"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }}
        />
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
