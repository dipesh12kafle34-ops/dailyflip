export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseISO(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shiftISO(dateStr, delta) {
  const d = parseISO(dateStr);
  d.setDate(d.getDate() + delta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getLast7Dates(refDate = todayISO()) {
  const arr = [];
  for (let i = 6; i >= 0; i -= 1) {
    arr.push(shiftISO(refDate, -i));
  }
  return arr;
}

export function formatReadableDate(dateStr) {
  const today = todayISO();
  if (dateStr === today) return 'Today';
  if (dateStr === shiftISO(today, -1)) return 'Yesterday';
  if (dateStr === shiftISO(today, 1)) return 'Tomorrow';
  return parseISO(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatLongDate(dateStr) {
  return parseISO(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatTime12h(time24) {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  let h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${suffix}`;
}

export function formatMinutes(mins) {
  if (!mins || mins <= 0) return '0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function daysUntil(dateStr) {
  const today = parseISO(todayISO());
  const target = parseISO(dateStr);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function greetingForNow() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
