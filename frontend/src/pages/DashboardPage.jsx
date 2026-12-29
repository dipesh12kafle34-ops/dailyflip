import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ArrowRight,
  Timer,
  Check,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import ActivityCard from '../components/ActivityCard.jsx';
import ActivityFormModal from '../components/ActivityFormModal.jsx';
import {
  daysUntil,
  formatLongDate,
  formatMinutes,
  greetingForNow,
  todayISO,
} from '../utils/dates.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const today = todayISO();

  const [activities, setActivities] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [actRes, taskRes, habitRes, anaRes] = await Promise.all([
        api.get(`/activities?date=${today}`),
        api.get('/tasks'),
        api.get(`/habits?date=${today}`),
        api.get(`/analytics?date=${today}`),
      ]);
      setActivities(actRes.activities || []);
      setTasks((taskRes.tasks || []).filter((t) => t.status !== 'done').slice(0, 5));
      setHabits(habitRes.habits || []);
      setAnalytics(anaRes);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [today, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleActivity = async (activity) => {
    try {
      const res = await api.patch(`/activities/${activity._id}/toggle`, { date: today });
      setActivities((prev) =>
        prev.map((a) => (a._id === activity._id ? res.activity : a))
      );
      const anaRes = await api.get(`/analytics?date=${today}`);
      setAnalytics(anaRes);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateActivity = async (form) => {
    try {
      await api.post('/activities', { ...form, date: form.recurrence === 'once' ? form.date : today });
      showToast('Added to your routine!', 'success');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleHabit = async (habit) => {
    try {
      const res = await api.patch(`/habits/${habit._id}/toggle`, { date: today });
      setHabits((prev) => prev.map((h) => (h._id === habit._id ? res.habit : h)));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const doneCount = activities.filter((a) => a.completed).length;
  const totalCount = activities.length;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const todayStudy = analytics?.today?.studyMinutes || 0;
  const goalMins = user?.dailyStudyGoalMinutes || 240;
  const firstName = (user?.name || 'Student').split(' ')[0];

  if (loading) {
    return <div className="loader-wrap">Loading today’s routine...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{greetingForNow()}, {firstName}</h1>
          <p className="page-subtitle">{formatLongDate(today)}</p>
        </div>
        <div className="header-actions">
          <Link to="/focus" className="btn btn-secondary">
            <Timer size={16} /> Start Focus
          </Link>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Add Activity
          </button>
        </div>
      </div>

      <section className="hero-card">
        <div>
          <h2>
            {percent === 100 && totalCount > 0
              ? 'All flipped! Perfect day complete.'
              : `${doneCount} of ${totalCount} routine blocks completed`}
          </h2>
          <p>
            {totalCount === 0
              ? 'Build your first daily routine or apply a ready-made student template in Daily Routine.'
              : `You have logged ${formatMinutes(todayStudy)} of study today toward your ${formatMinutes(goalMins)} goal.`}
          </p>
          <div className="hero-meta">
            <span className="hero-chip">
              <Flame size={14} /> {analytics?.summary?.routineStreak || 0}-day streak
            </span>
            <span className="hero-chip">
              <Clock size={14} /> Goal: {formatMinutes(goalMins)}/day
            </span>
            {analytics?.taskSummary?.overdue > 0 && (
              <span className="hero-chip" style={{ background: 'rgba(225, 29, 72, 0.35)' }}>
                <AlertTriangle size={14} /> {analytics.taskSummary.overdue} overdue
              </span>
            )}
          </div>
        </div>

        <ProgressRing size={108} strokeWidth={10} percent={percent}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>{percent}%</div>
            <div style={{ fontSize: 10.5, opacity: 0.85, marginTop: 2 }}>TODAY</div>
          </div>
        </ProgressRing>
      </section>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <Clock size={20} />
          </div>
          <div>
            <div className="stat-label">Study Today</div>
            <div className="stat-value">{formatMinutes(todayStudy)}</div>
            <div className="stat-hint">of {formatMinutes(goalMins)} goal</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="stat-label">7-Day Rate</div>
            <div className="stat-value">{analytics?.summary?.weeklyCompletionRate || 0}%</div>
            <div className="stat-hint">
              {analytics?.summary?.totalCompleted || 0}/{analytics?.summary?.totalScheduled || 0} blocks
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <Flame size={20} />
          </div>
          <div>
            <div className="stat-label">Active Streak</div>
            <div className="stat-value">{analytics?.summary?.routineStreak || 0} days</div>
            <div className="stat-hint">Best: {analytics?.summary?.bestRoutineStreak || 0} days</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="stat-label">Open Tasks</div>
            <div className="stat-value">{analytics?.taskSummary?.pending || 0}</div>
            <div className="stat-hint">{analytics?.taskSummary?.done || 0} completed total</div>
          </div>
        </div>
      </div>

      <div className="grid-main-side">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Today’s Flip Schedule</h2>
            <Link to="/routine" className="btn btn-ghost btn-sm">
              Manage <ArrowRight size={14} />
            </Link>
          </div>

          {activities.length === 0 ? (
            <div className="empty-state">
              <h3>No activities scheduled yet</h3>
              <p>Add your classes and study blocks, or load a student template to get started fast.</p>
              <Link to="/routine" className="btn btn-primary btn-sm">
                Open Routine Builder
              </Link>
            </div>
          ) : (
            <div className="activity-list">
              {activities.map((a) => (
                <ActivityCard
                  key={a._id}
                  activity={a}
                  onToggle={handleToggleActivity}
                  compact
                />
              ))}
            </div>
          )}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Daily Habits</h2>
              <Link to="/habits" className="btn btn-ghost btn-sm">
                View Grid <ArrowRight size={14} />
              </Link>
            </div>

            {habits.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
                No habits yet. Create simple daily study habits to track streaks.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {habits.map((h) => {
                  const done = (h.completedDates || []).includes(today);
                  return (
                    <div
                      key={h._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '9px 11px',
                        borderRadius: 11,
                        background: 'var(--bg-subtle)',
                      }}
                    >
                      <button
                        type="button"
                        className="habit-dot"
                        style={done ? { background: h.color, borderColor: h.color } : undefined}
                        onClick={() => handleToggleHabit(h)}
                        aria-label={`Toggle ${h.name}`}
                      >
                        {done && <Check size={14} strokeWidth={3} />}
                      </button>
                      <span
                        style={{
                          flex: 1,
                          fontSize: 13.5,
                          fontWeight: 600,
                          textDecoration: done ? 'line-through' : 'none',
                          color: done ? 'var(--text-muted)' : 'var(--text)',
                        }}
                      >
                        {h.name}
                      </span>
                      <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--warning)' }}>
                        <Flame size={11} /> {h.currentStreak}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Upcoming Deadlines</h2>
              <Link to="/tasks" className="btn btn-ghost btn-sm">
                All Tasks <ArrowRight size={14} />
              </Link>
            </div>

            {tasks.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
                You’re all caught up on assignments and exams.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {tasks.map((t) => {
                  const diff = daysUntil(t.dueDate);
                  const label =
                    diff < 0 ? `${Math.abs(diff)}d overdue` : diff === 0 ? 'Due today' : diff === 1 ? 'Tomorrow' : `In ${diff}d`;
                  return (
                    <div
                      key={t._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        paddingBottom: 10,
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {t.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                          {t.subject} · {t.type}
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          diff <= 1 ? 'badge-priority-high' : diff <= 4 ? 'badge-priority-medium' : 'badge-priority-low'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      <ActivityFormModal
        open={modalOpen}
        activeDate={today}
        onClose={() => setModalOpen(false)}
        onSave={handleCreateActivity}
      />
    </div>
  );
}
