import { useState } from 'react';
import { Check, Pencil, Trash2, Repeat, BookOpen } from 'lucide-react';
import { CATEGORY_COLORS } from '../utils/constants.js';
import { formatMinutes, formatTime12h } from '../utils/dates.js';

const RECURRENCE_LABEL = {
  daily: 'Daily',
  weekdays: 'Weekdays',
  weekends: 'Weekends',
  custom: 'Custom',
  once: 'One-time',
};

export default function ActivityCard({ activity, onToggle, onEdit, onDelete, compact = false }) {
  const [flipping, setFlipping] = useState(false);
  const color = CATEGORY_COLORS[activity.category] || '#4f46e5';

  const handleFlip = () => {
    setFlipping(true);
    setTimeout(() => setFlipping(false), 240);
    onToggle(activity);
  };

  return (
    <article
      className={`activity-card ${activity.completed ? 'completed' : ''} ${flipping ? 'flipping' : ''}`}
      style={{ '--cat-color': color }}
    >
      <button
        type="button"
        className={`check-flip ${activity.completed ? 'checked' : ''}`}
        onClick={handleFlip}
        aria-label={activity.completed ? 'Mark incomplete' : 'Mark complete'}
        title="Flip complete"
      >
        {activity.completed && <Check size={15} strokeWidth={3} />}
      </button>

      <div className="activity-time mono">
        <strong>{formatTime12h(activity.startTime)}</strong>
        <span>{formatMinutes(activity.durationMinutes)}</span>
      </div>

      <div className="activity-body">
        <div className="activity-title-row">
          <h3 className="activity-title">{activity.title}</h3>
          <span
            className="badge"
            style={{ background: `${color}1a`, color }}
          >
            {activity.category}
          </span>
          {!compact && activity.priority === 'high' && (
            <span className="badge badge-priority-high">High priority</span>
          )}
        </div>

        {!compact && activity.description && (
          <p className="activity-desc">{activity.description}</p>
        )}

        <div className="activity-meta">
          {activity.subject && (
            <span className="badge" style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)' }}>
              <BookOpen size={11} /> {activity.subject}
            </span>
          )}
          {!compact && (
            <span className="badge" style={{ background: 'var(--bg-subtle)', color: 'var(--text-soft)' }}>
              <Repeat size={11} /> {RECURRENCE_LABEL[activity.recurrence] || 'Daily'}
            </span>
          )}
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="activity-actions">
          {onEdit && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => onEdit(activity)}
              aria-label={`Edit ${activity.title}`}
            >
              <Pencil size={15} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => onDelete(activity)}
              aria-label={`Delete ${activity.title}`}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      )}
    </article>
  );
}
