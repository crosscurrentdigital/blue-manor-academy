import { useState } from "react";
import { Surface } from "./Surface";
import { Badge } from "./Badge";
import { Button } from "./Button";
import styles from "./AttendanceTracker.module.css";
import { SAMPLE_SCHEDULE } from "../lib/schedule";
import {
  clearAttendance,
  getAttendanceForChild,
  getAttendanceSummary,
  setAttendance,
  todayDateKey,
  type AttendanceStatus,
} from "../lib/attendance";

function titleFor(sessionId: string): string {
  return SAMPLE_SCHEDULE.find((s) => s.id === sessionId)?.title ?? sessionId;
}

/**
 * Real, working attendance tracking — raised directly by a real enrolled
 * family: BMA's own Parent Dashboard has no way today to see which classes
 * a student actually attended versus missed. Tracked client-side per
 * (child, class, date), same pattern as the Library's resume-progress and
 * the Today screen's visit streak.
 */
export function AttendanceTracker({ childName }: { childName: string }) {
  const [sessionId, setSessionId] = useState(SAMPLE_SCHEDULE[0].id);
  const [dateKey, setDateKey] = useState(todayDateKey());
  const [, forceRerender] = useState(0);

  const records = getAttendanceForChild(childName);
  const summary = getAttendanceSummary(childName);

  function mark(status: AttendanceStatus) {
    setAttendance(childName, sessionId, dateKey, status);
    forceRerender((n) => n + 1);
  }

  return (
    <Surface padding="md" className={styles.wrap}>
      <div className={styles.header}>
        <h4 className={styles.title}>Attendance</h4>
        <div className={styles.summary}>
          <Badge tone="success">{summary.attended} attended</Badge>
          <Badge tone="danger">{summary.missed} missed</Badge>
        </div>
      </div>

      <div className={styles.form}>
        <label className={styles.field}>
          Class
          <select
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            className={styles.select}
          >
            {SAMPLE_SCHEDULE.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Date
          <input
            type="date"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
            className={styles.dateInput}
          />
        </label>
        <div className={styles.markButtons}>
          <Button variant="secondary" onClick={() => mark("attended")}>
            Mark attended
          </Button>
          <Button variant="ghost" onClick={() => mark("missed")}>
            Mark missed
          </Button>
        </div>
      </div>

      {records.length > 0 ? (
        <ul className={styles.history}>
          {records.slice(0, 6).map((r) => (
            <li key={`${r.sessionId}-${r.dateKey}`} className={styles.historyRow}>
              <span className={styles.historyDate}>{r.dateKey}</span>
              <span className={styles.historyTitle}>{titleFor(r.sessionId)}</span>
              <Badge tone={r.status === "attended" ? "success" : "danger"}>{r.status}</Badge>
              <button
                type="button"
                className={styles.clearButton}
                onClick={() => {
                  clearAttendance(r.childName, r.sessionId, r.dateKey);
                  forceRerender((n) => n + 1);
                }}
                aria-label={`Clear attendance mark for ${titleFor(r.sessionId)} on ${r.dateKey}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No attendance marked yet — pick a class and date above.</p>
      )}
    </Surface>
  );
}
