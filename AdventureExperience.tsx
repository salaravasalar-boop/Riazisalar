'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  Atom,
  BarChart3,
  Check,
  ChevronLeft,
  Compass,
  FlaskConical,
  GraduationCap,
  Menu,
  Moon,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Video,
  X,
} from 'lucide-react';
import MathWorld, { type ThemeMode } from '@/components/MathWorld';
import ParentPanel from '@/components/ParentPanel';
import { curriculum, type Chapter, type Grade } from '@/data/curriculum';
import {
  clearProgress,
  createInitialProgress,
  loadProgress,
  recordQuizAttempt,
  saveProgress,
  type StudentProgress,
} from '@/data/progress';

const THEME_STORAGE_KEY = 'salarmath_theme';

function LessonDialog({
  grade,
  chapter,
  onClose,
  onAttempt,
}: {
  grade: Grade;
  chapter: Chapter;
  onClose: () => void;
  onAttempt: (isCorrect: boolean) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showAparat, setShowAparat] = useState(false);
  const correct = picked === chapter.answer;

  const handleSubmit = () => {
    if (picked === null) return;
    const isRight = picked === chapter.answer;
    setSubmitted(true);
    onAttempt(isRight);
    if (!isRight) {
      setShowAparat(true);
    }
  };

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="lesson-dialog" role="dialog" aria-modal="true" aria-labelledby="lesson-title">
        <button className="icon-button dialog-close" onClick={onClose} aria-label="بستن">
          <X size={19} />
        </button>
        <span className="eyebrow">
          <span className="status-dot" /> {grade.label} · درس تعاملی
        </span>
        <h2 id="lesson-title">{chapter.title}</h2>
        <p className="dialog-lesson">{chapter.lesson}</p>
        <div className="mini-lab">
          <FlaskConical size={20} />
          <div>
            <b>آزمایشگاه این درس</b>
            <span>{chapter.lab}؛ با جابه‌جایی و مشاهده، مفهوم را کشف کن.</span>
          </div>
        </div>
        <div className="quiz-box">
          <span className="quiz-label">چالش کوتاه</span>
          <p>{chapter.question}</p>
          <div className="answer-options">
            {chapter.options.map((option, index) => (
              <button
                key={option}
                className={`answer-option ${picked === index ? 'selected' : ''} ${
                  submitted && index === chapter.answer ? 'correct' : ''
                } ${submitted && picked === index && index !== chapter.answer ? 'wrong' : ''}`}
                onClick={() => {
                  setPicked(index);
                  setSubmitted(false);
                }}
              >
                {option}
              </button>
            ))}
          </div>
          {submitted && (
            <p className={`answer-feedback ${correct ? 'good' : 'try-again'}`}>
              {correct
                ? 'آفرین! پاسخ درست است و این فصل در کارنامهٔ پیشرفت ثبت شد.'
                : 'پاسخ نادرست بود؛ ویدیوی آموزشی آپارات را همین‌جا ببین و دوباره امتحان کن.'}
            </p>
          )}
          <button
            className="primary-button quiz-submit"
            disabled={picked === null}
            onClick={handleSubmit}
          >
            {submitted && correct ? 'درس تکمیل شد' : 'بررسی پاسخ'} <Check size={17} />
          </button>

          {showAparat && !(submitted && correct) && (
            <div className="aparat-help-box" aria-live="polite">
              <div className="aparat-help-head">
                <div className="aparat-help-title">
                  <Video size={16} />
                  <div>
                    <b>آموزش ویدیویی این مبحث (آپارات)</b>
                    <span>{chapter.aparatTitle}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="aparat-close-btn"
                  onClick={() => setShowAparat(false)}
                  aria-label="بستن پخش‌کننده ویدیو"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="aparat-embed-frame">
                <iframe
                  src={`https://www.aparat.com/video/video/embed/videohash/${chapter.aparatHash}/vt/frame`}
                  title={chapter.aparatTitle}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function GradeSection({
  grade,
  index,
  done,
  onOpen,
}: {
  grade: Grade;
  index: number;
  done: Set<string>;
  onOpen: (chapter: Chapter) => void;
}) {
  const completed = grade.chapters.filter((chapter) => done.has(`${grade.id}-${chapter.title}`)).length;
  return (
    <section className={`grade-section section-${grade.id}`} id={`grade-${grade.id}`}>
      <div className="grade-layout">
        <div className="grade-copy">
          <span className="eyebrow">
            <span className="status-dot" style={{ background: grade.color, boxShadow: `0 0 15px ${grade.color}` }} /> مسیر یادگیری · مرحلهٔ ۰{index + 1}
          </span>
          <h2>
            {grade.label}
            <span className="grade-period">.</span>
          </h2>
          <p className="grade-intro">{grade.intro}</p>
          <div className="grade-progress">
            <div className="progress-meta">
              <span>پیشرفت این پایه</span>
              <b>
                {completed} از {grade.chapters.length} درس
              </b>
            </div>
            <div className="progress-track">
              <span style={{ width: `${(completed / grade.chapters.length) * 100}%`, background: grade.color }} />
            </div>
          </div>
        </div>
        <div className="chapters-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">نقشهٔ ماجراجویی</span>
              <h3>ایستگاه‌های یادگیری</h3>
            </div>
            <span className="chapter-count">{grade.chapters.length} فصل</span>
          </div>
          <div className="chapter-list">
            {grade.chapters.map((chapter, i) => {
              const isDone = done.has(`${grade.id}-${chapter.title}`);
              return (
                <button
                  className={`chapter-row ${isDone ? 'is-done' : ''}`}
                  key={chapter.title}
                  onClick={() => onOpen(chapter)}
                >
                  <span className="chapter-number" style={{ color: grade.color }}>
                    {isDone ? <Check size={15} /> : String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="chapter-info">
                    <b>{chapter.title}</b>
                    <small>
                      <FlaskConical size={12} /> آزمایشگاه: {chapter.lab}
                    </small>
                  </span>
                  <span className="chapter-arrow">
                    <ChevronLeft size={17} />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="panel-footnote">
            <Atom size={15} /> هر ایستگاه شامل درس کوتاه، تمرین و آزمایشگاه است.
          </div>
        </div>
      </div>
    </section>
  );
}

function LabSection() {
  const [mode, setMode] = useState<'triangle' | 'algebra' | 'coordinates'>('triangle');
  const [value, setValue] = useState(50);
  const [showHint, setShowHint] = useState(false);
  const output = useMemo(
    () =>
      mode === 'triangle'
        ? `${Math.round(value * 1.8)}°`
        : mode === 'algebra'
          ? `${(value / 10).toFixed(1)}x`
          : `(${Math.round(value / 10)}, ${Math.round((100 - value) / 10)})`,
    [mode, value],
  );
  return (
    <section className="lab-section" id="lab">
      <div className="lab-layout">
        <div className="lab-copy">
          <span className="eyebrow">
            <span className="status-dot" /> تجربهٔ اکتشافی
          </span>
          <h2>
            آزمایشگاه
            <br />
            <span>ریاضیِ زنده</span>
          </h2>
          <p>مفهوم‌ها را فقط نخوان؛ آن‌ها را تغییر بده، مشاهده کن و خودت به نتیجه برس.</p>
          <div className="lab-tabs" role="tablist" aria-label="انتخاب آزمایشگاه">
            <button className={mode === 'triangle' ? 'active' : ''} onClick={() => setMode('triangle')}>
              <Compass size={16} /> هندسه
            </button>
            <button className={mode === 'algebra' ? 'active' : ''} onClick={() => setMode('algebra')}>
              <Atom size={16} /> جبر
            </button>
            <button className={mode === 'coordinates' ? 'active' : ''} onClick={() => setMode('coordinates')}>
              <Sparkles size={16} /> مختصات
            </button>
          </div>
        </div>
        <div className="lab-card">
          <div className="lab-card-top">
            <span className="live-badge">
              <i /> آزمایشگاه فعال
            </span>
            <button
              className="reset-button"
              onClick={() => {
                setValue(50);
                setShowHint(false);
              }}
            >
              <RotateCcw size={14} /> بازنشانی
            </button>
          </div>
          <div className={`experiment-visual visual-${mode}`}>
            {mode === 'triangle' && (
              <svg viewBox="0 0 300 190" role="img" aria-label="مثلث قابل تنظیم">
                <defs>
                  <linearGradient id="tri" x1="0" x2="1">
                    <stop stopColor="var(--mint)" />
                    <stop offset="1" stopColor="#8a9bff" />
                  </linearGradient>
                </defs>
                <path
                  d={`M150 25 L${55 + value * 0.45} 160 L${245 - value * 0.45} 160 Z`}
                  fill="rgba(98,230,210,.08)"
                  stroke="url(#tri)"
                  strokeWidth="3"
                />
                <circle cx="150" cy="25" r="5" fill="var(--white)" />
                <circle cx={55 + value * 0.45} cy="160" r="4" fill="var(--mint)" />
                <circle cx={245 - value * 0.45} cy="160" r="4" fill="#8a9bff" />
                <text x="150" y="115" textAnchor="middle" fill="var(--white)" fontSize="16" direction="rtl">
                  مجموع زاویه‌ها = ۱۸۰°
                </text>
              </svg>
            )}
            {mode === 'algebra' && (
              <div className="balance">
                <div className="balance-beam" style={{ transform: `rotate(${(value - 50) / 8}deg)` }} />
                <div className="balance-base" />
                <div className="balance-pan left">
                  <span>{value / 10}x</span>
                </div>
                <div className="balance-pan right">
                  <span>{value / 10}x</span>
                </div>
                <span className="balance-equal">=</span>
              </div>
            )}
            {mode === 'coordinates' && (
              <div className="coordinate-plane">
                <div className="axis-x" />
                <div className="axis-y" />
                <span className="coord-point" style={{ left: `${value}%`, bottom: `${100 - value}%` }} />
                <span className="coord-label">{output}</span>
              </div>
            )}
          </div>
          <div className="experiment-result">
            <span>
              {mode === 'triangle'
                ? 'اندازهٔ زاویهٔ متغیر'
                : mode === 'algebra'
                  ? 'مقدار دو طرف ترازو'
                  : 'مختصات نقطه'}
            </span>
            <b>{output}</b>
          </div>
          <label className="slider-label" htmlFor="experiment-slider">
            <span>پارامتر آزمایش</span>
            <span>{value}</span>
          </label>
          <input
            id="experiment-slider"
            type="range"
            min="20"
            max="80"
            value={value}
            onChange={(event) => setValue(Number(event.target.value))}
          />
          <div className="lab-question">
            <span>حالا چه چیزی تغییر کرد؟</span>
            <button onClick={() => setShowHint((current) => !current)}>
              {showHint ? 'پنهان‌کردن راهنما' : 'نمایش راهنما'} <ArrowLeft size={14} />
            </button>
          </div>
          {showHint && (
            <p className="lab-hint">
              با تغییر پارامتر، نمایش آزمایش تغییر می‌کند؛ مقدارها را جابه‌جا کن و رابطهٔ بین آن‌ها را توضیح بده.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function AdventureExperience() {
  const [selected, setSelected] = useState<{ grade: Grade; chapter: Chapter } | null>(null);
  const [progress, setProgress] = useState<StudentProgress>(() => createInitialProgress());
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [parentOpen, setParentOpen] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const done = useMemo(() => new Set(progress.completedKeys), [progress.completedKeys]);

  const start = () => document.getElementById('grade-7')?.scrollIntoView({ behavior: 'smooth' });

  const handleAttempt = (isCorrect: boolean) => {
    if (!selected) return;
    setProgress((current) => recordQuizAttempt(current, selected.grade.id, selected.chapter.title, isCorrect));
  };

  const handleUpdateName = (name: string) => {
    setProgress((current) => {
      const next = { ...current, studentName: name };
      saveProgress(next);
      return next;
    });
  };

  const handleUpdatePin = (pin: string | null) => {
    setProgress((current) => {
      const next = { ...current, parentPin: pin };
      saveProgress(next);
      return next;
    });
  };

  const handleResetProgress = () => {
    setProgress(clearProgress());
  };

  return (
    <main className="adventure-app">
      <MathWorld theme={theme} />
      <header className="topbar">
        <a className="brand" href="#home" aria-label="مسیر ریاضی، صفحهٔ نخست">
          <span className="brand-mark">
            <Atom size={20} />
          </span>
          <span>
            مسیر<span className="brand-accent">ریاضی</span>
            <small>یادگیری، یک کشف تازه</small>
          </span>
        </a>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="ناوبری اصلی">
          <a href="#grade-7" onClick={() => setMenuOpen(false)}>
            پایه هفتم
          </a>
          <a href="#grade-8" onClick={() => setMenuOpen(false)}>
            پایه هشتم
          </a>
          <a href="#grade-9" onClick={() => setMenuOpen(false)}>
            پایه نهم
          </a>
          <a href="#lab" onClick={() => setMenuOpen(false)}>
            آزمایشگاه
          </a>
          <button
            type="button"
            className="nav-parent-mobile"
            onClick={() => {
              setMenuOpen(false);
              setParentOpen(true);
            }}
          >
            <BarChart3 size={15} /> پنل والدین
          </button>
        </nav>
        <div className="topbar-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            title={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className="parent-trigger"
            onClick={() => setParentOpen(true)}
          >
            <BarChart3 size={15} /> پنل والدین
          </button>
          <button className="nav-cta" onClick={start}>
            شروع ماجراجویی <ArrowLeft size={16} />
          </button>
          <button
            className="mobile-menu"
            aria-label="باز و بسته کردن منو"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <section className="hero-section" id="home">
        <div className="hero-glow" />
        <div className="hero-content">
          <span className="hero-tag">
            <Sparkles size={14} /> کلاس ریاضی، به سبک ماجراجویی
          </span>
          <h1>
            ریاضی را
            <br />
            <span>زندگی کن.</span>
          </h1>
          <p>از دنیای عددها عبور کن، در هندسه قدم بزن و با آزمایش، جواب‌ها را خودت کشف کن.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={start}>
              <Play size={16} fill="currentColor" /> ورود به مسیر یادگیری
            </button>
            <a className="text-link" href="#grade-7">
              دیدن نقشهٔ مسیر <ArrowDown size={16} />
            </a>
          </div>
          <div className="hero-proof">
            <span className="proof-icon">
              <GraduationCap size={19} />
            </span>
            <span>
              <b>پایه‌های ۷ تا ۹</b>
              <small>یک مسیر پیوسته برای یادگیری</small>
            </span>
            <i />
            <span>
              <b>۱۸ ایستگاه</b>
              <small>درس، تمرین و آزمایشگاه</small>
            </span>
          </div>
        </div>
        <div className="hero-side-note">
          <span>۰۱</span>
          <i /> اسکرول کن و کشف کن
        </div>
        <div className="scroll-cue">
          <span>به سمت پایین برو</span>
          <ArrowDown size={16} />
        </div>
      </section>
      {curriculum.map((grade, index) => (
        <GradeSection
          key={grade.id}
          grade={grade}
          index={index}
          done={done}
          onOpen={(chapter) => setSelected({ grade, chapter })}
        />
      ))}
      <LabSection />
      <footer className="site-footer">
        <a className="brand" href="#home">
          <span className="brand-mark">
            <Atom size={18} />
          </span>
          <span>
            مسیر<span className="brand-accent">ریاضی</span>
          </span>
        </a>
        <p>هر مسئله، دریچه‌ای به یک کشف تازه است.</p>
        <a className="back-top" href="#home">
          بازگشت به آغاز <ArrowLeft size={14} />
        </a>
      </footer>
      {selected && (
        <LessonDialog
          grade={selected.grade}
          chapter={selected.chapter}
          onClose={() => setSelected(null)}
          onAttempt={handleAttempt}
        />
      )}
      {parentOpen && (
        <ParentPanel
          progress={progress}
          grades={curriculum}
          onClose={() => setParentOpen(false)}
          onUpdateName={handleUpdateName}
          onUpdatePin={handleUpdatePin}
          onResetProgress={handleResetProgress}
        />
      )}
    </main>
  );
}
