import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import { CATEGORIES, DAY_NAMES, QUICK_PRESETS } from '../utils/constants.js';
import { todayISO } from '../utils/dates.js';

const EMPTY = {
  title: '',
  description: '',
  category: 'Study',
  subject: '',
  startTime: '09:00',
  endTime: '10:00',
  priority: 'medium',
  recurrence: 'daily',
  daysOfWeek: [1, 3, 5],
  date: todayISO(),
};

export default function ActivityFormModal({ open, initial, activeDate, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        title: initial.title || '',
        description: initial.description || '',
        category: initial.category || 'Study',
        subject: initial.subject || '',
        startTime: initial.startTime || '09:00',
        endTime: initial.endTime || '10:00',
        priority: initial.priority || 'medium',
        recurrence: initial.recurrence || 'daily',
        daysOfWeek: initial.daysOfWeek?.length ? initial.daysOfWeek : [1, 3, 5],
        date: initial.date || activeDate || todayISO(),
      });
    } else {
      setForm({ ...EMPTY, date: activeDate || todayISO() });
    }
  }, [open, initial, activeDate]);

  const toggleDay = (idx) => {
    setForm((prev) => {
      const exists = prev.daysOfWeek.includes(idx);
      const next = exists
        ? prev.daysOfWeek.filter((d) => d !== idx)
        : [...prev.daysOfWeek, idx].sort();
      return { ...prev, daysOfWeek: next };
    });
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      ...preset,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={initial ? 'Edit Routine Activity' : 'Add Routine Activity'}
      onClose={onClose}
    >
      {!initial && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-soft)', marginBottom: 6 }}>
            Quick Presets
          </div>
          <div className="pill-row">
            {QUICK_PRESETS.map((p) => (
              <button
                key={p.title}
                type="button"
                className="pill"
                onClick={() => applyPreset(p)}
              >
                + {p.title}
              </button>
            ))}
          </div>
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="act-title">Activity Title</label>
          <input
            id="act-title"
            className="input"
            placeholder="e.g., Physics Chapter 4 Deep Study"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="act-category">Category</label>
            <select
              id="act-category"
              className="select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="act-subject">Subject / Course (optional)</label>
            <input
              id="act-subject"
              className="input"
              placeholder="e.g., Calculus II"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="act-start">Start Time</label>
            <input
              id="act-start"
              type="time"
              className="input mono"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="act-end">End Time</label>
            <input
              id="act-end"
              type="time"
              className="input mono"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="act-priority">Priority</label>
            <select
              id="act-priority"
              className="select"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="act-recur">Repeat</label>
            <select
              id="act-recur"
              className="select"
              value={form.recurrence}
              onChange={(e) => setForm({ ...form, recurrence: e.target.value })}
            >
              <option value="daily">Every day</option>
              <option value="weekdays">Weekdays (Mon–Fri)</option>
              <option value="weekends">Weekends (Sat–Sun)</option>
              <option value="custom">Custom days</option>
              <option value="once">Just once</option>
            </select>
          </div>
        </div>

        {form.recurrence === 'custom' && (
          <div className="field">
            <label>Select Days</label>
            <div className="day-chips">
              {DAY_NAMES.map((day, idx) => (
                <button
                  key={day}
                  type="button"
                  className={`day-chip ${form.daysOfWeek.includes(idx) ? 'active' : ''}`}
                  onClick={() => toggleDay(idx)}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
        )}

        {form.recurrence === 'once' && (
          <div className="field">
            <label htmlFor="act-date">Date</label>
            <input
              id="act-date"
              type="date"
              className="input"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="act-desc">Notes (optional)</label>
          <textarea
            id="act-desc"
            className="textarea"
            placeholder="Chapters to cover, room number, links, or goal..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : initial ? 'Save Changes' : 'Add Activity'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
