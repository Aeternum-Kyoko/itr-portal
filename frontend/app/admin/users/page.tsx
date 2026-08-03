'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Search, Trash2, Calendar, ShieldAlert, Award, Zap, ChevronRight, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'STUDENT' | 'ADMIN';
  xp: number;
  level: number;
  streak: number;
  createdAt: string;
  _count: { attempts: number };
}

interface UserDetail extends User {
  attempts: Array<{
    id: string;
    practiceCase: { title: string };
    totalScore: number;
    status: string;
    createdAt: string;
  }>;
  userBadges: Array<{
    badge: { name: string; icon: string; description: string };
  }>;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchUsers = (q = '', p = 1) => {
    setLoading(true);
    adminApi.getUsers({ search: q || undefined, page: p, limit: 10 })
      .then((res) => {
        setUsers(res.data.data);
        setTotal(res.data.meta.total);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUsers(search, page);
  }, [page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers(search, 1);
  };

  const handleSelectUser = (id: string) => {
    setLoadingDetail(true);
    adminApi.getUserDetail(id)
      .then((res) => {
        setSelectedUser(res.data.data);
        setLoadingDetail(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingDetail(false);
      });
  };

  const handleDeleteUser = (id: string) => {
    if (!confirm('Are you sure you want to delete this user? All their attempts and statistics will be permanently removed.')) return;
    
    adminApi.deleteUser(id)
      .then(() => {
        if (selectedUser?.id === id) setSelectedUser(null);
        fetchUsers(search, page);
      })
      .catch((err) => {
        alert(err.response?.data?.message || 'Failed to delete user');
      });
  };

  return (
    <div className="p-8 grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Users List (Left 2 cols) */}
      <div className="xl:col-span-2 space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight gradient-text">User Management</h1>
          <p className="text-muted-foreground">Monitor students, review their practice histories, and manage profiles.</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50 transition-colors"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-sm transition-colors shadow-lg shadow-amber-500/20">
            Search
          </button>
        </form>

        <div className="glass rounded-xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-muted-foreground">
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider">User</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider">Role</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider">Level / XP</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-center">Attempts</th>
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
                ) : users.length > 0 ? (
                  users.map((u) => (
                    <tr
                      key={u.id}
                      onClick={() => handleSelectUser(u.id)}
                      className={`text-sm cursor-pointer hover:bg-white/5 transition-colors ${selectedUser?.id === u.id ? 'bg-white/5 border-l-2 border-l-amber-500' : ''}`}
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === 'ADMIN' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-medium">Lvl {u.level}</span>
                          <span className="text-xs text-muted-foreground">({u.xp} XP)</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center text-muted-foreground">
                        {u._count.attempts}
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 hover:bg-rose-500/20 rounded-md text-muted-foreground hover:text-rose-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground text-sm">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {total > 10 && (
            <div className="p-4 border-t border-white/5 flex justify-between items-center text-sm">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 bg-white/5 rounded-md hover:bg-white/10 disabled:opacity-50 transition-colors"
              >
                Previous
              </button>
              <span className="text-muted-foreground">Page {page} of {Math.ceil(total / 10)}</span>
              <button
                disabled={page * 10 >= total}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 bg-white/5 rounded-md hover:bg-white/10 disabled:opacity-50 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* User Details (Right 1 col) */}
      <div className="xl:col-span-1">
        {loadingDetail ? (
          <div className="glass p-6 rounded-xl border border-white/5 h-full flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
          </div>
        ) : selectedUser ? (
          <div className="glass p-6 rounded-xl border border-white/5 space-y-6 sticky top-8">
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold tracking-tight">{selectedUser.name}</h2>
              <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
              <div className="flex gap-2 mt-3">
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white/5 text-muted-foreground border border-white/10">
                  Lvl {selectedUser.level}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" /> {selectedUser.xp} XP
                </span>
              </div>
            </div>

            {/* Badges Gallery */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-1.5 text-amber-400">
                <Award className="w-4 h-4" /> Earned Badges ({selectedUser.userBadges.length})
              </h3>
              {selectedUser.userBadges.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {selectedUser.userBadges.map((ub, idx) => (
                    <span
                      key={idx}
                      title={ub.badge.description}
                      className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs flex items-center gap-1"
                    >
                      <span className="text-base">{ub.badge.icon}</span>
                      {ub.badge.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No badges earned yet.</p>
              )}
            </div>

            {/* Attempt History */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-1.5 text-indigo-400">
                <Calendar className="w-4 h-4" /> Practice History ({selectedUser.attempts.length})
              </h3>
              {selectedUser.attempts.length > 0 ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {selectedUser.attempts.map((attempt) => (
                    <div key={attempt.id} className="p-3 bg-white/5 rounded-lg border border-white/5 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-semibold line-clamp-1">{attempt.practiceCase.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{formatDate(attempt.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-bold ${attempt.totalScore ? 'text-amber-400' : 'text-zinc-500'}`}>
                          {attempt.totalScore ? `${Math.round(attempt.totalScore)}%` : 'In Progress'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No practice runs completed yet.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="glass p-8 rounded-xl border border-white/5 h-[300px] flex flex-col items-center justify-center text-center text-muted-foreground space-y-2 sticky top-8">
            <ShieldAlert className="w-8 h-8 text-white/20" />
            <p className="text-sm font-medium">Select a student</p>
            <p className="text-xs max-w-[200px]">Click on any row in the table to load detailed learning analytics.</p>
          </div>
        )}
      </div>
    </div>
  );
}
