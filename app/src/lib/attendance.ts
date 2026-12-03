// Real attendance tracking — a gap raised directly by a real enrolled
// family: there's currently no way to see which classes a student has
// actually been to versus missed. Tracked per (child, class, date) in
// localStorage, same client-side-only pattern as the Library's
// resume-where-you-left-off and the Today screen's visit streak — no
// backend, nothing BMA's existing platform needs to expose for this to
// work as a real demo.
//
// SAMPLE_CHILDREN (Family.tsx) is sample data standing in for BMA's real
// per-family roster, so childName is just a plain string key here rather
// than a real student id — swapping in real child ids from BMA's existing
// account data is a label change, not a redesign.

const STORAGE_KEY = "bma-attendance";

export type AttendanceStatus = "attended" | "missed";

export interface AttendanceRecord {
  childName: string;
  sessionId: string;
  dateKey: string; // YYYY-MM-DD — the date of that specific class occurrence
  status: AttendanceStatus;
  markedAt: string; // ISO timestamp, for "marked just now" style display
}

type StoredMap = Record<string, AttendanceRecord>;

function recordKey(childName: string, sessionId: string, dateKey: string): string {
  return `${childName}::${sessionId}::${dateKey}`;
}

function readAll(): StoredMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredMap) : {};
  } catch {
    return {};
  }
}

function writeAll(map: StoredMap): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Storage disabled/full on this device — the UI already reflects the
    // in-memory update for this session; just not persisted across reload.
  }
}

/** Today's date as YYYY-MM-DD, in the viewer's own local time. */
export function todayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function setAttendance(childName: string, sessionId: string, dateKey: string, status: AttendanceStatus): void {
  const all = readAll();
  const key = recordKey(childName, sessionId, dateKey);
  all[key] = { childName, sessionId, dateKey, status, markedAt: new Date().toISOString() };
  writeAll(all);
}

export function clearAttendance(childName: string, sessionId: string, dateKey: string): void {
  const all = readAll();
  delete all[recordKey(childName, sessionId, dateKey)];
  writeAll(all);
}

/** All attendance records for one child, newest date first. */
export function getAttendanceForChild(childName: string): AttendanceRecord[] {
  return Object.values(readAll())
    .filter((r) => r.childName === childName)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}

/** Attended/missed counts for one child, optionally narrowed to one class. */
export function getAttendanceSummary(childName: string, sessionId?: string): { attended: number; missed: number } {
  const records = getAttendanceForChild(childName).filter((r) => !sessionId || r.sessionId === sessionId);
  return {
    attended: records.filter((r) => r.status === "attended").length,
    missed: records.filter((r) => r.status === "missed").length,
  };
}
