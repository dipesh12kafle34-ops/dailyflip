import { useCallback, useEffect, useState } from 'react';
import { Plus, Flame, Check, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import Modal from '../components/Modal.jsx';
import { HABIT_COLORS } from '../utils/constants.js';
import { getLast7Dates, parseISO, todayISO } from '../utils/dates.js';

export default function HabitsPage() {
  const { showToast } = useToast();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Study',
    color: HABIT_COLORS[0],
    targetPerWeek: 7,
  });

  const last7 = getLast7Dates(todayISO());

  const loadHabits = useCallback(async () => {
    try {
      const res = await api.get(`/habits?date=${todayISO()}`);
      setHabits(res.habits || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  const handleToggle = async (habit, dateStr) => {
    try {
      const res = await api.patch(`/habits/${habit._id}/toggle`, { date: dateStr });
      setHabits((prev) => prev.map((h) => (h._id === habit._id ? res.habit : h)));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/habits', form);
      showToast('Habit created!', 'success');
      setForm({ name: '', category: 'Study', color: HABIT_COLORS[0], targetPerWeek: 7 });
      setModalOpen(false);
      await loadHabits();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (habit) => {
    if (!window.confirm(`Delete habit "${habit.name}"?`)) return;
    try {
      await api.delete(`/habits/${habit._id}`);
      setHabits((prev) => prev.filter((h) => h._id !== habit._id));
      showToast('Habit deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Habits & Streaks</h1>
          <p className="page-subtitle">Small daily wins compound fast across a semester</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> New Habit
        </button>
      </div>

      {loading ? (
        <div className="loader-wrap">Loading habits...</div>
      ) : habits.length === 0 ? (
        <div className="card empty-state">
          <Flame size={36} strokeWidth={1.5} />
          <h3>No habits tracked yet</h3>
          <p>Start with 2–3 easy student habits like revising flashcards, drinking water, or reading.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
            Create First Habit
          </button>
        </div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="habit-table">
            <thead>
              <tr>
                <th style={{ minWidth: 200 }}>Habit</th>
                {last7.map((d) => {
                  const dt = parseISO(d);
                  const isToday = d === todayISO();
                  return (
                    <th key={d} style={{ color: isToday ? 'var(--primary)' : 'var(--text-soft)' }}>
                      <div>{dt.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                      <div className="mono" style={{ fontSize: 11 }}>{dt.getDate()}</div>
                    </th>
                  );
                })}
                <th>Streak</th>
                <th>Best</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => (
                <tr key={habit._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: habit.color,
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <strong style={{ display: 'block', fontSize: 14 }}>{habit.name}</strong>
                        <span style={{ fontSize: 11.5, color: 'var(--text-soft)' }}>
                          {habit.category} · {habit.targetPerWeek}x/week
                        </span>
                      </div>
                    </div>
                  </td>

                  {last7.map((d) => {
                    const checked = (habit.completedDates || []).includes(d);
                    return (
                      <td key={d}>
                        <button
                          type="button"
                          className="habit-dot"
                          style={checked ? { background: habit.color, borderColor: habit.color } : undefined}
                          onClick={() => handleToggle(habit, d)}
                          aria-label={`${habit.name} on ${d}`}
                        >
                          {checked && <Check size={14} strokeWidth={3} />}
                        </button>
                      </td>
                    );
                  })}

                  <td>
                    <span className="badge" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
                      <Flame size={12} /> {habit.currentStreak}
                    </span>
                  </td>
                  <td className="mono" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {habit.bestStreak}d
                  </td>
                  <td>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleDelete(habit)}
                      aria-label={`Delete ${habit.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title="Add Daily Habit" onClose={() => setModalOpen(false)}>
        <form className="form-stack" onSubmit={handleCreate}>
          <div className="field">
            <label htmlFor="hab-name">Habit Name</label>
            <input
              id="hab-name"
              className="input"
              placeholder="e.g., Revise flashcards for 15 minutes"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="hab-cat">Category</label>
              <select
                id="hab-cat"
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Study">Study</option>
                <option value="Health">Health</option>
                <option value="Mindset">Mindset</option>
                <option value="Routine">Routine</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="hab-target">Target days / week</label>
              <input
                id="hab-target"
                type="number"
                min={1}
                max={7}
                className="input"
                value={form.targetPerWeek}
                onChange={(e) => setForm({ ...form, targetPerWeek: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="field">
            <label>Color</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {HABIT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: c,
                    border: form.color === c ? '3px solid var(--text)' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">Create Habit</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
