import { useEffect } from 'react';
import {
  Bookmark,
  BookOpen,
  House,
  LibraryBig,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import { overallStats, reviewWords, useProgress } from '../lib/progress';
import { TOTAL_CHAPTERS, TOTAL_WORDS } from '../data';

interface SidebarProps {
  path: string;
  open: boolean;
  onClose: () => void;
  onNavigate: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: typeof House;
  active: boolean;
  count?: number;
}

export function Sidebar({ path, open, onClose, onNavigate }: SidebarProps) {
  const { state, progressFor, resetProgress } = useProgress();
  const stats = overallStats(state, progressFor);
  const reviewCount = reviewWords(progressFor).length;
  const percent = Math.round((stats.mastered / TOTAL_WORDS) * 100);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  const navItems: NavItem[] = [
    {
      label: 'Home',
      href: '#/',
      icon: House,
      active: path === 'home',
    },
    {
      label: 'Chapters',
      href: '#/chapters',
      icon: LibraryBig,
      active: path === 'chapters' || path.startsWith('chapter/'),
    },
    {
      label: 'Review',
      href: '#/review',
      icon: RefreshCw,
      active: path === 'review' || path.startsWith('review/'),
      count: reviewCount > 0 ? reviewCount : undefined,
    },
    {
      label: 'Saved words',
      href: '#/saved',
      icon: Bookmark,
      active: path === 'saved',
      count: stats.saved > 0 ? stats.saved : undefined,
    },
  ];

  const handleReset = () => {
    const ok = window.confirm(
      'Reset all progress, saved words, quiz scores, and your written sentences? This cannot be undone.',
    );
    if (ok) {
      resetProgress();
      onNavigate();
    }
  };

  return (
    <>
      <div
        className={`sidebar-scrim ${open ? 'is-visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-top">
          <a className="brand" href="#/" onClick={onNavigate} aria-label="Lexicon home">
            <span className="brand-mark" aria-hidden="true">
              L
            </span>
            <span className="brand-name">
              Lexicon<span className="brand-dot">.</span>
            </span>
          </a>
          <button className="sidebar-close" type="button" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <p className="sidebar-kicker">Your word studio</p>
        <nav className="sidebar-nav" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                className={`nav-link ${item.active ? 'is-active' : ''}`}
                href={item.href}
                onClick={onNavigate}
                aria-current={item.active ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.label}</span>
                {typeof item.count === 'number' && <span className="nav-count">{item.count}</span>}
              </a>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />

        <section className="sidebar-card" aria-label="Overall progress">
          <div className="sidebar-card-head">
            <div>
              <p className="sidebar-card-kicker">Your progress</p>
              <p className="sidebar-card-number">
                {stats.mastered} <span>/ {TOTAL_WORDS} mastered</span>
              </p>
            </div>
            <ProgressRing percent={percent} size={52} stroke={4} tone="light" />
          </div>
          <div className="sidebar-bar" aria-hidden="true">
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className="sidebar-card-note">
            {stats.mastered === TOTAL_WORDS
              ? 'Every word is yours. Keep them fresh in Review.'
              : `${stats.explored} of ${TOTAL_WORDS} words explored across ${TOTAL_CHAPTERS} chapters.`}
          </p>
        </section>

        <div className="sidebar-footer">
          <a className="sidebar-tip" href="#/chapters" onClick={onNavigate}>
            <BookOpen size={16} aria-hidden="true" />
            <span>Thirty chapters, ten words each</span>
          </a>
          <button className="reset-button" type="button" onClick={handleReset}>
            <RotateCcw size={14} aria-hidden="true" />
            Reset progress
          </button>
        </div>
      </aside>
    </>
  );
}
