'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import {
  LayoutDashboard, BookOpen, Trophy, BarChart3, Flame, Menu, X,
  GraduationCap, Award, User, LogOut, FileText, Zap, Sparkles, Briefcase, Target, Route, ScrollText
} from 'lucide-react';
import { getLevelTitle, xpToNextLevel } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/insights', label: 'AI Insights', icon: Sparkles },
  { href: '/practice', label: 'Practice Cases', icon: BookOpen },
  { href: '/simulation', label: 'CA Simulation', icon: Briefcase },
  { href: '/challenges', label: 'Daily Challenges', icon: Target },
  { href: '/quiz', label: 'Knowledge Quiz', icon: GraduationCap },
  { href: '/learning', label: 'Learning Center', icon: FileText },
  { href: '/paths', label: 'Learning Paths', icon: Route },
  { href: '/rules-guide', label: 'Rules Guide', icon: ScrollText },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/reports', label: 'My Reports', icon: BarChart3 },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, loadUser, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadUser().then(() => {
      const { isAuthenticated: auth } = useAuthStore.getState();
      if (!auth) router.push('/auth/login');
    });
  }, []);

  useEffect(() => { setSidebarOpen(false); }, [pathname]);

  if (!isAuthenticated || !user) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin" />
    </div>
  );

  const { progress } = xpToNextLevel(user.xp, user.level);

  return (
    <div className="min-h-screen bg-background flex relative">
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-64 glass-panel border-r flex flex-col z-40 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="px-6 pt-7 pb-5">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-[9px] bg-foreground text-background flex items-center justify-center font-semibold text-base">
              ₹
            </div>
            <div>
              <span className="font-semibold text-[15px] tracking-tight text-foreground">CAOS</span>
              <div className="text-[11px] text-muted-foreground">CA Articleship Simulator</div>
            </div>
          </Link>
        </div>

        {/* User Profile */}
        <div className="px-4 pb-4">
          <div className="rounded-xl bg-secondary/60 border border-border p-3.5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-accent border border-border flex items-center justify-center text-foreground font-medium text-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium truncate text-foreground">{user.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">Level {user.level} · {getLevelTitle(user.level)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1.5">
              <span className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                {user.xp.toLocaleString()} XP
              </span>
              <span className="tabular-nums">{progress}%</span>
            </div>

            <div className="h-1 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-primary' : ''}`} />
                <span className="flex-1">{item.label}</span>
              </Link>
            );
          })}

          {user.role === 'ADMIN' && (
            <Link
              href="/admin"
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                pathname.startsWith('/admin')
                  ? 'bg-accent text-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
              }`}
            >
              <Award className={`w-4 h-4 ${pathname.startsWith('/admin') ? 'text-primary' : ''}`} />
              <span>Admin</span>
            </Link>
          )}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t space-y-2">
          {user.streak > 0 && (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-secondary/60 border border-border text-[12px]">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <Flame className="w-3.5 h-3.5 text-orange-400" /> {user.streak}-day streak
              </span>
            </div>
          )}

          <button
            onClick={logout}
            className="w-full py-2 text-[13px] font-medium flex items-center justify-center gap-2 text-muted-foreground hover:text-destructive rounded-lg hover:bg-accent/50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile menu button */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-xl glass flex items-center justify-center text-foreground">
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-30" />}

      {/* Main content viewport */}
      <main className="ml-0 lg:ml-64 flex-1 min-h-screen">
        {children}
      </main>
    </div>
  );
}
