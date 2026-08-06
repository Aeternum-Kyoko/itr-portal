'use client';

import { useEffect, useState } from 'react';
import { userApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { reportsApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { FileText, Download, BarChart3, Loader2 } from 'lucide-react';

interface Report {
  id: string;
  fileName: string;
  createdAt: string;
  attempt?: {
    totalScore: number | null;
    practiceCase?: { title: string };
  };
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    reportsApi.myReports()
      .then(res => setReports(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (fileName: string, reportId: string) => {
    setDownloading(reportId);
    const url = `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/reports/${fileName}`;
    window.open(url, '_blank');
    setDownloading(null);
  };

  return (
    <div className="p-6 lg:p-12 page-fade">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">My Reports</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Download your assessment PDF reports</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="glass-card rounded-xl h-20 animate-pulse" />)}
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <FileText className="w-8 h-8 mx-auto mb-3" />
          <p className="text-[14px] mb-1">No reports yet</p>
          <p className="text-[13px]">Complete a practice case and download your assessment report</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report.id} className="glass-card rounded-xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-[14px] text-foreground">{report.attempt?.practiceCase?.title || 'Assessment Report'}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[12px] text-muted-foreground">{formatDate(report.createdAt)}</span>
                    {report.attempt?.totalScore != null && (
                      <span className="flex items-center gap-1 text-[12px] text-muted-foreground tabular-nums">
                        <BarChart3 className="w-3 h-3" /> Score: {report.attempt.totalScore}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button onClick={() => handleDownload(report.fileName, report.id)}
                disabled={downloading === report.id}
                className="flex items-center gap-2 px-4 py-2 border border-border hover:border-primary/40 rounded-lg text-[13px] font-medium transition-colors">
                {downloading === report.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                Download PDF
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
