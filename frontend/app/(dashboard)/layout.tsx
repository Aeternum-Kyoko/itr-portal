'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import {
  LayoutDashboard, BookOpen, Trophy, BarChart3,
  GraduationCap, Award, User, LogOut, FileText, ChevronRight, Zap, Sparkles
} from 'lucide-react';
import { getLevelTitle, xpToNextLevel } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/practice', label: 'Practice Cases', icon: BookOpen },
  { href: '/quiz', label: 'Knowledge Quiz', icon: GraduationCap },
  { href: '/learning', label: 'Learning Center', icon: FileText },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/reports', label: 'My Reports', icon: BarChart3 },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, loadUser, logout } = useAuthStore();

  useEffect(() => {
    loadUser().then(() => {
      const { isAuthenticated: auth } = useAuthStore.getState();
      if (!auth) router.push('/auth/login');
    });
  }, []);

  if (!isAuthenticated || !user) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const { progress } = xpToNextLevel(user.xp, user.level);

  return (
    <div className="min-h-screen bg-background flex relative">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 glass-panel border-r border-white/15 flex flex-col z-40 shadow-2xl">
        {/* Logo */}
        <div className="p-6 border-b border-white/10">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              ₹
            </div>
            <div>
              <span className="font-extrabold text-lg gradient-text tracking-tight">ITR Portal</span>
              <div className="text-[10px] text-muted-foreground font-medium">Practice & Assessment</div>
            </div>
          </Link>
        </div>

        {/* User Profile Card */}
        <div className="p-4 border-b border-white/10">
          <div className="glass-card rounded-2xl p-4 border border-white/15 shadow-inner">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-extrabold text-sm shadow-md ring-2 ring-indigo-500/40">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate text-foreground">{user.name}</p>
                <p className="text-[11px] text-indigo-300 font-medium truncate">Lv.{user.level} • {getLevelTitle(user.level)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground mb-1.5">
              <span className="flex items-center gap-1 text-amber-400">
                <Zap className="w-3.5 h-3.5 fill-amber-400" />
                {user.xp.toLocaleString()} XP
              </span>
              <span className="font-mono text-indigo-300">{progress}%</span>
            </div>

            <div className="h-2 bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'glass-glow-indigo bg-indigo-600/25 text-white border border-indigo-500/40 shadow-lg'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-indigo-400' : ''}`} />
                <span className="flex-1">{item.label}</span>
                {active && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
              </Link>
            );
          })}

          {user.role === 'ADMIN' && (
            <Link
              href="/admin"
              className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                pathname.startsWith('/admin')
                  ? 'glass-glow-amber bg-amber-600/25 text-white border border-amber-500/40 shadow-lg'
                  : 'text-amber-300 hover:bg-amber-500/10'
              }`}
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Admin Control Panel</span>
            </Link>
          )}
        </nav>

        {/* Footer actions */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          {user.streak > 0 && (
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-orange-500/30 text-xs">
              <span className="flex items-center gap-2 font-bold text-orange-300">
                <span className="text-base">🔥</span> {user.streak} Day Streak!
              </span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </div>
          )}

          <button
            onClick={logout}
            className="w-full btn-real-secondary py-2.5 text-xs flex items-center justify-center gap-2 text-red-400 hover:text-red-300 border-red-500/20"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content viewport */}
      <main className="ml-64 flex-1 min-h-screen">
        {children}
      </main>
    </div>
  );
}
