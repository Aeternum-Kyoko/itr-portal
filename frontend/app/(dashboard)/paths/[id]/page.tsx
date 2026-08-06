'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { learningPathApi } from '@/lib/api';
import Link from 'next/link';
import { BookOpen, Clock, ArrowRight, ArrowLeft, CheckCircle, Play, FileText, Video, Zap, GraduationCap, Loader2, Award } from 'lucide-react';
import { getDifficultyColor } from '@/lib/utils';

interface Lesson {
  id: string;
  order: number;
  title: string;
  type: string;
  contentId: string | null;
  content: string | null;
  duration: number;
  isRequired: boolean;
  xpReward: number;
}

interface PathDetail {
  id: string;
  title: string;
  description: string;
  module: string;
  difficulty: string;
  estimatedHours: number;
  lessons: Lesson[];
}

interface Progress {
  id: string;
  currentLessonId: string | null;
  completedLessons: string[];
  progressPercent: number;
  completedAt: string | null;
}

const LESSON_ICONS: Record<string, typeof BookOpen> = {
  ARTICLE: FileText,
  VIDEO: Video,
  INTERACTIVE: Zap,
  QUIZ: GraduationCap,
  PRACTICE: Play,
};

export default function PathDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [path, setPath] = useState<PathDetail | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await learningPathApi.pathProgress(id);
        setPath(res.data.data.path);
        setProgress(res.data.data.progress);
      } catch (err) {
        console.error('Failed to load path', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleComplete = async (lessonId: string) => {
    setCompleting(lessonId);
    try {
      const res = await learningPathApi.completeLesson(id, lessonId);
      setProgress(res.data.data);
    } catch (err) {
      console.error('Failed to complete lesson', err);
    } finally {
      setCompleting(null);
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!path) return <div className="p-8 text-center text-muted-foreground">Path not found</div>;

  const isLessonComplete = (lessonId: string) => progress?.completedLessons.includes(lessonId) || false;
  const isCurrentLesson = (lessonId: string) => progress?.currentLessonId === lessonId;

  return (
    <div className="p-8 animate-fade-in max-w-4xl">
      <Link href="/paths" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Learning Paths
      </Link>

      <div className="glass rounded-2xl p-6 border border-white/10 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${getDifficultyColor(path.difficulty)}`}>
                {path.difficulty}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {path.module}
              </span>
            </div>
            <h1 className="text-2xl font-bold mb-2">{path.title}</h1>
            <p className="text-sm text-muted-foreground">{path.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
          <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {path.lessons.length} lessons</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {path.estimatedHours}h estimated</span>
          <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-400" /> {path.lessons.reduce((acc, l) => acc + l.xpReward, 0)} XP total</span>
        </div>

        {progress && (
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground">{progress.completedLessons.length} of {path.lessons.length} lessons completed</span>
              <span className="text-indigo-400 font-medium">{progress.progressPercent}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress.progressPercent}%` }} />
            </div>
            {progress.completedAt && (
              <div className="mt-3 flex items-center gap-2 text-sm text-green-400">
                <Award className="w-4 h-4" /> Path completed! Certificate earned.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lesson List */}
      <div className="space-y-2">
        {path.lessons.map((lesson, i) => {
          const Icon = LESSON_ICONS[lesson.type] || BookOpen;
          const complete = isLessonComplete(lesson.id);
          const current = isCurrentLesson(lesson.id);

          return (
            <div key={lesson.id}
              className={`glass rounded-xl p-4 border transition-all ${complete ? 'border-green-500/20 bg-green-500/5' : current ? 'border-indigo-500/40 bg-indigo-500/5' : 'border-white/10'}`}>
              <div className="flex items-center gap-4">
                {/* Order/Status */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${complete ? 'bg-green-500/20 border border-green-500/30' : current ? 'bg-indigo-500/20 border border-indigo-500/30' : 'bg-white/5 border border-white/10'}`}>
                  {complete ? <CheckCircle className="w-5 h-5 text-green-400" /> : <span className="text-sm font-bold text-muted-foreground">{i + 1}</span>}
                </div>

                {/* Lesson Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-indigo-400" />
                    <p className="text-sm font-medium truncate">{lesson.title}</p>
                    {lesson.isRequired && <span className="text-xs text-muted-foreground">· Required</span>}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {lesson.duration}m</span>
                    <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-amber-400" /> {lesson.xpReward} XP</span>
                    <span className="uppercase">{lesson.type}</span>
                  </div>
                </div>

                {/* Action */}
                <div className="flex-shrink-0">
                  {complete ? (
                    <span className="text-xs text-green-400 flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Done</span>
                  ) : (
                    <button onClick={() => handleComplete(lesson.id)} disabled={completing === lesson.id}
                      className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-all">
                      {completing === lesson.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      {current ? 'Continue' : 'Start'}
                    </button>
                  )}
                </div>
              </div>

              {/* Lesson Content Preview */}
              {lesson.content && (current || complete) && (
                <div className="mt-3 p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-muted-foreground leading-relaxed">{lesson.content.substring(0, 200)}...</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
