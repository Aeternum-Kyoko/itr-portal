'use client';

import { useEffect, useState } from 'react';
import { learningPathApi } from '@/lib/api';
import Link from 'next/link';
import { BookOpen, Clock, ArrowRight, CheckCircle, Play } from 'lucide-react';
import { getDifficultyColor } from '@/lib/utils';

interface LearningPath {
  id: string;
  title: string;
  description: string;
  module: string;
  difficulty: string;
  totalLessons: number;
  estimatedHours: number;
  _count: { lessons: number };
}

interface UserProgress {
  pathId: string;
  progressPercent: number;
  completedAt: string | null;
  path: { title: string; totalLessons: number };
}

export default function LearningPathsPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [pathsRes, progressRes] = await Promise.all([
          learningPathApi.list(),
          learningPathApi.myProgress().catch(() => ({ data: { data: [] } })),
        ]);
        setPaths(pathsRes.data.data || []);
        setProgress(progressRes.data.data || []);
      } catch (err) {
        console.error('Failed to load paths', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin" />
    </div>
  );

  const getProgress = (pathId: string) => progress.find(p => p.pathId === pathId);

  return (
    <div className="p-6 lg:p-12 max-w-5xl page-fade">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Learning Paths</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Structured curriculum to master ITR and GST filing</p>
      </div>

      {paths.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <BookOpen className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
          <p className="text-[13px] text-muted-foreground">No learning paths available yet. Check back soon.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {paths.map(path => {
            const userProg = getProgress(path.id);
            const isComplete = userProg?.completedAt;
            const isInProgress = userProg && userProg.progressPercent > 0 && !isComplete;
            const lessonCount = path._count?.lessons || path.totalLessons || 0;

            return (
              <Link key={path.id} href={`/paths/${path.id}`}
                className="glass-card rounded-2xl p-6 hover:border-primary/30 transition-colors group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${getDifficultyColor(path.difficulty)}`}>
                      {path.difficulty}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium">
                      {path.module}
                    </span>
                  </div>
                  {isComplete && <CheckCircle className="w-4 h-4 text-green-500" />}
                  {isInProgress && <Play className="w-4 h-4 text-muted-foreground" />}
                </div>

                <h3 className="font-medium text-[16px] mb-2 text-foreground group-hover:text-primary transition-colors">{path.title}</h3>
                <p className="text-[13px] text-muted-foreground mb-4 leading-relaxed">{path.description}</p>

                <div className="flex items-center gap-4 text-[12px] text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {lessonCount} lessons</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {path.estimatedHours}h</span>
                </div>

                {userProg && (
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-[12px] mb-1">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-foreground font-medium tabular-nums">{userProg.progressPercent}%</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${userProg.progressPercent}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-[13px] text-primary group-hover:gap-3 transition-all">
                  {isComplete ? 'Review Path' : isInProgress ? 'Continue' : 'Start Learning'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
