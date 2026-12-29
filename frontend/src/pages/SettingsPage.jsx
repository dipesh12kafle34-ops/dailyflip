import { useState } from 'react';
import { Save, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    major: user?.major || '',
    yearLevel: user?.yearLevel || 'Undergraduate',
    dailyStudyGoalMinutes: user?.dailyStudyGoalMinutes || 240,
    wakeTime: user?.wakeTime || '06:30',
    sleepTime: user?.sleepTime || '23:00',
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        ...form,
        dailyStudyGoalMinutes: Number(form.dailyStudyGoalMinutes),
      });
      showToast('Profile settings updated!', 'success');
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
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Personalize your student goals, sleep schedule, and theme</p>
        </div>
      </div>

      <div className="grid-main-side">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 16 }}>Student Profile</h2>
          <form className="form-stack" onSubmit={handleSave}>
            <div className="field">
              <label htmlFor="set-name">Full Name</label>
              <input
                id="set-name"
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="set-major">Major / Focus Area</label>
                <input
                  id="set-major"
                  className="input"
                  value={form.major}
                  onChange={(e) => setForm({ ...form, major: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="set-year">Academic Level</label>
                <select
                  id="set-year"
                  className="select"
                  value={form.yearLevel}
                  onChange={(e) => setForm({ ...form, yearLevel: e.target.value })}
                >
                  <option value="High School">High School</option>
                  <option value="Freshman">Freshman</option>
                  <option value="Sophomore">Sophomore</option>
                  <option value="Junior">Junior</option>
                  <option value="Senior">Senior</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Self-Study">Self-Study</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="set-goal">
                Daily Study Goal ({Math.floor(form.dailyStudyGoalMinutes / 60)}h {form.dailyStudyGoalMinutes % 60}m)
              </label>
              <input
                id="set-goal"
                type="range"
                min={30}
                max={600}
                step={15}
                value={form.dailyStudyGoalMinutes}
                onChange={(e) => setForm({ ...form, dailyStudyGoalMinutes: Number(e.target.value) })}
                style={{ accentColor: 'var(--primary)' }}
              />
            </div>

            <div className="form-row">
              <div className="field">
                <label htmlFor="set-wake">Target Wake Time</label>
                <input
                  id="set-wake"
                  type="time"
                  className="input mono"
                  value={form.wakeTime}
                  onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="set-sleep">Target Sleep Time</label>
                <input
                  id="set-sleep"
                  type="time"
                  className="input mono"
                  value={form.sleepTime}
                  onChange={(e) => setForm({ ...form, sleepTime: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </section>

        <section className="card" style={{ alignSelf: 'start' }}>
          <h2 className="card-title" style={{ marginBottom: 14 }}>Appearance</h2>
          <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--text-muted)' }}>
            Switch between warm paper daylight mode and low-glare dark mode for late-night study sessions.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1 }}
              onClick={() => setTheme('light')}
            >
              <Sun size={16} /> Light
            </button>
            <button
              type="button"
              className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1 }}
              onClick={() => setTheme('dark')}
            >
              <Moon size={16} /> Dark
            </button>
          </div>
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)', fontSize: 13, color: 'var(--text-muted)' }}>
            Signed in as <strong style={{ color: 'var(--text)' }}>{user?.email}</strong>
          </div>
        </section>
      </div>
    </div>
  );
}
