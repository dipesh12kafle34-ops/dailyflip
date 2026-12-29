export function formatDateISO(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isValidDateISO(str) {
  return typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str);
}

export function shiftDateISO(dateStr, deltaDays) {
  const d = parseDateISO(dateStr);
  d.setDate(d.getDate() + deltaDays);
  return formatDateISO(d);
}

export function getLastNDates(endDateStr, count) {
  const dates = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    dates.push(shiftDateISO(endDateStr, -i));
  }
  return dates;
}

export function calcDurationMinutes(startTime, endTime) {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  let diff = eh * 60 + em - (sh * 60 + sm);
  if (diff <= 0) diff += 24 * 60; // overnight activity like Sleep
  return Math.max(5, Math.min(1440, diff));
}

export function activityAppliesOnDate(activity, dateStr) {
  if (activity.isArchived) return false;
  if (activity.startDate && dateStr < activity.startDate && activity.recurrence !== 'once') {
    return false;
  }

  const day = parseDateISO(dateStr).getDay(); // 0 = Sun, 6 = Sat
  switch (activity.recurrence) {
    case 'once':
      return activity.date === dateStr;
    case 'weekdays':
      return day >= 1 && day <= 5;
    case 'weekends':
      return day === 0 || day === 6;
    case 'custom':
      return Array.isArray(activity.daysOfWeek) && activity.daysOfWeek.includes(day);
    case 'daily':
    default:
      return true;
  }
}

export function computeStreak(completedDates, referenceDateStr = formatDateISO()) {
  const set = new Set(completedDates || []);
  let current = 0;
  let cursor = set.has(referenceDateStr) ? referenceDateStr : shiftDateISO(referenceDateStr, -1);

  while (set.has(cursor)) {
    current += 1;
    cursor = shiftDateISO(cursor, -1);
  }

  const sorted = Array.from(set).sort();
  let best = 0;
  let run = 0;
  let prev = null;

  for (const d of sorted) {
    if (prev && shiftDateISO(prev, 1) === d) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prev = d;
  }

  return { current, best };
}
