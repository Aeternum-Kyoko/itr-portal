'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { gstCasesApi } from '@/lib/api';
import { formatCurrency, getScoreColor } from '@/lib/utils';
import Link from 'next/link';
import { CheckCircle, XCircle, AlertTriangle, ArrowRight, FileText, Calculator, Trophy, BookOpen } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';

interface GstCaseData {
  id: string;
  title: string;
  description: string;
  returnType: string;
  businessName: string;
  correctAnswers: {
    totalOutputTax?: number;
    totalItcAvailable?: number;
    netTaxPayable?: number;
    netCgst?: number;
    netSgst?: number;
    netIgst?: number;
  };
}

interface UserCalc {
  outputTax: number;
  totalItcAvailable: number;
  netTaxPayable: number;
  netCgst: number;
  netSgst: number;
  netIgst: number;
}

export default function GstResultPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [caseData, setCaseData] = useState<GstCaseData | null>(null);
  const [userCalc, setUserCalc] = useState<UserCalc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await gstCasesApi.getById(id);
        setCaseData(res.data.data);

        const stored = sessionStorage.getItem(`gst_attempt_${id}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          setUserCalc(parsed.userAnswers?.calcResult || null);
        }
      } catch (err) {
        console.error('Failed to load result', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!caseData) return (
    <div className="p-8 text-center text-muted-foreground">
      <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
      <p>Result not found</p>
    </div>
  );

  const correct = caseData.correctAnswers || {};
  const user = userCalc || {} as UserCalc;

  // Calculate score based on accuracy of key fields
  const fields = [
    { label: 'Total Output Tax', user: user.outputTax, correct: correct.totalOutputTax },
    { label: 'Total ITC Available', user: user.totalItcAvailable, correct: correct.totalItcAvailable },
    { label: 'Net CGST Payable', user: user.netCgst, correct: correct.netCgst },
    { label: 'Net SGST Payable', user: user.netSgst, correct: correct.netSgst },
    { label: 'Net IGST Payable', user: user.netIgst, correct: correct.netIgst },
    { label: 'Net Tax Payable', user: user.netTaxPayable, correct: correct.netTaxPayable },
  ];

  const scoredFields = fields.filter(f => f.correct != null);
  const correctCount = scoredFields.filter(f => {
    const diff = Math.abs((f.user || 0) - (f.correct || 0));
    const tolerance = Math.max(1, (f.correct || 0) * 0.05);
    return diff <= tolerance;
  }).length;
  const score = scoredFields.length > 0 ? Math.round((correctCount / scoredFields.length) * 100) : 0;
  const grade = score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D';

  const radialData = [{ value: score, fill: score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444' }];

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 border border-white/10">
        <h1 className="text-xl font-bold mb-1">{caseData.title}</h1>
        <p className="text-sm text-muted-foreground">GST Assessment Complete · {caseData.returnType.replace('GSTR_', 'GSTR-')}</p>
      </div>

      {/* Score Card */}
      <div className="glass rounded-2xl p-8 border border-white/10">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative w-48 h-48 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={8} background={{ fill: '#1e293b' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold ${getScoreColor(score)}`}>{score}%</span>
              <span className={`text-lg font-bold mt-1 px-3 py-1 rounded-full ${score >= 80 ? 'bg-green-500/20 text-green-400' : score >= 60 ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'}`}>Grade {grade}</span>
            </div>
          </div>

          <div className="flex-1 w-full">
            <h3 className="font-semibold mb-4">Field-by-Field Comparison</h3>
            <div className="space-y-3">
              {scoredFields.map((f, i) => {
                const diff = Math.abs((f.user || 0) - (f.correct || 0));
                const tolerance = Math.max(1, (f.correct || 0) * 0.05);
                const isCorrect = diff <= tolerance;
                return (
                  <div key={i} className={`p-3 rounded-xl border ${isCorrect ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{f.label}</span>
                      {isCorrect ? <CheckCircle className="w-4 h-4 text-green-400" /> : <XCircle className="w-4 h-4 text-red-400" />}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className={`p-2 rounded ${isCorrect ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                        <span className="text-muted-foreground">Your answer: </span>
                        <span className={isCorrect ? 'text-green-400 font-medium' : 'text-red-400 font-medium'}>{formatCurrency(f.user || 0)}</span>
                      </div>
                      <div className="p-2 rounded bg-green-500/10">
                        <span className="text-muted-foreground">Correct: </span>
                        <span className="text-green-400 font-medium">{formatCurrency(f.correct || 0)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-4">
        <Link href="/practice" className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-sm font-medium transition-all">
          <FileText className="w-4 h-4" /> Try Another GST Case
        </Link>
        <Link href="/learning" className="flex items-center gap-2 px-5 py-2.5 glass border border-white/20 hover:border-cyan-500/50 rounded-xl text-sm font-medium transition-all">
          <BookOpen className="w-4 h-4 text-cyan-400" /> Learning Center
        </Link>
      </div>
    </div>
  );
}
