'use client';

import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Unlock,
  UserCheck,
  X,
} from 'lucide-react';
import type { Grade } from '@/data/curriculum';
import { getProgressSummary, type StudentProgress } from '@/data/progress';

type ParentPanelProps = {
  progress: StudentProgress;
  grades: Grade[];
  onClose: () => void;
  onUpdateName: (name: string) => void;
  onUpdatePin: (pin: string | null) => void;
  onResetProgress: () => void;
};

export default function ParentPanel({
  progress,
  grades,
  onClose,
  onUpdateName,
  onUpdatePin,
  onResetProgress,
}: ParentPanelProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [unlocked, setUnlocked] = useState(!progress.parentPin);
  const [editingPin, setEditingPin] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [gradeFilter, setGradeFilter] = useState<'all' | 7 | 8 | 9>('all');

  const summary = useMemo(() => getProgressSummary(progress, grades), [progress, grades]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === progress.parentPin) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (/^\d{4}$/.test(newPin)) {
      onUpdatePin(newPin);
      setNewPin('');
      setEditingPin(false);
    }
  };

  const chartPoints = useMemo(() => {
    const items = progress.history.slice(-12);
    if (items.length === 0) return [];
    const width = 460;
    const height = 130;
    const padX = 18;
    const padY = 16;
    const maxCompleted = Math.max(summary.totalChapters, 1);
    return items.map((item, idx) => {
      const x = items.length === 1
        ? width / 2
        : padX + (idx / (items.length - 1)) * (width - padX * 2);
      const y = height - padY - (item.completedCount / maxCompleted) * (height - padY * 2);
      return { x, y, item };
    });
  }, [progress.history, summary.totalChapters]);

  const needsPractice = useMemo(() => {
    const list: Array<{ gradeLabel: string; title: string; wrong: number; attempts: number }> = [];
    for (const grade of grades) {
      for (const ch of grade.chapters) {
        const key = `${grade.id}-${ch.title}`;
        const stat = progress.chapterStats[key];
        if (stat && stat.wrong > 0) {
          list.push({
            gradeLabel: grade.label,
            title: ch.title,
            wrong: stat.wrong,
            attempts: stat.attempts,
          });
        }
      }
    }
    return list.sort((a, b) => b.wrong - a.wrong).slice(0, 4);
  }, [grades, progress.chapterStats]);

  const filteredGrades = gradeFilter === 'all' ? grades : grades.filter((g) => g.id === gradeFilter);

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="parent-dialog" role="dialog" aria-modal="true" aria-labelledby="parent-panel-title">
        <button className="icon-button dialog-close" onClick={onClose} aria-label="بستن پنل والدین">
          <X size={19} />
        </button>

        <div className="parent-header">
          <div>
            <span className="eyebrow">
              <span className="status-dot" /> گزارش والدین و مربی
            </span>
            <h2 id="parent-panel-title">پنل پیگیری پیشرفت دانش‌آموز</h2>
          </div>
        </div>

        {!unlocked ? (
          <form className="pin-gate" onSubmit={handleUnlock}>
            <div className="pin-icon">
              <Lock size={24} />
            </div>
            <h3>ورود به پنل والدین</h3>
            <p>برای مشاهدهٔ گزارش پیشرفت، رمز ۴ رقمی والدین را وارد کنید.</p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, ''));
                setPinError(false);
              }}
              placeholder="••••"
              aria-label="رمز ۴ رقمی والدین"
              autoFocus
            />
            {pinError && <span className="pin-error">رمز واردشده نادرست است.</span>}
            <button className="primary-button" type="submit" disabled={pinInput.length !== 4}>
              باز کردن پنل <Unlock size={16} />
            </button>
          </form>
        ) : (
          <div className="parent-body">
            <div className="parent-toolbar">
              <label className="student-name-field">
                <UserCheck size={15} />
                <span>نام دانش‌آموز:</span>
                <input
                  type="text"
                  value={progress.studentName}
                  onChange={(e) => onUpdateName(e.target.value)}
                  maxLength={32}
                  aria-label="نام دانش‌آموز"
                />
              </label>
              <div className="parent-toolbar-actions">
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => setEditingPin((v) => !v)}
                >
                  <ShieldCheck size={14} />
                  {progress.parentPin ? 'تغییر یا حذف رمز' : 'تنظیم رمز والدین'}
                </button>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => window.print()}
                >
                  <Printer size={14} /> چاپ گزارش
                </button>
              </div>
            </div>

            {editingPin && (
              <form className="pin-setup-bar" onSubmit={handleSavePin}>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="رمز ۴ رقمی جدید"
                  aria-label="رمز ۴ رقمی جدید"
                />
                <button className="primary-button" type="submit" disabled={newPin.length !== 4}>
                  ذخیره رمز
                </button>
                {progress.parentPin && (
                  <button
                    type="button"
                    className="ghost-button danger"
                    onClick={() => {
                      onUpdatePin(null);
                      setEditingPin(false);
                    }}
                  >
                    حذف رمز
                  </button>
                )}
              </form>
            )}

            <div className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-label">
                  <Award size={15} /> پیشرفت کل مسیر
                </span>
                <b>{summary.completionPercent}٪</b>
                <small>
                  {summary.completedCount} از {summary.totalChapters} فصل تکمیل شده
                </small>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">
                  <TrendingUp size={15} /> دقت پاسخ‌گویی
                </span>
                <b>{summary.totalAttempts > 0 ? `${summary.accuracy}٪` : '—'}</b>
                <small>
                  {summary.totalCorrect} درست از {summary.totalAttempts} تلاش
                </small>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">
                  <BarChart3 size={15} /> تمرین‌های نیازمند مرور
                </span>
                <b>{summary.totalWrong}</b>
                <small>پاسخ اشتباه ثبت‌شده (همراه با راهنمای ویدیویی)</small>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">
                  <CheckCircle2 size={15} /> وضعیت فعلی
                </span>
                <b className="kpi-status">
                  {summary.completedCount === 0
                    ? 'آمادهٔ شروع'
                    : summary.completionPercent >= 75
                      ? 'پیشرفت عالی'
                      : 'در حال پیشرفت'}
                </b>
                <small>پایه‌های هفتم تا نهم</small>
              </div>
            </div>

            <div className="parent-section-card">
              <div className="parent-section-head">
                <h3>روند افزایش پیشرفت</h3>
                <span>بر اساس آخرین تمرین‌های ثبت‌شده</span>
              </div>
              {chartPoints.length === 0 ? (
                <p className="empty-chart-note">
                  هنوز تمرینی ثبت نشده است. با پاسخ‌دادن به چالش‌های هر فصل، نمودار رشد دانش‌آموز اینجا رسم می‌شود.
                </p>
              ) : (
                <div className="growth-chart-wrap">
                  <svg viewBox="0 0 460 130" className="growth-chart" role="img" aria-label="نمودار روند افزایش پیشرفت دانش‌آموز">
                    <defs>
                      <linearGradient id="growthArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--mint)" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="var(--mint)" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <line x1="18" y1="114" x2="442" y2="114" stroke="var(--line)" strokeWidth="1" />
                    <line x1="18" y1="65" x2="442" y2="65" stroke="var(--line)" strokeDasharray="4 4" strokeWidth="1" />
                    <line x1="18" y1="16" x2="442" y2="16" stroke="var(--line)" strokeDasharray="4 4" strokeWidth="1" />
                    {chartPoints.length > 1 && (
                      <polygon
                        fill="url(#growthArea)"
                        points={`${chartPoints[0].x},114 ${chartPoints.map((p) => `${p.x},${p.y}`).join(' ')} ${chartPoints[chartPoints.length - 1].x},114`}
                      />
                    )}
                    {chartPoints.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="var(--mint)"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        points={chartPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                      />
                    )}
                    {chartPoints.map((p) => (
                      <circle
                        key={p.item.id}
                        cx={p.x}
                        cy={p.y}
                        r="4"
                        fill={p.item.isCorrect ? 'var(--mint)' : '#ffbd72'}
                        stroke="var(--ink)"
                        strokeWidth="1.5"
                      >
                        <title>{`${p.item.chapterTitle} — تکمیل: ${p.item.completedCount} فصل`}</title>
                      </circle>
                    ))}
                  </svg>
                  <div className="chart-legend">
                    <span><i className="dot-ok" /> پاسخ درست</span>
                    <span><i className="dot-try" /> نیاز به مرور (پخش ویدیوی آموزشی)</span>
                  </div>
                </div>
              )}
            </div>

            <div className="parent-two-col">
              <div className="parent-section-card">
                <div className="parent-section-head">
                  <h3>پیشرفت در هر پایه</h3>
                </div>
                <div className="grade-bars">
                  {grades.map((g) => {
                    const doneInGrade = g.chapters.filter((ch) =>
                      progress.completedKeys.includes(`${g.id}-${ch.title}`),
                    ).length;
                    const pct = Math.round((doneInGrade / g.chapters.length) * 100);
                    return (
                      <div className="grade-bar-row" key={g.id}>
                        <div className="grade-bar-meta">
                          <span>{g.label}</span>
                          <b>{doneInGrade} از {g.chapters.length} ({pct}٪)</b>
                        </div>
                        <div className="progress-track">
                          <span style={{ width: `${pct}%`, background: g.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="parent-section-card">
                <div className="parent-section-head">
                  <h3>مبحث‌های نیازمند تمرین بیشتر</h3>
                </div>
                {needsPractice.length === 0 ? (
                  <p className="empty-chart-note">
                    فعلاً هیچ فصلِ دارای خطا ثبت نشده است.
                  </p>
                ) : (
                  <ul className="practice-list">
                    {needsPractice.map((item) => (
                      <li key={`${item.gradeLabel}-${item.title}`}>
                        <div>
                          <b>{item.title}</b>
                          <small>{item.gradeLabel}</small>
                        </div>
                        <span className="wrong-badge">{item.wrong} خطا</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="parent-section-card">
              <div className="parent-section-head">
                <h3>جزئیات فصل‌ها</h3>
                <div className="filter-pills">
                  <button type="button" className={gradeFilter === 'all' ? 'active' : ''} onClick={() => setGradeFilter('all')}>همه</button>
                  <button type="button" className={gradeFilter === 7 ? 'active' : ''} onClick={() => setGradeFilter(7)}>هفتم</button>
                  <button type="button" className={gradeFilter === 8 ? 'active' : ''} onClick={() => setGradeFilter(8)}>هشتم</button>
                  <button type="button" className={gradeFilter === 9 ? 'active' : ''} onClick={() => setGradeFilter(9)}>نهم</button>
                </div>
              </div>
              <div className="chapters-table-wrap">
                <table className="chapters-table">
                  <thead>
                    <tr>
                      <th>پایه</th>
                      <th>فصل</th>
                      <th>وضعیت</th>
                      <th>تلاش</th>
                      <th>خطا</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGrades.flatMap((g) =>
                      g.chapters.map((ch) => {
                        const key = `${g.id}-${ch.title}`;
                        const isDone = progress.completedKeys.includes(key);
                        const stat = progress.chapterStats[key];
                        return (
                          <tr key={key}>
                            <td>{g.label}</td>
                            <td>{ch.title}</td>
                            <td>
                              <span className={`status-pill ${isDone ? 'done' : stat ? 'active' : 'pending'}`}>
                                {isDone ? 'تکمیل‌شده' : stat ? 'در حال تمرین' : 'شروع‌نشده'}
                              </span>
                            </td>
                            <td>{stat?.attempts ?? 0}</td>
                            <td>{stat?.wrong ?? 0}</td>
                          </tr>
                        );
                      }),
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="parent-footer-actions">
              {!confirmReset ? (
                <button
                  type="button"
                  className="ghost-button danger"
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw size={14} /> بازنشانی کل پیشرفت
                </button>
              ) : (
                <div className="reset-confirm">
                  <span>تمام سابقه پیشرفت پاک شود؟</span>
                  <button
                    type="button"
                    className="ghost-button danger"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                  >
                    بله، پاک کن
                  </button>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => setConfirmReset(false)}
                  >
                    انصراف
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
