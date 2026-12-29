import { useState } from 'react';
import { CalendarClock, Flame, Timer, CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthPage() {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    major: '',
    yearLevel: 'Undergraduate',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        showToast('Welcome back to DailyFlip!', 'success');
      } else {
        await register(form);
        showToast('Account created! Let’s build your routine.', 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="brand" style={{ padding: 0 }}>
          <div className="brand-mark" style={{ background: 'rgba(255,255,255,0.2)' }}>D</div>
          <div className="brand-text">
            <strong style={{ color: '#fff', fontSize: 19 }}>DailyFlip</strong>
            <span style={{ color: 'rgba(255,255,255,0.75)' }}>Student Routine & Study Tracker</span>
          </div>
        </div>

        <div>
          <h1>Flip your daily routine into steady academic wins.</h1>
          <p>
            One calm workspace designed for students to plan lectures, run Pomodoro focus blocks,
            track assignments, and build study streaks that actually stick.
          </p>

          <div className="auth-features">
            <div className="auth-feature">
              <CalendarClock size={19} />
              <span>Recurring daily routine blocks with one-click check-off</span>
            </div>
            <div className="auth-feature">
              <Timer size={19} />
              <span>Built-in Pomodoro timer linked to your subjects</span>
            </div>
            <div className="auth-feature">
              <CheckSquare size={19} />
              <span>Exam countdowns, assignments, and priority tracking</span>
            </div>
            <div className="auth-feature">
              <Flame size={19} />
              <span>Habit streak grids, weekly analytics & daily reflections</span>
            </div>
          </div>
        </div>

        <p style={{ fontSize: 12.5, opacity: 0.72, margin: 0 }}>
          Built with MongoDB, Express, React, and Node.js.
        </p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div style={{ marginBottom: 22 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
              {mode === 'login' ? 'Sign in to DailyFlip' : 'Create student account'}
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
              {mode === 'login'
                ? 'Pick up your routine right where you left off.'
                : 'Start tracking classes, study blocks, and streaks in minutes.'}
            </p>
          </div>

          <form className="form-stack" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  className="input"
                  placeholder="e.g., Priya Nair"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                type="email"
                className="input"
                placeholder="you@university.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                className="input"
                placeholder="At least 6 characters"
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            {mode === 'register' && (
              <div className="form-row">
                <div className="field">
                  <label htmlFor="auth-major">Major / Track</label>
                  <input
                    id="auth-major"
                    className="input"
                    placeholder="e.g., Biology"
                    value={form.major}
                    onChange={(e) => setForm({ ...form, major: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="auth-year">Level</label>
                  <select
                    id="auth-year"
                    className="select"
                    value={form.yearLevel}
                    onChange={(e) => setForm({ ...form, yearLevel: e.target.value })}
                  >
                    <option value="High School">High School</option>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Self-Study">Self-Study</option>
                  </select>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }} disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <p style={{ margin: '18px 0 0', textAlign: 'center', fontSize: 13.5, color: 'var(--text-muted)' }}>
            {mode === 'login' ? 'New here? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary)',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
