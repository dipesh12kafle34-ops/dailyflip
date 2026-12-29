import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  Search,
  CalendarClock,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import ActivityCard from '../components/ActivityCard.jsx';
import ActivityFormModal from '../components/ActivityFormModal.jsx';
import Modal from '../components/Modal.jsx';
import { CATEGORIES } from '../utils/constants.js';
import { formatMinutes, formatReadableDate, shiftISO, todayISO } from '../utils/dates.js';

export default function RoutinePage() {
  const { showToast } = useToast();
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [activities, setActivities] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [templateOpen, setTemplateOpen] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [applyingId, setApplyingId] = useState(null);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/activities?date=${selectedDate}`);
      setActivities(res.activities || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, showToast]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const openTemplates = async () => {
    setTemplateOpen(true);
    if (templates.length === 0) {
      try {
        const res = await api.get('/templates');
        setTemplates(res.templates || []);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  };

  const applyTemplate = async (templateId) => {
    setApplyingId(templateId);
    try {
      const res = await api.post(`/templates/${templateId}/apply`, {});
      showToast(res.message, 'success');
      setTemplateOpen(false);
      await loadActivities();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setApplyingId(null);
    }
  };

  const handleSave = async (form) => {
    try {
      if (editing) {
        await api.put(`/activities/${editing._id}?date=${selectedDate}`, form);
        showToast('Activity updated.', 'success');
      } else {
        await api.post('/activities', form);
        showToast('Activity added to routine.', 'success');
      }
      setEditing(null);
      await loadActivities();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggle = async (activity) => {
    try {
      const res = await api.patch(`/activities/${activity._id}/toggle`, { date: selectedDate });
      setActivities((prev) => prev.map((a) => (a._id === activity._id ? res.activity : a)));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (activity) => {
    if (!window.confirm(`Delete "${activity.title}" from your routine?`)) return;
    try {
      await api.delete(`/activities/${activity._id}`);
      setActivities((prev) => prev.filter((a) => a._id !== activity._id));
      showToast('Activity removed.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const filtered = activities.filter((a) => {
    const matchCat = categoryFilter === 'All' || a.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      (a.subject || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  const completedCount = activities.filter((a) => a.completed).length;
  const totalMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily Routine</h1>
          <p className="page-subtitle">
            {completedCount}/{activities.length} done · {formatMinutes(totalMinutes)} planned
          </p>
        </div>

        <div className="header-actions">
          <div className="date-nav">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSelectedDate(shiftISO(selectedDate, -1))}
              aria-label="Previous day"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="date-nav-label"
              style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setSelectedDate(todayISO())}
              title="Jump to Today"
            >
              {formatReadableDate(selectedDate)}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSelectedDate(shiftISO(selectedDate, 1))}
              aria-label="Next day"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button type="button" className="btn btn-secondary" onClick={openTemplates}>
            <Sparkles size={15} /> Templates
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus size={16} /> New Activity
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18, padding: 14 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-soft)',
              }}
            />
            <input
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search activities or subjects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <input
            type="date"
            className="input"
            style={{ width: 'auto' }}
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
          />
        </div>

        <div className="pill-row">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill ${categoryFilter === cat ? 'active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loader-wrap">Loading schedule...</div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <CalendarClock size={36} strokeWidth={1.5} />
          <h3>No matching activities for {formatReadableDate(selectedDate)}</h3>
          <p>Create a custom block or apply a student template to populate your week in one click.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary" onClick={openTemplates}>
              Browse Templates
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              Add Activity
            </button>
          </div>
        </div>
      ) : (
        <div className="activity-list">
          {filtered.map((a) => (
            <ActivityCard
              key={a._id}
              activity={a}
              onToggle={handleToggle}
              onEdit={(item) => {
                setEditing(item);
                setFormOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ActivityFormModal
        open={formOpen}
        initial={editing}
        activeDate={selectedDate}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
      />

      <Modal
        open={templateOpen}
        title="Student Routine Templates"
        onClose={() => setTemplateOpen(false)}
      >
        <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--text-muted)' }}>
          Pick a ready-made schedule to add directly to your routine. You can customize or remove any block afterward.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: 16,
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <strong style={{ fontSize: 15 }}>{tpl.name}</strong>
                <span className="badge" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                  {tpl.badge}
                </span>
              </div>
              <p style={{ margin: '6px 0 12px', fontSize: 13, color: 'var(--text-muted)' }}>
                {tpl.description} ({tpl.activities.length} blocks)
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={applyingId === tpl.id}
                onClick={() => applyTemplate(tpl.id)}
              >
                {applyingId === tpl.id ? 'Adding...' : 'Apply Template'}
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
