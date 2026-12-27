import { useCallback, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { WordDetail } from './components/WordDetail';
import { Dashboard } from './pages/Dashboard';
import { ChaptersPage } from './pages/ChaptersPage';
import { ChapterPage, type ChapterMode } from './pages/ChapterPage';
import { ReviewPage } from './pages/ReviewPage';
import { SavedPage } from './pages/SavedPage';
import { ProgressProvider } from './lib/progress';
import { TOTAL_WORDS, getChapter } from './data';
import { scrollToTop } from './lib/format';

type Route =
  | { name: 'home'; path: string; fullPath: string }
  | { name: 'chapters'; path: string; fullPath: string }
  | {
      name: 'chapter';
      path: string;
      fullPath: string;
      number: number;
      mode: ChapterMode;
    }
  | { name: 'review'; path: string; fullPath: string }
  | {
      name: 'review-practice';
      path: string;
      fullPath: string;
      practiceSet: 'queue' | 'random';
    }
  | { name: 'saved'; path: string; fullPath: string }
  | { name: 'not-found'; path: string; fullPath: string };

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const clean = raw.split('?')[0].replace(/\/+$/, '');
  if (!clean) return { name: 'home', path: 'home', fullPath: 'home' };

  const segments = clean.split('/').map((segment) => decodeURIComponent(segment));
  const fullPath = segments.join('/');

  if (segments[0] === 'chapters' && segments.length === 1) {
    return { name: 'chapters', path: 'chapters', fullPath };
  }

  if (segments[0] === 'chapter' && segments.length >= 2) {
    const number = Number(segments[1]);
    const requestedMode = segments[2];
    const mode: ChapterMode =
      requestedMode === 'flashcards' || requestedMode === 'quiz' ? requestedMode : 'learn';
    if (Number.isInteger(number) && getChapter(number)) {
      return {
        name: 'chapter',
        path: `chapter/${number}/${mode}`,
        fullPath,
        number,
        mode,
      };
    }
  }

  if (segments[0] === 'review') {
    if (segments.length === 1) return { name: 'review', path: 'review', fullPath };
    if (segments[1] === 'practice' && (segments[2] === 'queue' || segments[2] === 'random')) {
      return {
        name: 'review-practice',
        path: `review/practice/${segments[2]}`,
        fullPath,
        practiceSet: segments[2],
      };
    }
  }

  if (segments[0] === 'saved' && segments.length === 1) {
    return { name: 'saved', path: 'saved', fullPath };
  }

  return { name: 'not-found', path: 'not-found', fullPath };
}

function AppShell() {
  const [route, setRoute] = useState<Route>(() => parseHash());
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeWordId, setActiveWordId] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash());
      setMenuOpen(false);
      scrollToTop();
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openWord = useCallback((id: string) => setActiveWordId(id), []);
  const closeWord = useCallback(() => setActiveWordId(null), []);
  const openChapterFromWord = useCallback((chapter: number) => {
    setActiveWordId(null);
    window.location.hash = `#/chapter/${chapter}`;
  }, []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const sidebarPath =
    route.name === 'review-practice' ? 'review/practice' : route.path;

  let page;
  switch (route.name) {
    case 'home':
      page = <Dashboard onOpenWord={openWord} />;
      break;
    case 'chapters':
      page = <ChaptersPage />;
      break;
    case 'chapter':
      page = (
        <ChapterPage
          key={route.fullPath}
          chapterNumber={route.number}
          mode={route.mode}
          onOpenWord={openWord}
        />
      );
      break;
    case 'review':
      page = <ReviewPage key={route.fullPath} mode="overview" onOpenWord={openWord} />;
      break;
    case 'review-practice':
      page = (
        <ReviewPage
          key={route.fullPath}
          mode="practice"
          practiceSet={route.practiceSet}
          onOpenWord={openWord}
        />
      );
      break;
    case 'saved':
      page = <SavedPage onOpenWord={openWord} />;
      break;
    default:
      page = (
        <div className="page">
          <div className="empty-panel not-found">
            <p className="eyebrow">Page not found</p>
            <h1>That page is not on the shelf.</h1>
            <p>The link may be old, or the address may have a typo.</p>
            <a className="button button-primary" href="#/">
              Back to your dashboard
            </a>
          </div>
        </div>
      );
  }

  return (
    <div className="app-shell">
      <Sidebar path={sidebarPath} open={menuOpen} onClose={closeMenu} onNavigate={closeMenu} />
      <div className="app-main">
        <header className="mobile-topbar">
          <a className="brand brand-mobile" href="#/" aria-label="Lexicon home">
            <span className="brand-mark" aria-hidden="true">
              L
            </span>
            <span className="brand-name">
              Lexicon<span className="brand-dot">.</span>
            </span>
          </a>
          <button
            type="button"
            className="menu-button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <Menu size={22} />
          </button>
        </header>
        <main id="main-content">{page}</main>
        <footer className="site-footer">
          <p>
            <strong>Lexicon</strong> · {TOTAL_WORDS} advanced words, put to use.
          </p>
          <p>Your progress is saved only in this browser.</p>
        </footer>
      </div>
      <WordDetail
        wordId={activeWordId}
        onClose={closeWord}
        onOpenChapter={openChapterFromWord}
      />
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  );
}
