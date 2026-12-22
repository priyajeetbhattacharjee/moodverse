import * as React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import {
  Calendar,
  Table2,
  Info,
  ArrowRight,
  Download,
  Tag,
  HeartHandshake,
  Check,
  AlertCircle
} from 'lucide-react';
import { storageService } from '../../services/storageService.js';
import { MOODS } from '../../services/moodService.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/aria-controls';
import { MoodIcon } from './MoodIcon';

interface MoodEntry {
  id: string;
  mood: string;
  timestamp: string;
  note?: string;
  energy?: string;
  sleep?: string;
  tags?: string[];
  whatHelped?: string[];
  whatHelpedNote?: string;
}

interface MoodHistoryViewProps {
  onNavigate: (view: string) => void;
}

const LEVEL_LABELS: Record<number, string> = {
  1: 'Intense',
  2: 'Low / Tense',
  3: 'Steady',
  4: 'Calm',
  5: 'Bright'
};

export function MoodHistoryView({ onNavigate }: MoodHistoryViewProps) {
  const [history, setHistory] = React.useState<MoodEntry[]>(() => storageService.getMoodHistory());
  const [range, setRange] = React.useState<string>('7d');
  const [tagFilter, setTagFilter] = React.useState<string>('all');
  const [showTable, setShowTable] = React.useState<boolean>(false);
  const [exportFeedback, setExportFeedback] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  React.useEffect(() => {
    const refresh = () => setHistory(storageService.getMoodHistory());
    window.addEventListener('mindcare:mood_change', refresh);
    window.addEventListener('mindcare:storage_update', refresh);
    return () => {
      window.removeEventListener('mindcare:mood_change', refresh);
      window.removeEventListener('mindcare:storage_update', refresh);
    };
  }, []);

  const rangeEntries = React.useMemo(() => {
    const now = Date.now();
    const sorted = [...history].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    if (range === '7d') {
      return sorted.filter((item) => new Date(item.timestamp).getTime() >= now - 7 * 86400000);
    }
    if (range === '30d') {
      return sorted.filter((item) => new Date(item.timestamp).getTime() >= now - 30 * 86400000);
    }
    return sorted;
  }, [history, range]);

  const availableTags = React.useMemo(() => {
    const set = new Set<string>();
    rangeEntries.forEach((item) => {
      (item.tags || []).forEach((t) => set.add(t));
    });
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [rangeEntries]);

  React.useEffect(() => {
    if (tagFilter !== 'all' && !availableTags.includes(tagFilter)) {
      setTagFilter('all');
    }
  }, [availableTags, tagFilter]);

  const filteredEntries = React.useMemo(() => {
    if (tagFilter === 'all') return rangeEntries;
    return rangeEntries.filter((item) => (item.tags || []).includes(tagFilter));
  }, [rangeEntries, tagFilter]);

  const newestFirst = React.useMemo(() => [...filteredEntries].reverse(), [filteredEntries]);

  // Last 7 days gentle calendar dots (non-shaming presence view)
  const sevenDayStrip = React.useMemo(() => {
    const days: { key: string; label: string; count: number; moodId: string | null }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(now.getDate() - i);
      const next = new Date(d);
      next.setDate(d.getDate() + 1);
      const dayItems = history.filter((item) => {
        const t = new Date(item.timestamp).getTime();
        return t >= d.getTime() && t < next.getTime();
      });
      days.push({
        key: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString([], { weekday: 'short' }),
        count: dayItems.length,
        moodId: dayItems.length > 0 ? dayItems[0].mood : null
      });
    }
    return days;
  }, [history]);

  const trendData = React.useMemo(
    () =>
      filteredEntries.map((item, idx) => {
        const mood = MOODS[item.mood] || MOODS.calm;
        const dt = new Date(item.timestamp);
        return {
          key: `${item.id}-${idx}`,
          label: dt.toLocaleDateString([], { month: 'short', day: 'numeric' }),
          time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          level: mood.chartLevel || 3,
          moodLabel: mood.label,
          note: item.note || 'No note recorded',
          color: mood.chartColor || '#316342'
        };
      }),
    [filteredEntries]
  );

  const distributionData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    filteredEntries.forEach((item) => {
      counts[item.mood] = (counts[item.mood] || 0) + 1;
    });
    return Object.values(MOODS)
      .map((m) => ({
        id: m.id,
        name: m.label,
        count: counts[m.id] || 0,
        color: m.chartColor || '#316342',
        percent:
          filteredEntries.length > 0
            ? Math.round(((counts[m.id] || 0) / filteredEntries.length) * 100)
            : 0
      }))
      .sort((a, b) => b.count - a.count);
  }, [filteredEntries]);

  const topTags = React.useMemo(() => {
    const counts: Record<string, number> = {};
    filteredEntries.forEach((item) => {
      (item.tags || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filteredEntries]);

  const topHelped = React.useMemo(() => {
    const counts: Record<string, number> = {};
    filteredEntries.forEach((item) => {
      (item.whatHelped || []).forEach((h) => {
        if (h.toLowerCase().startsWith('nothing yet')) return;
        counts[h] = (counts[h] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [filteredEntries]);

  const mostFrequent = distributionData.find((d) => d.count > 0);
  const rangeLabel =
    range === '7d' ? 'past 7 days' : range === '30d' ? 'past 30 days' : 'all recorded time';

  const accessibleSummary =
    filteredEntries.length === 0
      ? `No mood check-ins logged for the ${rangeLabel}${tagFilter !== 'all' ? ` with tag "${tagFilter}"` : ''}.`
      : `In the ${rangeLabel}${tagFilter !== 'all' ? ` with tag "${tagFilter}"` : ''}, you logged ${filteredEntries.length} check-in${
          filteredEntries.length === 1 ? '' : 's'
        }. Most frequently logged state: ${mostFrequent?.name || 'None'} (${
          mostFrequent?.count || 0
        } time${mostFrequent?.count === 1 ? '' : 's'}, ${mostFrequent?.percent || 0}%).`;

  function handleExportCsv() {
    setExportFeedback(null);
    try {
      const csv = storageService.exportMoodHistoryCsv(filteredEntries);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `mindcare-mood-history-${range}-${stamp}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportFeedback({
        type: 'success',
        text: `Downloaded CSV with ${filteredEntries.length} check-in${filteredEntries.length === 1 ? '' : 's'}.`
      });
    } catch {
      setExportFeedback({
        type: 'error',
        text: 'Could not download CSV in this browser.'
      });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge>Personal Reflection</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-main)] mt-2">
            Mood History
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] mt-1">
            Spot personal patterns from your own check-ins in plain language — never clinical scores or diagnoses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={filteredEntries.length === 0}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setShowTable((prev) => !prev)}>
            <Table2 className="h-4 w-4" aria-hidden="true" />
            <span>{showTable ? 'Hide table' : 'Accessible table'}</span>
          </Button>
        </div>
      </div>

      {exportFeedback && (
        <p
          role={exportFeedback.type === 'error' ? 'alert' : 'status'}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
            exportFeedback.type === 'error' ? 'text-[var(--color-tertiary)]' : 'text-[var(--color-primary)]'
          }`}
        >
          {exportFeedback.type === 'error' ? (
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Check className="h-4 w-4" aria-hidden="true" />
          )}
          {exportFeedback.text}
        </p>
      )}

      {/* Calm 7-Day Check-In Overview (non-shaming presence strip) */}
      <Card>
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[var(--text-main)]">Recent 7-day snapshot</p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Every check-in is optional — missed days are completely okay.
            </p>
          </div>
          <div className="grid grid-cols-7 gap-2" role="list" aria-label="Check-ins over the past 7 days">
            {sevenDayStrip.map((day) => {
              const mood = day.moodId ? MOODS[day.moodId] : null;
              return (
                <div
                  key={day.key}
                  role="listitem"
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold"
                    style={
                      mood
                        ? {
                            background: mood.colors.pillBg,
                            color: mood.colors.pillColor,
                            borderColor: 'rgba(49, 99, 66, 0.25)'
                          }
                        : {
                            background: 'var(--bg-surface-low)',
                            color: 'var(--text-subtle)',
                            borderColor: 'var(--border-light)'
                          }
                    }
                    title={mood ? `${day.label}: ${mood.label} (${day.count})` : `${day.label}: No check-in`}
                  >
                    {mood ? <MoodIcon moodId={mood.id} className="h-4 w-4" /> : '–'}
                    <span className="sr-only">
                      {mood ? `${day.label}: ${mood.label}, ${day.count} check-in` : `${day.label}: no check-in`}
                    </span>
                  </span>
                  <span className="text-[11px] font-medium text-[var(--text-subtle)]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Time-range React Aria Tabs */}
      <Tabs selectedKey={range} onSelectionChange={(key) => setRange(String(key))}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabList aria-label="Select mood history time range" className="w-fit">
            <Tab id="7d">Last 7 Days</Tab>
            <Tab id="30d">Last 30 Days</Tab>
            <Tab id="all">All Time</Tab>
          </TabList>

          {availableTags.length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="history-tag-filter" className="text-xs font-semibold text-[var(--text-muted)]">
                Filter by tag
              </label>
              <select
                id="history-tag-filter"
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="h-9 rounded-full border border-[var(--border-light)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-main)]"
              >
                <option value="all">All tags</option>
                {availableTags.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <TabPanel id={range} className="flex flex-col gap-6 mt-2">
          {/* Plain-language Summary */}
          <Card>
            <CardContent className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-wash)] text-[var(--color-primary)]"
                >
                  <Calendar className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-main)]">
                    Plain-language summary ({rangeLabel})
                  </p>
                  <p className="text-sm text-[var(--text-muted)] mt-0.5">{accessibleSummary}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[var(--text-subtle)]">
                {filteredEntries.length} total check-in{filteredEntries.length === 1 ? '' : 's'}
              </span>
            </CardContent>
          </Card>

          {filteredEntries.length === 0 ? (
            <Card>
              <CardContent className="p-10 text-center flex flex-col items-center gap-3">
                <Calendar className="h-10 w-10 text-[var(--color-primary)] opacity-60" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[var(--text-main)]">
                  No check-ins match this filter
                </h2>
                <p className="text-sm text-[var(--text-muted)] max-w-md">
                  Whenever you feel ready, log a quick mood check-in from the Dashboard — or switch your time range or tag filter above.
                </p>
                <Button onClick={() => onNavigate('dashboard')}>
                  <span>Go to mood check-in</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Personal Context & What Helped Insights (only shown when data exists) */}
              {(topTags.length > 0 || topHelped.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {topTags.length > 0 && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base inline-flex items-center gap-2">
                          <Tag className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                          Context tags you noted
                        </CardTitle>
                        <CardDescription>
                          Topics appearing alongside your check-ins during the {rangeLabel}.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-wrap gap-2">
                        {topTags.map(([tag, count]) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setTagFilter((prev) => (prev === tag ? 'all' : tag))}
                            className={[
                              'rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors',
                              tagFilter === tag
                                ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-[var(--color-on-primary)]'
                                : 'bg-[var(--bg-surface-low)] border-[var(--border-light)] text-[var(--text-main)]'
                            ].join(' ')}
                          >
                            {tag} ({count})
                          </button>
                        ))}
                      </CardContent>
                    </Card>
                  )}

                  {topHelped.length > 0 && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base inline-flex items-center gap-2">
                          <HeartHandshake className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                          Things you noted helped
                        </CardTitle>
                        <CardDescription>
                          Your own &ldquo;What helped?&rdquo; reflections from the {rangeLabel}.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-wrap gap-2">
                        {topHelped.map(([label, count]) => (
                          <span
                            key={label}
                            className="rounded-full border border-[var(--color-primary-container)] bg-[var(--color-primary-wash)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]"
                          >
                            {label} ({count})
                          </span>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recharts Timeline Area Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Check-in rhythm over time</CardTitle>
                    <CardDescription>
                      Illustrative grouping from intense/tense states to bright/calm states. Not a clinical score.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <figure
                      aria-label={`Line chart showing ${filteredEntries.length} mood check-ins over the ${rangeLabel}`}
                    >
                      <figcaption className="sr-only">{accessibleSummary}</figcaption>
                      <div className="h-[260px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height={260} minWidth={1}>
                          <AreaChart data={trendData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                            <defs>
                              <linearGradient id="moodAreaFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#316342" stopOpacity={0.28} />
                                <stop offset="95%" stopColor="#316342" stopOpacity={0.03} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0ddd3" />
                            <XAxis
                              dataKey="label"
                              tick={{ fill: '#4b5850', fontSize: 12 }}
                              stroke="#c7c4ba"
                            />
                            <YAxis
                              domain={[0.5, 5.5]}
                              ticks={[1, 2, 3, 4, 5]}
                              tickFormatter={(v) => LEVEL_LABELS[v] || ''}
                              width={82}
                              tick={{ fill: '#4b5850', fontSize: 11 }}
                              stroke="#c7c4ba"
                            />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload;
                                return (
                                  <div className="rounded-xl border border-[var(--border-light)] bg-white p-3 shadow-md text-xs text-[var(--text-main)]">
                                    <div className="font-bold">{d.moodLabel}</div>
                                    <div className="text-[var(--text-muted)]">
                                      {d.label} at {d.time}
                                    </div>
                                    {d.note && (
                                      <div className="mt-1 text-[var(--text-muted)] max-w-[200px]">
                                        {d.note}
                                      </div>
                                    )}
                                  </div>
                                );
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="level"
                              name="Check-in group"
                              stroke="#316342"
                              strokeWidth={2.5}
                              fillOpacity={1}
                              fill="url(#moodAreaFill)"
                              activeDot={{ r: 6, fill: '#264e34' }}
                              isAnimationActive={false}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </figure>
                  </CardContent>
                </Card>

                {/* Recharts Distribution Bar Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Check-in counts by mood</CardTitle>
                    <CardDescription>
                      How often each mood label appeared during the {rangeLabel}.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <figure
                      aria-label={`Bar chart showing check-in counts by mood category for the ${rangeLabel}`}
                    >
                      <figcaption className="sr-only">
                        {distributionData
                          .filter((d) => d.count > 0)
                          .map((d) => `${d.name}: ${d.count} (${d.percent}%)`)
                          .join(', ')}
                      </figcaption>
                      <div className="h-[260px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height={260} minWidth={1}>
                          <BarChart
                            data={distributionData.filter((d) => d.count > 0)}
                            margin={{ top: 10, right: 16, left: 0, bottom: 8 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0ddd3" />
                            <XAxis
                              dataKey="name"
                              tick={{ fill: '#4b5850', fontSize: 12 }}
                              stroke="#c7c4ba"
                            />
                            <YAxis
                              allowDecimals={false}
                              tick={{ fill: '#4b5850', fontSize: 12 }}
                              stroke="#c7c4ba"
                              width={32}
                            />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload;
                                return (
                                  <div className="rounded-xl border border-[var(--border-light)] bg-white p-3 shadow-md text-xs text-[var(--text-main)]">
                                    <div className="font-bold">{d.name}</div>
                                    <div className="text-[var(--text-muted)]">
                                      {d.count} check-in{d.count === 1 ? '' : 's'} ({d.percent}%)
                                    </div>
                                  </div>
                                );
                              }}
                            />
                            <Bar dataKey="count" name="Check-ins" radius={[8, 8, 0, 0]} isAnimationActive={false}>
                              {distributionData
                                .filter((d) => d.count > 0)
                                .map((entry) => (
                                  <Cell key={entry.id} fill={entry.color} />
                                ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </figure>
                  </CardContent>
                </Card>
              </div>

              {/* Accessible Data Table Equivalent */}
              {showTable && (
                <Card>
                  <CardHeader>
                    <CardTitle>Accessible mood data table</CardTitle>
                    <CardDescription>
                      Exact values shown in the charts above for screen readers and keyboard inspection.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                      <caption className="sr-only">
                        Mood check-in counts and context details for the {rangeLabel}
                      </caption>
                      <thead>
                        <tr className="border-b border-[var(--border-light)] text-[var(--text-muted)]">
                          <th scope="col" className="py-2 pr-4 font-semibold">Date</th>
                          <th scope="col" className="py-2 pr-4 font-semibold">Mood</th>
                          <th scope="col" className="py-2 pr-4 font-semibold">Energy</th>
                          <th scope="col" className="py-2 pr-4 font-semibold">Sleep</th>
                          <th scope="col" className="py-2 pr-4 font-semibold">Tags</th>
                          <th scope="col" className="py-2 font-semibold">What helped</th>
                        </tr>
                      </thead>
                      <tbody>
                        {newestFirst.map((row) => {
                          const m = MOODS[row.mood] || MOODS.calm;
                          return (
                            <tr key={row.id} className="border-b border-[var(--border-light)] last:border-0">
                              <th scope="row" className="py-2 pr-4 font-medium text-[var(--text-main)] whitespace-nowrap">
                                {new Date(row.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                              </th>
                              <td className="py-2 pr-4 text-[var(--text-muted)]">{m.label}</td>
                              <td className="py-2 pr-4 text-[var(--text-muted)] capitalize">{row.energy || '—'}</td>
                              <td className="py-2 pr-4 text-[var(--text-muted)] capitalize">{row.sleep || '—'}</td>
                              <td className="py-2 pr-4 text-[var(--text-muted)]">{row.tags?.join(', ') || '—'}</td>
                              <td className="py-2 text-[var(--text-muted)]">{row.whatHelped?.join(', ') || row.whatHelpedNote || '—'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              )}

              {/* Chronological Log */}
              <section aria-labelledby="timeline-heading" className="flex flex-col gap-3">
                <h2 id="timeline-heading" className="text-lg font-bold text-[var(--text-main)]">
                  Recent entries ({newestFirst.length})
                </h2>
                <div className="flex flex-col gap-2.5">
                  {newestFirst.map((item) => {
                    const m = MOODS[item.mood] || MOODS.calm;
                    const dt = new Date(item.timestamp);
                    const formattedDate = dt.toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    });
                    const formattedTime = dt.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    });
                    return (
                      <Card key={item.id}>
                        <CardContent className="p-4 flex flex-col gap-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span
                                aria-hidden="true"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                                style={{ background: m.colors.pillBg, color: m.colors.pillColor }}
                              >
                                <MoodIcon moodId={m.id} className="h-5 w-5" />
                              </span>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-[var(--text-main)]">
                                    {m.label}
                                  </span>
                                  <span className="text-xs text-[var(--text-subtle)]">
                                    {formattedDate} at {formattedTime}
                                  </span>
                                </div>
                                <p className="text-sm text-[var(--text-muted)] mt-0.5">
                                  {item.note || m.message}
                                </p>
                              </div>
                            </div>
                            <span
                              className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                              style={{ background: m.colors.pillBg, color: m.colors.pillColor }}
                            >
                              Logged
                            </span>
                          </div>

                          {(item.energy || item.sleep || (item.tags && item.tags.length > 0) || (item.whatHelped && item.whatHelped.length > 0) || item.whatHelpedNote) && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-light)] text-xs">
                              {item.energy && (
                                <Badge variant="outline" className="capitalize">
                                  Energy: {item.energy}
                                </Badge>
                              )}
                              {item.sleep && (
                                <Badge variant="outline" className="capitalize">
                                  Sleep: {item.sleep}
                                </Badge>
                              )}
                              {(item.tags || []).map((tag) => (
                                <Badge key={tag} variant="secondary">
                                  {tag}
                                </Badge>
                              ))}
                              {(item.whatHelped || []).map((h) => (
                                <Badge key={h}>Helped: {h}</Badge>
                              ))}
                              {item.whatHelpedNote && (
                                <span className="text-[var(--text-muted)] italic ml-1">
                                  &ldquo;{item.whatHelpedNote}&rdquo;
                                </span>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </TabPanel>
      </Tabs>

      <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--border-light)] bg-[var(--bg-surface-low)] px-4 py-3 text-xs text-[var(--text-muted)] leading-relaxed">
        <Info className="h-4 w-4 shrink-0 text-[var(--color-primary)] mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-[var(--text-main)]">Note on patterns:</strong> Mood groupings and tag counts are simple summaries of what you logged for personal reflection. MindCare never calculates clinical severity scores or suggests diagnoses.
        </p>
      </div>
    </div>
  );
}
