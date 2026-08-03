'use client';

import { useEffect, useState } from 'react';
import { casesApi, adminApi } from '@/lib/api';
import { Search, Plus, Trash2, Edit2, ShieldAlert, Check, X, Loader2 } from 'lucide-react';
import { getDifficultyColor } from '@/lib/utils';

interface Case {
  id: string;
  title: string;
  description: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  assessmentYear: 'AY_2024_25' | 'AY_2025_26';
  points: number;
  tags: string[];
  incomeData: any;
  correctAnswers: any;
}

const DEFAULT_INCOME_DATA = {
  salary: {
    annualCTC: 800000,
    basicSalary: 400000,
    hra: 160000,
    specialAllowance: 120000,
    bonus: 80000,
    lta: 20000,
    employerNPS: 0,
    epfContribution: 48000,
    professionalTax: 2400,
    tdsDeducted: 45000,
    rentPaid: 120000,
    isMetroCity: true
  },
  deductions: [
    { section: "80C", description: "EPF Contribution", amount: 48000 },
    { section: "80C", description: "PPF", amount: 50000 },
    { section: "80D", description: "Health Insurance (Self)", amount: 15000 }
  ]
};

const DEFAULT_CORRECT_ANSWERS = {
  grossSalary: 780000,
  standardDeduction: 50000,
  taxableSalary: 730000,
  hraExemption: 120000,
  totalDeductions80C: 98000,
  totalDeductions80D: 15000,
  taxableIncome: { old: 517000, new: 655000 },
  taxLiability: { old: 26700, new: 32750 },
  recommendedRegime: "OLD",
  deductionClassification: {
    "EPF Contribution": "80C",
    "PPF": "80C",
    "Health Insurance (Self)": "80D"
  }
};

export default function AdminCases() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCase, setEditingCase] = useState<Partial<Case> | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [incomeJsonStr, setIncomeJsonStr] = useState('');
  const [answersJsonStr, setAnswersJsonStr] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchCases = () => {
    setLoading(true);
    casesApi.list()
      .then((res) => {
        setCases(res.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCases();
  }, []);

  const handleStartCreate = () => {
    setEditingCase({
      title: '',
      description: '',
      difficulty: 'BEGINNER',
      assessmentYear: 'AY_2025_26',
      points: 100,
      tags: [],
    });
    setIncomeJsonStr(JSON.stringify(DEFAULT_INCOME_DATA, null, 2));
    setAnswersJsonStr(JSON.stringify(DEFAULT_CORRECT_ANSWERS, null, 2));
    setIsEditing(true);
    setErrorMsg('');
  };

  const handleStartEdit = (c: Case) => {
    setEditingCase(c);
    setIncomeJsonStr(JSON.stringify(c.incomeData, null, 2));
    setAnswersJsonStr(JSON.stringify(c.correctAnswers, null, 2));
    setIsEditing(true);
    setErrorMsg('');
  };

  const handleDeleteCase = (id: string) => {
    if (!confirm('Are you sure you want to delete this practice case? Students will no longer be able to attempt it.')) return;
    
    adminApi.deleteCase(id)
      .then(() => {
        fetchCases();
      })
      .catch((err) => {
        alert(err.response?.data?.message || 'Failed to delete case');
      });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCase) return;

    try {
      const parsedIncome = JSON.parse(incomeJsonStr);
      const parsedAnswers = JSON.parse(answersJsonStr);

      const payload = {
        ...editingCase,
        incomeData: parsedIncome,
        correctAnswers: parsedAnswers,
        points: Number(editingCase.points),
        tags: typeof editingCase.tags === 'string' 
          ? (editingCase.tags as string).split(',').map(t => t.trim()).filter(Boolean)
          : editingCase.tags
      };

      setErrorMsg('');

      const action = editingCase.id 
        ? adminApi.updateCase(editingCase.id, payload)
        : adminApi.createCase(payload);

      action
        .then(() => {
          setIsEditing(false);
          setEditingCase(null);
          fetchCases();
        })
        .catch((err) => {
          setErrorMsg(err.response?.data?.message || 'Failed to save case. Please check form validation.');
        });

    } catch (e: any) {
      setErrorMsg(`JSON Parsing Error: ${e.message}. Please verify the syntax of your Income Data or Correct Answers JSON fields.`);
    }
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight gradient-text">Practice Case Management</h1>
          <p className="text-muted-foreground">Add, update, or remove interactive tax filing simulation scenarios.</p>
        </div>
        {!isEditing && (
          <button
            onClick={handleStartCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-sm transition-all shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" /> Create Case
          </button>
        )}
      </div>

      {isEditing && editingCase ? (
        <form onSubmit={handleSave} className="glass p-6 rounded-xl border border-white/5 space-y-6">
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold">{editingCase.id ? 'Edit Practice Case' : 'New Practice Case'}</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setIsEditing(false); setEditingCase(null); }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-foreground rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-sm transition-colors"
              >
                Save Case
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm flex gap-2">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Title</label>
                <input
                  type="text"
                  required
                  value={editingCase.title || ''}
                  onChange={(e) => setEditingCase({ ...editingCase, title: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                  placeholder="e.g. Salaried Employee - Basic Filing"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Description</label>
                <textarea
                  required
                  rows={3}
                  value={editingCase.description || ''}
                  onChange={(e) => setEditingCase({ ...editingCase, description: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                  placeholder="Summary of the case, target learning goals..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Difficulty</label>
                  <select
                    value={editingCase.difficulty || 'BEGINNER'}
                    onChange={(e: any) => setEditingCase({ ...editingCase, difficulty: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50 text-white"
                  >
                    <option value="BEGINNER" className="bg-neutral-900 text-white">Beginner</option>
                    <option value="INTERMEDIATE" className="bg-neutral-900 text-white">Intermediate</option>
                    <option value="ADVANCED" className="bg-neutral-900 text-white">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Assessment Year</label>
                  <select
                    value={editingCase.assessmentYear || 'AY_2025_26'}
                    onChange={(e: any) => setEditingCase({ ...editingCase, assessmentYear: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50 text-white"
                  >
                    <option value="AY_2024_25" className="bg-neutral-900 text-white">AY 2024-25</option>
                    <option value="AY_2025_26" className="bg-neutral-900 text-white">AY 2025-26</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Points (XP)</label>
                  <input
                    type="number"
                    required
                    value={editingCase.points || 100}
                    onChange={(e) => setEditingCase({ ...editingCase, points: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={Array.isArray(editingCase.tags) ? editingCase.tags.join(', ') : editingCase.tags || ''}
                    onChange={(e) => setEditingCase({ ...editingCase, tags: e.target.value as any })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-500/50"
                    placeholder="salary, 80C, beginner"
                  />
                </div>
              </div>
            </div>

            {/* JSON Inputs */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Provided Income Scenario (JSON)</label>
                <textarea
                  required
                  rows={8}
                  value={incomeJsonStr}
                  onChange={(e) => setIncomeJsonStr(e.target.value)}
                  className="w-full bg-neutral-950 font-mono text-xs border border-white/10 rounded-lg p-4 focus:outline-none focus:border-amber-500/50 text-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Correct Answers & Tax Slabs (JSON)</label>
                <textarea
                  required
                  rows={8}
                  value={answersJsonStr}
                  onChange={(e) => setAnswersJsonStr(e.target.value)}
                  className="w-full bg-neutral-950 font-mono text-xs border border-white/10 rounded-lg p-4 focus:outline-none focus:border-amber-500/50 text-indigo-400"
                />
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="glass rounded-xl border border-white/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-muted-foreground">
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider">Practice Case</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider">Difficulty</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-center">Year</th>
                  <th className="py-3 px-4 font-semibold uppercase tracking-wider text-center">XP Points</th>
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
                ) : cases.length > 0 ? (
                  cases.map((c) => (
                    <tr key={c.id} className="text-sm hover:bg-white/5 transition-all">
                      <td className="py-4 px-4 max-w-sm">
                        <p className="font-semibold text-white">{c.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{c.description}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {c.tags.map((t, i) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-muted-foreground border border-white/5">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getDifficultyColor(c.difficulty)}`}>
                          {c.difficulty}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center text-muted-foreground">
                        {c.assessmentYear.replace('_', ' ')}
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-amber-400">
                        {c.points} XP
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => handleStartEdit(c)}
                            className="p-1.5 hover:bg-white/10 rounded-md text-muted-foreground hover:text-white transition-all"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCase(c.id)}
                            className="p-1.5 hover:bg-rose-500/20 rounded-md text-muted-foreground hover:text-rose-400 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground text-sm">
                      No practice cases found. Click "Create Case" to add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
