'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { LayoutDashboard, Users, BookOpen, HelpCircle, FileText, Settings, ArrowLeft, Sparkles, BarChart3 } from 'lucide-react';

const adminNav = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/cases', label: 'Practice Cases', icon: BookOpen },
  { href: '/admin/articles', label: 'Articles', icon: FileText },
  { href: '/admin/quiz', label: 'Quiz Questions', icon: HelpCircle },
  { href: '/admin/tax-rules', label: 'Tax Rules', icon: Settings },
  { href: '/admin/ai-content', label: 'AI Content Studio', icon: Sparkles },
  { href: '/admin/ml-analytics', label: 'ML Analytics', icon: BarChart3 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, loadUser } = useAuthStore();

  useEffect(() => {
    loadUser().then(() => {
      const { user: u, isAuthenticated: auth } = useAuthStore.getState();
      if (!auth || u?.role !== 'ADMIN') router.push('/dashboard');
    });
  }, []);

  if (!user || user.role !== 'ADMIN') return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="fixed left-0 top-0 h-full w-56 glass border-r border-white/10 flex flex-col z-40">
        <div className="p-5 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded bg-amber-500 flex items-center justify-center text-white font-bold text-xs">A</div>
            <span className="font-bold text-sm gradient-text">Admin Panel</span>
          </Link>
          <p className="text-xs text-muted-foreground">{user.name}</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${active ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
                <Icon className="w-4 h-4" />{item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <Link href="/dashboard" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-all">
            <ArrowLeft className="w-4 h-4" /> Back to App
          </Link>
        </div>
      </aside>
      <main className="ml-56 flex-1">{children}</main>
    </div>
  );
}
