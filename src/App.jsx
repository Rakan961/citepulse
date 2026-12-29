import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { TRANSLATIONS } from './i18n/translations.js';
import {
  OperationType,
  auth,
  db,
  ensureLocalhostRedirect,
  handleFirestoreError,
  signInWithGooglePopup
} from './firebase.js';
import ScorecardView from './components/ScorecardView.jsx';
import BattlecardView from './components/BattlecardView.jsx';
import PricingPage from './pages/PricingPage.jsx';
import WorkspacePage from './pages/WorkspacePage.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';
import { LaunchKitPage, SolutionDetailPage, SolutionsDirectoryPage } from './pages/SolutionsAndLaunchPages.jsx';

const PRESET_DOMAINS = ['stripe.com', 'cloudflare.com', 'emirates.com'];

export default function App() {
  const [pathname, setPathname] = useState(() => (typeof window !== 'undefined' ? window.location.pathname : '/'));
  const [searchQuery, setSearchQuery] = useState(() => (typeof window !== 'undefined' ? window.location.search : ''));
  const [lang, setLang] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    const params = new URLSearchParams(window.location.search);
    return params.get('lang') === 'ar' || document.documentElement.lang === 'ar' ? 'ar' : 'en';
  });

  const [user, setUser] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [domainInput, setDomainInput] = useState('');
  const [competitorInput, setCompetitorInput] = useState('');
  const [dkimSelector, setDkimSelector] = useState('');

  const [loadingScan, setLoadingScan] = useState(false);
  const [scanError, setScanError] = useState('');
  const [activeReport, setActiveReport] = useState(null);
  const [activeComparison, setActiveComparison] = useState(null);
  const [savingWatchlist, setSavingWatchlist] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [recentReports, setRecentReports] = useState([]);
  const [solutions, setSolutions] = useState([]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  useEffect(() => {
    ensureLocalhostRedirect();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    const onPop = () => {
      setPathname(window.location.pathname);
      setSearchQuery(window.location.search);
    };
    window.addEventListener('popstate', onPop);
    return () => {
      unsub();
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    fetch('/api/solutions')
      .then((r) => r.json())
      .then((d) => setSolutions(d.solutions || []))
      .catch(() => {});
    fetch('/api/reports')
      .then((r) => r.json())
      .then((d) => setRecentReports(d.reports || []))
      .catch(() => {});
  }, []);

  // Load shared report route /r/:shareId or compare route /compare/:pair
  useEffect(() => {
    if (pathname.startsWith('/r/')) {
      const shareId = pathname.slice('/r/'.length).split('/')[0];
      if (!shareId) return;
      const params = new URLSearchParams(searchQuery);
      const pitch = params.get('pitch');
      const preview = params.get('preview');
      const qs = new URLSearchParams();
      if (pitch) qs.set('pitch', pitch);
      if (preview) qs.set('preview', preview);
      const qsStr = qs.toString() ? `?${qs.toString()}` : '';
      setLoadingScan(true);
      setScanError('');
      fetch(`/api/reports/${encodeURIComponent(shareId)}${qsStr}`)
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data.message || 'Scorecard not found.');
          setActiveReport(data);
          setActiveComparison(null);
        })
        .catch((err) => setScanError(err.message))
        .finally(() => setLoadingScan(false));
    } else if (pathname.startsWith('/compare/')) {
      const pair = decodeURIComponent(pathname.slice('/compare/'.length));
      const parts = pair.split('-vs-');
      if (parts.length === 2 && (!activeComparison || activeComparison.pairSlug !== pair)) {
        runComparison(parts[0], parts[1], false);
      }
    }
  }, [pathname, searchQuery]);

  const navigate = (to) => {
    const url = new URL(to, window.location.origin);
    if (lang === 'ar' && !url.searchParams.has('lang')) {
      url.searchParams.set('lang', 'ar');
    }
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setPathname(url.pathname);
    setSearchQuery(url.search);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    const next = lang === 'en' ? 'ar' : 'en';
    setLang(next);
    const url = new URL(window.location.href);
    if (next === 'ar') {
      url.searchParams.set('lang', 'ar');
    } else {
      url.searchParams.delete('lang');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    setSearchQuery(url.search);
  };

  const getOptionalAuthHeaders = async () => {
    const headers = { 'Content-Type': 'application/json' };
    if (auth.currentUser) {
      try {
        const token = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      } catch {
        // ignore token error for public scan
      }
    }
    return headers;
  };

  const runSingleScan = async (targetDomain) => {
    const target = (targetDomain ?? domainInput).trim();
    if (!target) return;
    setDomainInput(target);
    setLoadingScan(true);
    setScanError('');
    setToastMsg('');
    try {
      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers,
        body: JSON.stringify({ url: target, dkimSelector: dkimSelector.trim(), lang })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Scan failed.');
      }
      setActiveReport(data);
      setActiveComparison(null);
      if (pathname !== '/') {
        window.history.pushState({}, '', lang === 'ar' ? '/?lang=ar' : '/');
        setPathname('/');
      }
      setRecentReports((prev) => [
        {
          shareId: data.shareId,
          domain: data.domain,
          overallScore: data.overallScore,
          grade: data.grade,
          annualRecoverableArrUsd: data.revenueImpact?.annualRecoverableArrUsd || 0
        },
        ...prev.filter((r) => r.domain !== data.domain).slice(0, 11)
      ]);
    } catch (err) {
      setScanError(err.message);
    } finally {
      setLoadingScan(false);
    }
  };

  const runComparison = async (urlA, urlB, pushUrl = true) => {
    if (!urlA?.trim() || !urlB?.trim()) return;
    setLoadingScan(true);
    setScanError('');
    try {
      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers,
        body: JSON.stringify({ urlA: urlA.trim(), urlB: urlB.trim(), dkimSelector: dkimSelector.trim(), lang })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Comparison failed.');
      }
      setActiveComparison(data);
      setActiveReport(null);
      if (pushUrl) {
        navigate(data.compareUrl);
      }
    } catch (err) {
      setScanError(err.message);
    } finally {
      setLoadingScan(false);
    }
  };

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    if (compareMode) {
      runComparison(domainInput, competitorInput, true);
    } else {
      runSingleScan(domainInput);
    }
  };

  // Deferred Google Sign-In on Save to Watchlist (No Login Wall!)
  const handleSaveToWatchlist = async (report) => {
    setSavingWatchlist(true);
    setToastMsg('');
    try {
      let currentUser = auth.currentUser;
      if (!currentUser) {
        currentUser = await signInWithGooglePopup();
      }
      if (!currentUser) {
        navigate('/workspace');
        return;
      }
      try {
        await addDoc(collection(db, 'monitored_domains'), {
          ownerId: currentUser.uid,
          domain: String(report.domain).toLowerCase(),
          targetCompetitor: '',
          alertFrequency: 'weekly',
          latestScore: Number(report.overallScore) || 0,
          latestGrade: String(report.grade || 'B').slice(0, 4),
          latestShareId: String(report.shareId || '').slice(0, 64),
          notes: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.CREATE, 'monitored_domains');
      }
      setToastMsg(`Saved ${report.domain} to your Workspace watchlist!`);
    } catch (err) {
      setToastMsg(`Open Workspace to complete Google Sign-In (${err?.code || 'popup blocked'}).`);
    } finally {
      setSavingWatchlist(false);
    }
  };

  const renderMainView = () => {
    if (pathname === '/owner') {
      return <OwnerDashboard lang={lang} />;
    }
    if (pathname === '/pricing') {
      return <PricingPage t={t} lang={lang} onNavigate={navigate} />;
    }
    if (pathname === '/workspace') {
      return <WorkspacePage t={t} onNavigate={navigate} />;
    }
    if (pathname === '/launch-kit') {
      return <LaunchKitPage lang={lang} t={t} />;
    }
    if (pathname === '/solutions') {
      return <SolutionsDirectoryPage solutions={solutions} lang={lang} t={t} onNavigate={navigate} />;
    }
    if (pathname.startsWith('/solutions/')) {
      const slug = pathname.slice('/solutions/'.length).split('/')[0];
      return (
        <SolutionDetailPage
          slug={slug}
          solutions={solutions}
          lang={lang}
          t={t}
          onRunPresetScan={(d) => runSingleScan(d)}
          onNavigate={navigate}
        />
      );
    }
    if (pathname.startsWith('/compare/')) {
      return (
        <div>
          {loadingScan && <div className="surface-panel section-block">{t.scanning}</div>}
          {scanError && <div className="alert-banner">{scanError}</div>}
          <BattlecardView comparison={activeComparison} t={t} lang={lang} />
        </div>
      );
    }
    if (pathname.startsWith('/r/')) {
      return (
        <div>
          {loadingScan && <div className="surface-panel section-block">{t.scanning}</div>}
          {scanError && <div className="alert-banner">{scanError}</div>}
          <ScorecardView
            report={activeReport}
            t={t}
            lang={lang}
            onSaveWatchlist={handleSaveToWatchlist}
            savingWatchlist={savingWatchlist}
          />
        </div>
      );
    }

    // Default Home Scanner + Active Results + Recent Audits + Solutions
    return (
      <>
        <section className="hero-section">
          <div className="hero-kicker">{t.heroKicker}</div>
          <h1 className="hero-heading">{t.heroTitle}</h1>
          <p className="hero-subtitle">{t.heroSubtitle}</p>

          <div className="scanner-box">
            <div className="mode-tabs">
              <button
                type="button"
                className={`mode-tab ${!compareMode ? 'active' : ''}`}
                onClick={() => setCompareMode(false)}
              >
                {t.singleMode}
              </button>
              <button
                id="compare-mode-toggle"
                type="button"
                className={`mode-tab ${compareMode ? 'active' : ''}`}
                onClick={() => setCompareMode(true)}
              >
                {t.compareMode}
              </button>
            </div>

            <form onSubmit={handleHeroSubmit} className={`scanner-form-row ${compareMode ? 'compare' : ''}`}>
              <input
                id="hero-domain-input"
                type="text"
                required
                className="input-field domain-input"
                placeholder={t.domainPlaceholder}
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
              />
              {compareMode && (
                <input
                  id="hero-competitor-input"
                  type="text"
                  required
                  className="input-field domain-input"
                  placeholder={t.competitorPlaceholder}
                  value={competitorInput}
                  onChange={(e) => setCompetitorInput(e.target.value)}
                />
              )}
              <button
                id="hero-scan-submit-btn"
                type="submit"
                className="btn btn-primary"
                disabled={loadingScan}
              >
                {loadingScan ? t.scanning : compareMode ? t.compareNow : t.scanNow}
              </button>
            </form>

            <div className="scanner-meta-row">
              <div className="preset-group">
                <span>{t.tryPreset}</span>
                {PRESET_DOMAINS.map((dom, idx) => (
                  <button
                    key={dom}
                    id={`preset-domain-btn-${idx}`}
                    type="button"
                    className="preset-chip"
                    onClick={() => {
                      setCompareMode(false);
                      runSingleScan(dom);
                    }}
                  >
                    {dom}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="input-field domain-input dkim-inline"
                placeholder={t.dkimPlaceholder}
                value={dkimSelector}
                onChange={(e) => setDkimSelector(e.target.value)}
              />
            </div>

            {scanError && <div className="alert-banner">{scanError}</div>}
            {toastMsg && <div className="alert-banner alert-success">{toastMsg}</div>}
          </div>
        </section>

        {activeComparison ? (
          <BattlecardView comparison={activeComparison} t={t} lang={lang} />
        ) : activeReport ? (
          <ScorecardView
            report={activeReport}
            t={t}
            lang={lang}
            onSaveWatchlist={handleSaveToWatchlist}
            savingWatchlist={savingWatchlist}
          />
        ) : null}

        {recentReports.length > 0 && (
          <section className="section-block">
            <h2 style={{ marginTop: 0, fontSize: '1.35rem' }}>{t.recentAuditsTitle}</h2>
            <div className="cards-grid-3">
              {recentReports.slice(0, 6).map((rep) => (
                <a
                  key={rep.shareId}
                  href={`/r/${rep.shareId}`}
                  className="surface-panel"
                  style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/r/${rep.shareId}`);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem' }}>{rep.domain}</strong>
                    <span className="status-tag status-pass">
                      {rep.overallScore}/100 ({rep.grade})
                    </span>
                  </div>
                  {rep.annualRecoverableArrUsd > 0 && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '0.45rem' }}>
                      Est. Recoverable Pipeline: ${Number(rep.annualRecoverableArrUsd).toLocaleString('en-US')}/yr
                    </div>
                  )}
                </a>
              ))}
            </div>
          </section>
        )}

        {solutions.length > 0 && (
          <section className="section-block" style={{ paddingTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem' }}>{t.solutionsHeading}</h2>
              <a
                href="/solutions"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/solutions');
                }}
              >
                View All ({solutions.length}) →
              </a>
            </div>
            <div className="cards-grid-3">
              {solutions.slice(0, 6).map((sol) => {
                const copy = lang === 'ar' ? sol.ar : sol.en;
                return (
                  <a
                    key={sol.slug}
                    href={`/solutions/${sol.slug}`}
                    className="surface-panel"
                    style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/solutions/${sol.slug}`);
                    }}
                  >
                    <div className="hero-kicker" style={{ marginBottom: '0.25rem' }}>
                      {sol.category}
                    </div>
                    <strong style={{ display: 'block', marginBottom: '0.4rem' }}>{copy.heroHeading}</strong>
                    <span style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{copy.metaDescription}</span>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </>
    );
  };

  return (
    <div className="app-container">
      <header className="site-header">
        <div className="container header-inner">
          <a
            href="/"
            className="brand-link"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 12h4l3-7 4 14 3-7h4"
                  stroke="#5eead4"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>
              <span className="brand-title">{t.brandName}</span>
              <span className="brand-tagline">{t.brandSub}</span>
            </span>
          </a>

          <nav className="main-nav" aria-label="Primary">
            <a
              href="/"
              className={`nav-item ${pathname === '/' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
            >
              {t.navScanner}
            </a>
            <a
              id="nav-solutions-link"
              href="/solutions"
              className={`nav-item ${pathname.startsWith('/solutions') ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/solutions');
              }}
            >
              {t.navSolutions}
            </a>
            <a
              id="nav-pricing-link"
              href="/pricing"
              className={`nav-item ${pathname === '/pricing' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/pricing');
              }}
            >
              {t.navPricing}
            </a>
            <a
              id="nav-workspace-link"
              href="/workspace"
              className={`nav-item ${pathname === '/workspace' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/workspace');
              }}
            >
              {t.navWorkspace}
            </a>
            <a
              id="nav-launch-kit-link"
              href="/launch-kit"
              className={`nav-item ${pathname === '/launch-kit' ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                navigate('/launch-kit');
              }}
            >
              {t.navLaunchKit}
            </a>
          </nav>

          <div className="header-actions">
            <button id="lang-toggle-btn" type="button" className="btn btn-outline btn-sm" onClick={toggleLanguage}>
              {t.langToggle}
            </button>
            {user ? (
              <button type="button" className="btn btn-dark btn-sm" onClick={() => navigate('/workspace')}>
                {user.displayName?.split(' ')[0] || 'Workspace'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={() => navigate('/workspace')}
              >
                {t.signInGoogle}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container">{renderMainView()}</main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>{t.brandName}</strong> — {t.brandSub}
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <a href="/llms.txt" target="_blank" rel="noopener">
              /llms.txt
            </a>
            <a href="/llms-full.txt" target="_blank" rel="noopener">
              /llms-full.txt
            </a>
            <a href="/robots.txt" target="_blank" rel="noopener">
              /robots.txt
            </a>
            <a href="/sitemap.xml" target="_blank" rel="noopener">
              /sitemap.xml
            </a>
            <a href="/.well-known/security.txt" target="_blank" rel="noopener">
              security.txt
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
