import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date(date));
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-yellow-400';
  return 'text-red-400';
}

export function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-500/20 text-green-400 border-green-500/30';
  if (score >= 60) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
  return 'bg-red-500/20 text-red-400 border-red-500/30';
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'BEGINNER': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    case 'INTERMEDIATE': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'ADVANCED': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    default: return 'bg-slate-500/20 text-slate-400';
  }
}

export function getLevelTitle(level: number): string {
  const titles = ['', 'Novice', 'Learner', 'Practitioner', 'Analyst', 'Specialist', 'Expert', 'Master', 'Champion', 'Legend', 'Tax Guru'];
  return titles[Math.min(level, 10)] || 'Tax Guru';
}

export function xpToNextLevel(currentXP: number, currentLevel: number): { current: number; next: number; progress: number } {
  const thresholds = [0, 100, 300, 600, 1000, 1500, 2500, 4000, 6000, 9000, Infinity];
  const current = thresholds[currentLevel - 1] || 0;
  const next = thresholds[currentLevel] || Infinity;
  const progress = next === Infinity ? 100 : Math.round(((currentXP - current) / (next - current)) * 100);
  return { current: currentXP - current, next: next === Infinity ? 0 : next - current, progress };
}
