import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Trash2 } from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import ProgressRing from '../components/ProgressRing.jsx';
import { formatMinutes, todayISO } from '../utils/dates.js';

const MODES = [
  { id: 'pomodoro', label: 'Pomodoro', minutes: 25, breakMinutes: 5 },
  { id: 'deep', label: 'Deep Focus', minutes: 50, breakMinutes: 10 },
  { id: 'custom', label: 'Sprint', minutes: 15, breakMinutes: 3 },
];

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.62);
  } catch {
    // ignore audio block errors
  }
}

export default function FocusPage() {
  const { showToast } = useToast();
  const [modeId, setModeId] = useState('pomodoro');
  const [phase, setPhase] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  const [subject, setSubject] = useState('General Study');
  const [note, setNote] = useState('');
  const [sessions, setSessions] = useState([]);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const completedRef = useRef(false);

  const currentMode = MODES.find((m) => m.id === modeId) || MODES[0];
  const totalSeconds = (phase === 'focus' ? currentMode.minutes : currentMode.breakMinutes) * 60;
  const elapsedPercent = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);

  const loadSessions = useCallback(async () => {
    try {
      const res = await api.get('/focus?limit=15');
      setSessions(res.sessions || []);
      setTodayMinutes(res.todayMinutes || 0);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const logSession = useCallback(
    async (minutes) => {
      try {
        await api.post('/focus', {
          subject: subject.trim() || 'General Study',
          mode: modeId,
          durationMinutes: minutes,
          date: todayISO(),
          note: note.trim(),
        });
        showToast(`Logged ${minutes}m focus session!`, 'success');
        setNote('');
        await loadSessions();
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [subject, modeId, note, showToast, loadSessions]
  );

  useEffect(() => {
    if (!running) return undefined;
    completedRef.current = false;

    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            playChime();
            if (phase === 'focus') {
              logSession(currentMode.minutes);
              setPhase('break');
              return currentMode.breakMinutes * 60;
            }
            showToast('Break complete! Ready for the next round.', 'info');
            setPhase('focus');
            return currentMode.minutes * 60;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [running, phase, currentMode, logSession, showToast]);

  const switchMode = (nextId) => {
    const m = MODES.find((x) => x.id === nextId);
    setRunning(false);
    setModeId(nextId);
    setPhase('focus');
    setSecondsLeft(m.minutes * 60);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft((phase === 'focus' ? currentMode.minutes : currentMode.breakMinutes) * 60);
  };

  const handleLogNow = () => {
    const elapsedSeconds = totalSeconds - secondsLeft;
    const minutesToLog =
      phase === 'focus' && elapsedSeconds >= 60
        ? Math.round(elapsedSeconds / 60)
        : currentMode.minutes;
    logSession(minutesToLog);
  };

  const handleDeleteSession = async (id) => {
    try {
      await api.delete(`/focus/${id}`);
      await loadSessions();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Focus Timer</h1>
          <p className="page-subtitle">
            {formatMinutes(todayMinutes)} focused today · Automatically saved to your analytics
          </p>
        </div>
      </div>

      <div className="grid-main-side">
        <section className="card timer-shell">
          <div className="pill-row" style={{ justifyContent: 'center' }}>
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`pill ${modeId === m.id ? 'active' : ''}`}
                onClick={() => switchMode(m.id)}
              >
                {m.label} ({m.minutes}/{m.breakMinutes})
              </button>
            ))}
          </div>

          <div className="timer-ring-wrap">
            <ProgressRing
              size={240}
              strokeWidth={12}
              percent={elapsedPercent}
              trackColor="var(--bg-subtle)"
              fillColor={phase === 'focus' ? 'var(--primary)' : 'var(--success)'}
            >
              <div className="timer-digits">
                <strong className="mono">
                  {minsDisplay}:{secsDisplay}
                </strong>
                <span>{phase === 'focus' ? 'Focus Time' : 'Short Break'}</span>
              </div>
            </ProgressRing>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setRunning((r) => !r)}
              style={{ minWidth: 132 }}
            >
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? 'Pause' : 'Start Focus'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={resetTimer}>
              <RotateCcw size={16} /> Reset
            </button>
            <button type="button" className="btn btn-ghost" onClick={handleLogNow}>
              <CheckCircle2 size={16} /> Log Session
            </button>
          </div>

          <div className="form-row" style={{ width: '100%', maxWidth: 420, marginTop: 26, textAlign: 'left' }}>
            <div className="field">
              <label htmlFor="focus-subject">Subject</label>
              <input
                id="focus-subject"
                className="input"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Organic Chemistry"
              />
            </div>
            <div className="field">
              <label htmlFor="focus-note">Session Goal</label>
              <input
                id="focus-note"
                className="input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note..."
              />
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Sessions</h2>
            <span className="badge" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
              {sessions.length} logged
            </span>
          </div>

          {sessions.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
              Complete or log a session to build your study history.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sessions.map((s) => (
                <div
                  key={s._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{s.subject}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-soft)' }}>
                      {s.date} · {s.mode} {s.note ? `· ${s.note}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge mono" style={{ background: 'var(--bg-elevated)', color: 'var(--primary)' }}>
                      {s.durationMinutes}m
                    </span>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleDeleteSession(s._id)}
                      aria-label="Delete focus session"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
