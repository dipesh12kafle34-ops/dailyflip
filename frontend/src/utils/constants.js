export const CATEGORIES = [
  'Study',
  'Class',
  'Assignment',
  'Revision',
  'Break',
  'Exercise',
  'Meal',
  'Personal',
  'Sleep',
];

export const CATEGORY_COLORS = {
  Study: '#4f46e5',
  Class: '#0284c7',
  Assignment: '#d97706',
  Revision: '#7c3aed',
  Break: '#10b981',
  Exercise: '#0d9488',
  Meal: '#ea580c',
  Personal: '#e11d48',
  Sleep: '#64748b',
};

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const TASK_TYPES = [
  { value: 'assignment', label: 'Assignment' },
  { value: 'exam', label: 'Exam' },
  { value: 'project', label: 'Project' },
  { value: 'quiz', label: 'Quiz' },
  { value: 'reading', label: 'Reading' },
];

export const MOOD_OPTIONS = [
  { value: 1, emoji: '😫', label: 'Rough' },
  { value: 2, emoji: '😕', label: 'Low' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
];

export const HABIT_COLORS = ['#4f46e5', '#0d9488', '#d97706', '#e11d48', '#7c3aed', '#0284c7'];

export const QUICK_PRESETS = [
  { title: 'Deep Study Session', category: 'Study', startTime: '09:00', endTime: '10:30', priority: 'high', recurrence: 'daily' },
  { title: 'Lecture / Class', category: 'Class', startTime: '11:00', endTime: '12:00', priority: 'high', recurrence: 'weekdays' },
  { title: 'Flashcard Revision', category: 'Revision', startTime: '20:00', endTime: '20:45', priority: 'medium', recurrence: 'daily' },
  { title: 'Workout / Walk', category: 'Exercise', startTime: '17:30', endTime: '18:15', priority: 'medium', recurrence: 'daily' },
];
