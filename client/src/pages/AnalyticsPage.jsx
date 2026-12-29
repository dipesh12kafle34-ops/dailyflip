import { useEffect, useState } from 'react';
import { Clock, CheckCircle2, Flame, Target } from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { CATEGORY_COLORS, MOOD_OPTIONS } from '../utils/constants.js';
import { formatMinutes, todayISO } from '../utils/dates.js';

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/analytics?date=${todayISO()}`)
      .then((res) => setData(res))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading) return <div className="loader-wrap">Crunching your 7-day progress...</div>;
  if (!data) return null;

  const { summary, dailyStats, categoryBreakdown, subjectBreakdown, moodTrend } = data;
  const maxStudy = Math.max(summary.goalMinutesPerDay || 180, ...dailyStats.map((d) => d.studyMinutes), 60);
  const maxCat = Math.max(1, ...categoryBreakdown.map((c) => c.minutes));
  const maxSubj = Math.max(1, ...subjectBreakdown.map((s) => s.minutes));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Weekly Analytics</h1>
          <p className="page-subtitle">Your last 7 days of study blocks, focus sessions, and consistency</p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <Clock size={20} />
          </div>
          <div>
            <div className="stat-label">Total Study Time</div>
            <div className="stat-value">{formatMinutes(summary.totalStudyMinutes)}</div>
            <div className="stat-hint">{formatMinutes(summary.totalFocusMinutes)} via timer</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="stat-label">Completion Rate</div>
            <div className="stat-value">{summary.weeklyCompletionRate}%</div>
            <div className="stat-hint">{summary.totalCompleted}/{summary.totalScheduled} blocks</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <Flame size={20} />
          </div>
          <div>
            <div className="stat-label">Routine Streak</div>
            <div className="stat-value">{summary.routineStreak} days</div>
            <div className="stat-hint">Best: {summary.bestRoutineStreak} days</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <Target size={20} />
          </div>
          <div>
            <div className="stat-label">Top Habit Streak</div>
            <div className="stat-value">{summary.bestHabitStreak} days</div>
            <div className="stat-hint">Goal: {formatMinutes(summary.goalMinutesPerDay)}/day</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 18 }}>
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Daily Study Minutes</h2>
            <span className="badge" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)' }}>
              Goal line: {formatMinutes(summary.goalMinutesPerDay)}
            </span>
          </div>

          <svg viewBox="0 0 420 210" width="100%" role="img" aria-label="Daily study minutes chart">
            {/* Goal dashed line */}
            {(() => {
              const goalY = 170 - (summary.goalMinutesPerDay / maxStudy) * 140;
              return (
                <line
                  x1="16"
                  x2="404"
                  y1={goalY}
                  y2={goalY}
                  stroke="var(--warning)"
                  strokeDasharray="5 5"
                  strokeWidth="1.5"
                />
              );
            })()}
            {dailyStats.map((d, i) => {
              const barH = Math.max(4, (d.studyMinutes / maxStudy) * 140);
              const x = 28 + i * 54;
              const y = 170 - barH;
              const hitGoal = d.studyMinutes >= summary.goalMinutesPerDay;
              return (
                <g key={d.date}>
                  <rect
                    x={x}
                    y={y}
                    width="34"
                    height={barH}
                    rx="7"
                    fill={hitGoal ? 'var(--success)' : 'var(--primary)'}
                    opacity={d.studyMinutes > 0 ? 0.92 : 0.2}
                  />
                  <text
                    x={x + 17}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--text-muted)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {d.studyMinutes > 0 ? `${Math.round(d.studyMinutes / 6) / 10}h` : '0'}
                  </text>
                  <text
                    x={x + 17}
                    y="194"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="600"
                    fill="var(--text-muted)"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Daily Completion Rate</h2>
            <span className="badge" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              % flipped
            </span>
          </div>

          <svg viewBox="0 0 420 210" width="100%" role="img" aria-label="Daily completion rate chart">
            {dailyStats.map((d, i) => {
              const barH = Math.max(4, (d.completionRate / 100) * 140);
              const x = 28 + i * 54;
              const y = 170 - barH;
              return (
                <g key={d.date}>
                  <rect
                    x={x}
                    y={30}
                    width="34"
                    height="140"
                    rx="7"
                    fill="var(--bg-subtle)"
                  />
                  <rect
                    x={x}
                    y={y}
                    width="34"
                    height={barH}
                    rx="7"
                    fill="var(--success)"
                    opacity={d.completionRate > 0 ? 0.9 : 0.25}
                  />
                  <text
                    x={x + 17}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--text-muted)"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {d.completionRate}%
                  </text>
                  <text
                    x={x + 17}
                    y="194"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="600"
                    fill="var(--text-muted)"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Time by Category</h2>
          </div>
          {categoryBreakdown.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
              Complete activities to see your time distribution here.
            </p>
          ) : (
            <div className="bar-row">
              {categoryBreakdown.map((c) => {
                const color = CATEGORY_COLORS[c.name] || 'var(--primary)';
                return (
                  <div key={c.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                      <strong>{c.name}</strong>
                      <span className="mono" style={{ color: 'var(--text-muted)' }}>
                        {formatMinutes(c.minutes)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${(c.minutes / maxCat) * 100}%`, background: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Top Subjects & Mood Check</h2>
          </div>
          {subjectBreakdown.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
              Tag study blocks or Pomodoro sessions with a subject to compare effort.
            </p>
          ) : (
            <div className="bar-row">
              {subjectBreakdown.map((s) => (
                <div key={s.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                    <strong>{s.name}</strong>
                    <span className="mono" style={{ color: 'var(--text-muted)' }}>
                      {formatMinutes(s.minutes)}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${(s.minutes / maxSubj) * 100}%`, background: 'var(--primary)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {moodTrend.length > 0 && (
            <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10 }}>
                Recent Mood Check-Ins
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {moodTrend.map((m) => {
                  const found = MOOD_OPTIONS.find((o) => o.value === m.mood) || MOOD_OPTIONS[2];
                  return (
                    <div
                      key={m.date}
                      style={{
                        padding: '7px 11px',
                        borderRadius: 10,
                        background: 'var(--bg-subtle)',
                        fontSize: 12,
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: 18 }}>{found.emoji}</div>
                      <div className="mono" style={{ color: 'var(--text-soft)', fontSize: 10.5 }}>
                        {m.date.slice(5)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
