import { useCallback, useEffect, useState } from 'react';
import { Plus, Check, Trash2, Pencil, CalendarDays } from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import Modal from '../components/Modal.jsx';
import { TASK_TYPES } from '../utils/constants.js';
import { daysUntil, formatMinutes, shiftISO, todayISO } from '../utils/dates.js';

const EMPTY_TASK = {
  title: '',
  subject: '',
  type: 'assignment',
  dueDate: shiftISO(todayISO(), 3),
  estimatedMinutes: 60,
  priority: 'medium',
  status: 'todo',
  notes: '',
};

export default function TasksPage() {
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_TASK);

  const loadTasks = useCallback(async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.tasks || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_TASK);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({
      title: task.title,
      subject: task.subject,
      type: task.type,
      dueDate: task.dueDate,
      estimatedMinutes: task.estimatedMinutes,
      priority: task.priority,
      status: task.status,
      notes: task.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/tasks/${editing._id}`, form);
        showToast('Task updated.', 'success');
      } else {
        await api.post('/tasks', form);
        showToast('Task added!', 'success');
      }
      setModalOpen(false);
      await loadTasks();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleDone = async (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      const res = await api.put(`/tasks/${task._id}`, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.task : t)));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((prev) => prev.filter((t) => t._id !== task._id));
      showToast('Task deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const visible = tasks.filter((t) => {
    const matchStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchType = filterType === 'all' || t.type === filterType;
    return matchStatus && matchType;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Assignments & Exams</h1>
          <p className="page-subtitle">Stay ahead of deadlines with countdowns and priority labels</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> Add Deadline
        </button>
      </div>

      <div className="card" style={{ padding: 14, marginBottom: 18, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div className="pill-row">
          {[
            { id: 'all', label: 'All' },
            { id: 'todo', label: 'To Do' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'done', label: 'Done' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              className={`pill ${filterStatus === s.id ? 'active' : ''}`}
              onClick={() => setFilterStatus(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <select
          className="select"
          style={{ width: 'auto' }}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All types</option>
          {TASK_TYPES.map((tt) => (
            <option key={tt.value} value={tt.value}>{tt.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loader-wrap">Loading deadlines...</div>
      ) : visible.length === 0 ? (
        <div className="card empty-state">
          <CalendarDays size={36} strokeWidth={1.5} />
          <h3>Nothing here right now</h3>
          <p>Add upcoming assignments, exams, projects, or reading goals.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={openNew}>
            Add First Task
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visible.map((task) => {
            const diff = daysUntil(task.dueDate);
            const isDone = task.status === 'done';
            const countdown = isDone
              ? 'Completed'
              : diff < 0
                ? `${Math.abs(diff)}d overdue`
                : diff === 0
                  ? 'Due today'
                  : diff === 1
                    ? 'Tomorrow'
                    : `${diff} days left`;

            return (
              <div key={task._id} className={`task-item ${isDone ? 'done' : ''}`}>
                <button
                  type="button"
                  className={`check-flip ${isDone ? 'checked' : ''}`}
                  onClick={() => toggleDone(task)}
                  aria-label="Toggle task complete"
                >
                  {isDone && <Check size={14} strokeWidth={3} />}
                </button>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong className="task-title" style={{ fontSize: 15 }}>{task.title}</strong>
                    <span className="badge" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                      {task.type}
                    </span>
                    <span className={`badge badge-priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-soft)', marginTop: 4 }}>
                    {task.subject} · Est. {formatMinutes(task.estimatedMinutes)} · Due {task.dueDate}
                    {task.notes ? ` · ${task.notes}` : ''}
                  </div>
                </div>

                <span
                  className={`badge ${
                    isDone
                      ? ''
                      : diff <= 1
                        ? 'badge-priority-high'
                        : diff <= 4
                          ? 'badge-priority-medium'
                          : 'badge-priority-low'
                  }`}
                  style={isDone ? { background: 'var(--success-soft)', color: 'var(--success)' } : undefined}
                >
                  {countdown}
                </span>

                <div className="activity-actions">
                  <button type="button" className="icon-btn" onClick={() => openEdit(task)} aria-label="Edit task">
                    <Pencil size={15} />
                  </button>
                  <button type="button" className="icon-btn" onClick={() => handleDelete(task)} aria-label="Delete task">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Deadline' : 'Add Assignment or Exam'}
        onClose={() => setModalOpen(false)}
      >
        <form className="form-stack" onSubmit={handleSave}>
          <div className="field">
            <label htmlFor="task-title">Title</label>
            <input
              id="task-title"
              className="input"
              placeholder="e.g., Microeconomics Midterm Exam"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="task-subject">Subject</label>
              <input
                id="task-subject"
                className="input"
                placeholder="e.g., Economics"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="task-type">Type</label>
              <select
                id="task-type"
                className="select"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                {TASK_TYPES.map((tt) => (
                  <option key={tt.value} value={tt.value}>{tt.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="task-due">Due Date</label>
              <input
                id="task-due"
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="task-est">Estimated Minutes</label>
              <input
                id="task-est"
                type="number"
                min={5}
                max={3000}
                className="input"
                value={form.estimatedMinutes}
                onChange={(e) => setForm({ ...form, estimatedMinutes: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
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
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="task-notes">Notes (optional)</label>
            <textarea
              id="task-notes"
              className="textarea"
              placeholder="Chapters, syllabus links, submission details..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing ? 'Save Changes' : 'Add Deadline'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
