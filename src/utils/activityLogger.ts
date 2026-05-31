export interface LogEntry {
  id: string;
  type: 'upload' | 'share' | 'security' | 'vault' | 'profile';
  text: string;
  timestamp: number;
}

export function logActivity(type: LogEntry['type'], text: string) {
  if (typeof window === 'undefined') return;
  const stored = localStorage.getItem('lifevault_activities');
  const logs: LogEntry[] = stored ? JSON.parse(stored) : [];
  
  const newEntry: LogEntry = {
    id: Math.random().toString(36).substring(2, 9),
    type,
    text,
    timestamp: Date.now()
  };
  
  localStorage.setItem('lifevault_activities', JSON.stringify([newEntry, ...logs]));
  
  // Dispatch custom event to notify listeners (like real-time activity views)
  window.dispatchEvent(new CustomEvent('lifevault:activity', { detail: newEntry }));
}

export function getActivities(): LogEntry[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('lifevault_activities');
  if (!stored) {
    // Initialize with standard demo values relative to current live time
    const now = Date.now();
    const defaults: LogEntry[] = [
      { id: '1', type: 'upload', text: 'Uploaded 12 photos to "Vacation 2025"', timestamp: now - 2 * 60 * 1000 },
      { id: '2', type: 'share', text: 'Shared "Family Album" with Sarah', timestamp: now - 15 * 60 * 1000 },
      { id: '3', type: 'security', text: 'App PIN verified successfully', timestamp: now - 60 * 60 * 1000 },
      { id: '4', type: 'vault', text: 'Created new vault "Private Documents"', timestamp: now - 3 * 60 * 60 * 1000 },
      { id: '5', type: 'upload', text: 'Uploaded "tax_return_2025.pdf"', timestamp: now - 5 * 60 * 60 * 1000 },
    ];
    localStorage.setItem('lifevault_activities', JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(stored);
}

export function clearActivities() {
  if (typeof window === 'undefined') return;
  localStorage.setItem('lifevault_activities', JSON.stringify([]));
  window.dispatchEvent(new CustomEvent('lifevault:activity_clear'));
}

export function formatTimeElapsed(timestamp: number): string {
  const diff = Date.now() - timestamp;
  if (diff < 60 * 1000) return 'Just now';
  const mins = Math.floor(diff / (60 * 1000));
  if (mins < 60) return `${mins} minute${mins > 1 ? 's' : ''} ago`;
  const hrs = Math.floor(diff / (60 * 60 * 1000));
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  return `${days} day${days > 1 ? 's' : ''} ago`;
}
