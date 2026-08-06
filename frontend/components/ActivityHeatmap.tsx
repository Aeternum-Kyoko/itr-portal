'use client';

import { useMemo } from 'react';

interface ActivityDay {
  date: string;
  count: number;
}

interface ActivityHeatmapProps {
  data: ActivityDay[];
  weeks?: number;
}

export function ActivityHeatmap({ data, weeks = 20 }: ActivityHeatmapProps) {
  const grid = useMemo(() => {
    const days: { date: string; count: number; dayOfWeek: number }[] = [];
    const today = new Date();
    const totalDays = weeks * 7;
    // Align to start of the week (Sunday)
    const startOffset = today.getDay();

    for (let i = totalDays - 1 - startOffset; i >= -startOffset; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const entry = data.find((e) => e.date === dateStr);
      days.push({
        date: dateStr,
        count: entry?.count || 0,
        dayOfWeek: d.getDay(),
      });
    }

    const columns: { date: string; count: number; dayOfWeek: number }[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      columns.push(days.slice(i, i + 7));
    }

    return columns;
  }, [data, weeks]);

  const getColor = (count: number) => {
    if (count === 0) return 'bg-white/5 border-white/5';
    if (count === 1) return 'bg-indigo-500/30 border-indigo-400/30';
    if (count === 2) return 'bg-indigo-500/50 border-indigo-400/40';
    if (count === 3) return 'bg-indigo-500/70 border-indigo-400/50';
    return 'bg-indigo-500 border-indigo-400/60';
  };

  const totalActivities = data.reduce((sum, d) => sum + d.count, 0);
  const activeDays = data.filter((d) => d.count > 0).length;

  return (
    <div className="glass-card rounded-3xl p-8 border border-white/15 shadow-xl">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <span className="text-lg">📊</span> Activity Overview
        </h3>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">
            <span className="text-indigo-300 font-bold">{totalActivities}</span> activities
          </span>
          <span className="text-muted-foreground">
            <span className="text-emerald-300 font-bold">{activeDays}</span> active days
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-3">
        <div className="flex gap-[4px] min-w-fit">
          {grid.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[4px]">
              {week.map((day) => (
                <div
                  key={day.date}
                  className={`w-[18px] h-[18px] rounded-[4px] border transition-all hover:scale-150 hover:z-10 relative group ${getColor(day.count)}`}
                  title={`${day.date}: ${day.count} activit${day.count === 1 ? 'y' : 'ies'}`}
                >
                  {day.count > 0 && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap text-[10px] font-semibold glass px-2 py-1 rounded-lg border border-white/20 text-foreground">
                      {day.count} on {day.date.slice(5)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between mt-5">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>Less</span>
          <div className="w-[18px] h-[18px] rounded-[4px] bg-white/5 border border-white/5" />
          <div className="w-[18px] h-[18px] rounded-[4px] bg-indigo-500/30 border border-indigo-400/30" />
          <div className="w-[18px] h-[18px] rounded-[4px] bg-indigo-500/50 border border-indigo-400/40" />
          <div className="w-[18px] h-[18px] rounded-[4px] bg-indigo-500/70 border border-indigo-400/50" />
          <div className="w-[18px] h-[18px] rounded-[4px] bg-indigo-500 border border-indigo-400/60" />
          <span>More</span>
        </div>
        <span className="text-xs text-muted-foreground font-medium">
          Last {weeks} weeks
        </span>
      </div>
    </div>
  );
}
