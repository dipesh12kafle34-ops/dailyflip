import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { MOOD_OPTIONS } from '../utils/constants.js';
import { todayISO } from '../utils/dates.js';

export default function JournalPage() {
  const { showToast } = useToast();
  const [date, setDate] = useState(todayISO());
  const [entries, setEntries] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    mood: 4,
    energy: 3,
    wins: '',
    challenges: '',
    tomorrowFocus: '',
  });

  const loadHistory = useCallback(async () => {
    try {
      const res = await api.get('/journals');
      setEntries(res.entries || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const loadEntry = useCallback(
    async (targetDate) => {
      try {
        const res = await api.get(`/journals?date=${targetDate}`);
        if (res.entry) {
          setForm({
            mood: res.entry.mood || 3,
            energy: res.entry.energy || 3,
            wins: res.entry.wins || '',
            challenges: res.entry.challenges || '',
            tomorrowFocus: res.entry.tomorrowFocus || '',
          });
        } else {
          setForm({ mood: 4, energy: 3, wins: '', challenges: '', tomorrowFocus: '' });
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    loadEntry(date);
  }, [date, loadEntry]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/journals/${date}`, form);
      showToast('Reflection saved!', 'success');
      await loadHistory();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily Reflection</h1>
          <p className="page-subtitle">A 2-minute check-in to spot what worked and plan tomorrow</p>
        </div>
        <input
          type="date"
          className="input"
          style={{ width: 'auto' }}
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
        />
      </div>

      <div className="grid-main-side">
        <section className="card">
          <form className="form-stack" onSubmit={handleSave}>
            <div className="field">
              <label>How did today feel?</label>
              <div className="mood-row">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    className={`mood-btn ${form.mood === m.value ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, mood: m.value })}
                  >
                    <span style={{ fontSize: 22 }}>{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="j-energy">Energy Level ({form.energy}/5)</label>
              <input
                id="j-energy"
                type="range"
                min={1}
                max={5}
                value={form.energy}
                onChange={(e) => setForm({ ...form, energy: Number(e.target.value) })}
                style={{ accentColor: 'var(--primary)' }}
              />
            </div>

            <div className="field">
              <label htmlFor="j-wins">What went well today?</label>
              <textarea
                id="j-wins"
                className="textarea"
                placeholder="Finished my lab early, stayed focused for 2 Pomodoros..."
                value={form.wins}
                onChange={(e) => setForm({ ...form, wins: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="j-challenges">What got in the way?</label>
              <textarea
                id="j-challenges"
                className="textarea"
                placeholder="Phone distractions, low sleep, tough topic..."
                value={form.challenges}
                onChange={(e) => setForm({ ...form, challenges: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="j-tomorrow">Top priority for tomorrow</label>
              <input
                id="j-tomorrow"
                className="input"
                placeholder="One non-negotiable goal for tomorrow"
                value={form.tomorrowFocus}
                onChange={(e) => setForm({ ...form, tomorrowFocus: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Reflection'}
              </button>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Past Reflections</h2>
          </div>

          {entries.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
              Your saved reflections will appear here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {entries.map((item) => {
                const mood = MOOD_OPTIONS.find((m) => m.value === item.mood) || MOOD_OPTIONS[2];
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => setDate(item.date)}
                    style={{
                      textAlign: 'left',
                      background: item.date === date ? 'var(--primary-soft)' : 'var(--bg-subtle)',
                      border: `1px solid ${item.date === date ? 'var(--primary)' : 'transparent'}`,
                      borderRadius: 12,
                      padding: '11px 13px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong className="mono" style={{ fontSize: 12.5 }}>{item.date}</strong>
                      <span style={{ fontSize: 16 }}>{mood.emoji}</span>
                    </div>
                    {item.wins && (
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                        {item.wins}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
