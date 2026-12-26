import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  getStandaloneSignInUrl,
  handleFirestoreError,
  signInWithGooglePopup,
  signOutUser
} from '../firebase.js';

const DOMAIN_PATTERN = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?([.][a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;

export default function WorkspacePage({ t, onNavigate }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isEmbeddedIframe, setIsEmbeddedIframe] = useState(false);

  const [terms,setTerms]=useState([]);
  const [clock,setClock]=useState(Date.now);
  useEffect(()=>{
    setTerms([]);
    if (!user) return;
    const timer=setInterval(()=>setClock(Date.now()),30000);
    const stop=onSnapshot(query(collection(db,'subscriptions'),where('ownerId','==',user.uid)),
      snap=>setTerms(snap.docs.map(d=>d.data())),()=>setTerms([]));
    return ()=>{clearInterval(timer);stop();};
  },[user]);
  const [domains, setDomains] = useState([]);
  const [pitchLinks, setPitchLinks] = useState([]);

  const [newDomain, setNewDomain] = useState('');
  const [targetCompetitor, setTargetCompetitor] = useState('');
  const [alertFrequency, setAlertFrequency] = useState('weekly');
  const [addingDomain, setAddingDomain] = useState(false);
  const [workspaceMsg, setWorkspaceMsg] = useState('');

  const [selectedShareId, setSelectedShareId] = useState('');
  const [prospectDomain, setProspectDomain] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Book 15-Min Fix Walkthrough');
  const [ctaUrl, setCtaUrl] = useState('https://calendly.com/');
  const [customNote, setCustomNote] = useState('');
  const [creatingPitch, setCreatingPitch] = useState(false);

  useEffect(() => {
    try {
      setIsEmbeddedIframe(window.self !== window.top);
    } catch {
      setIsEmbeddedIframe(true);
    }
  }, []);

  useEffect(() => {
    let unsubDomains = null;
    let unsubPitches = null;

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (unsubDomains) {
        unsubDomains();
        unsubDomains = null;
      }
      if (unsubPitches) {
        unsubPitches();
        unsubPitches = null;
      }
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setDomains([]);
        setPitchLinks([]);
        return;
      }

      const domainsQuery = query(collection(db, 'monitored_domains'), where('ownerId', '==', currentUser.uid));
      unsubDomains = onSnapshot(
        domainsQuery,
        (snap) => {
          const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setDomains(items);
          if (items.length > 0 && !selectedShareId && items[0].latestShareId) {
            setSelectedShareId(items[0].latestShareId);
            setProspectDomain(items[0].domain);
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'monitored_domains')
      );

      const pitchesQuery = query(collection(db, 'pitch_links'), where('ownerId', '==', currentUser.uid));
      unsubPitches = onSnapshot(
        pitchesQuery,
        (snap) => {
          setPitchLinks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'pitch_links')
      );
    });

    return () => {
      unsubAuth();
      if (unsubDomains) unsubDomains();
      if (unsubPitches) unsubPitches();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGooglePopup();
    } catch (err) {
      setAuthError(err?.code || err?.message || 'Sign-in popup could not complete.');
    }
  };

  const handleAddMonitoredDomain = async (e) => {
    e.preventDefault();
    if (!auth.currentUser) {
      await handleGoogleSignIn();
      if (!auth.currentUser) return;
    }
    setAddingDomain(true);
    setWorkspaceMsg('');
    try {
      const token = await auth.currentUser.getIdToken();
      const scanRes = await fetch('/api/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ url: newDomain })
      });
      const report = await scanRes.json();
      if (!scanRes.ok) {
        throw new Error(report.message || 'Scan failed');
      }

      const cleanHost = String(report.domain || '').toLowerCase();
      if (!DOMAIN_PATTERN.test(cleanHost)) {
        throw new Error('Normalized hostname did not match valid domain syntax.');
      }

      try {
        await addDoc(collection(db, 'monitored_domains'), {
          ownerId: auth.currentUser.uid,
          domain: cleanHost,
          targetCompetitor: targetCompetitor.trim().toLowerCase().slice(0, 253),
          alertFrequency: alertFrequency === 'daily' ? 'daily' : 'weekly',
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

      setSelectedShareId(report.shareId);
      setProspectDomain(report.domain);
      setNewDomain('');
      setTargetCompetitor('');
      setWorkspaceMsg(`Added ${report.domain} (${report.overallScore}/100 · ${report.grade}) to your monitored watchlist.`);
    } catch (err) {
      setWorkspaceMsg(err.message);
    } finally {
      setAddingDomain(false);
    }
  };

  const handleDeleteDomain = async (docId) => {
    try {
      await deleteDoc(doc(db, 'monitored_domains', docId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `monitored_domains/${docId}`);
    }
  };

  const handleCreatePitchLink = async (e) => {
    e.preventDefault();
    if (!auth.currentUser) {
      await handleGoogleSignIn();
      if (!auth.currentUser) return;
    }
    if (!/^https:\/\/.+/.test(ctaUrl.trim())) {
      setWorkspaceMsg('CTA URL must start with https://');
      return;
    }
    if (!/^cp_[a-zA-Z0-9_-]+$/.test(selectedShareId.trim())) {
      setWorkspaceMsg('Run or select a valid audit shareId (cp_...) first.');
      return;
    }
    setCreatingPitch(true);
    setWorkspaceMsg('');
    try {
      await addDoc(collection(db, 'pitch_links'), {
        ownerId: auth.currentUser.uid,
        shareId: selectedShareId.trim().slice(0, 64),
        prospectDomain: prospectDomain.trim().toLowerCase().slice(0, 253) || 'prospect.com',
        agencyName: agencyName.trim().slice(0, 100),
        ctaLabel: ctaLabel.trim().slice(0, 80),
        ctaUrl: ctaUrl.trim().slice(0, 300),
        customNote: customNote.trim().slice(0, 500),
        createdAt: serverTimestamp()
      });
      setCustomNote('');
      setWorkspaceMsg('White-Label Agency Pitch Link created! Copy and send it to your prospect below.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'pitch_links');
    } finally {
      setCreatingPitch(false);
    }
  };

  return (
    <div className="section-block">
      <div style={{ maxWidth: '820px', marginBottom: '1.75rem' }}>
        <div className="hero-kicker">AUTHENTICATED WATCHLIST &amp; AGENCY CLOSING ENGINE</div>
        <h1 className="hero-heading" style={{ fontSize: '2.2rem' }}>
          {t.workspaceHeading}
        </h1>
        <p className="hero-subtitle" style={{ marginBottom: '1rem' }}>
          {t.workspaceSub}
        </p>
      </div>

      {!authReady ? (
        <div className="surface-panel">Loading workspace session…</div>
      ) : !user ? (
        <div className="surface-panel" style={{ maxWidth: '620px' }}>
          <h2 style={{ marginTop: 0 }}>Sign in to Save Monitored Domains &amp; Agency Pitch Links</h2>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
            Public 52-signal domain scans require zero login. Sign in with your Google account to persist monitored client domains, track score regressions, and create custom White-Label Agency Pitch links.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '1.1rem' }}>
            <button id="google-signin-btn" type="button" className="btn btn-primary" onClick={handleGoogleSignIn}>
              {t.signInGoogle}
            </button>
            {(isEmbeddedIframe || authError) && (
              <a
                href={getStandaloneSignInUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                {t.openInBrowserSignIn} ↗
              </a>
            )}
          </div>
          {authError && (
            <div className="alert-banner" style={{ marginTop: '1rem' }}>
              Sign-in notice ({authError}). Click <strong>{t.openInBrowserSignIn}</strong> above to complete Google Sign-In in a full browser tab.
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div
            className="surface-panel"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}
          >
            <div>
              <strong>{user.displayName || user.email}</strong>
              {terms.filter(x=>x.ownerId===user.uid && x.gateway==='paypal' && x.status==='active' && Date.parse(x.expiresAt)>clock).map(x=>
                <div key={x.planId+x.updatedAt}>{x.planId} &middot; {document.documentElement.lang.startsWith('ar')?'\u062d\u062a\u0649':'Valid until'} {new Date(x.expiresAt).toLocaleString()}</div>)}
              <div style={{ fontSize: '0.83rem', color: 'var(--ink-muted)' }}>{user.email}</div>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={signOutUser}>
              {t.signOut}
            </button>
          </div>

          {workspaceMsg && <div className="alert-banner alert-success">{workspaceMsg}</div>}

          <div className="cards-grid-2">
            {/* Add Domain to Watchlist */}
            <section className="surface-panel">
              <h2 style={{ marginTop: 0, fontSize: '1.25rem' }}>1. Add Domain to Live Watchlist</h2>
              <form onSubmit={handleAddMonitoredDomain}>
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Domain to Monitor *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field domain-input"
                    placeholder="clientdomain.com"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Primary Competitor Benchmark (Optional)
                  </label>
                  <input
                    type="text"
                    className="input-field domain-input"
                    placeholder="competitor.com"
                    value={targetCompetitor}
                    onChange={(e) => setTargetCompetitor(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Check Cadence
                  </label>
                  <select
                    className="input-field"
                    value={alertFrequency}
                    onChange={(e) => setAlertFrequency(e.target.value)}
                  >
                    <option value="weekly">Weekly Regression Check</option>
                    <option value="daily">Daily Priority Monitoring</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={addingDomain}>
                  {addingDomain ? t.scanning : t.addDomainBtn}
                </button>
              </form>
            </section>

            {/* White-Label Agency Pitch Generator */}
            <section className="surface-panel">
              <h2 style={{ marginTop: 0, fontSize: '1.25rem' }}>2. White-Label Agency Pitch Link</h2>
              <form onSubmit={handleCreatePitchLink}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      Audit Share ID *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field domain-input"
                      placeholder="cp_domain_..."
                      value={selectedShareId}
                      onChange={(e) => setSelectedShareId(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      Prospect Domain *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field domain-input"
                      placeholder="prospect.com"
                      value={prospectDomain}
                      onChange={(e) => setProspectDomain(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      Your Agency Name *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      placeholder="Apex Growth Partners"
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      CTA Button Label *
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field"
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: '0.75rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Booking / Checkout HTTPS URL *
                  </label>
                  <input
                    type="url"
                    required
                    className="input-field domain-input"
                    placeholder="https://calendly.com/your-agency/audit"
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: '0.9rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                    Executive Note for Prospect
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="We identified 3 quick GEO + DMARC fixes worth $85k/yr in recovered pipeline."
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-dark" disabled={creatingPitch}>
                  {creatingPitch ? 'Creating…' : t.createPitchBtn}
                </button>
              </form>
            </section>
          </div>

          {/* Monitored Domains Table */}
          <section className="surface-panel">
            <h3 style={{ marginTop: 0 }}>Monitored Domains ({domains.length})</h3>
            {domains.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                No domains monitored yet. Scan and add your first domain above.
              </p>
            ) : (
              <div className="table-scroll">
                <table className="audit-table">
                  <thead>
                    <tr>
                      <th>Domain</th>
                      <th>Latest Score</th>
                      <th>Cadence</th>
                      <th>Competitor</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {domains.map((d) => (
                      <tr key={d.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{d.domain}</td>
                        <td>
                          <span className="status-tag status-pass">
                            {d.latestScore}/100 ({d.latestGrade})
                          </span>
                        </td>
                        <td>{d.alertFrequency}</td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{d.targetCompetitor || '—'}</td>
                        <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          {d.latestShareId && (
                            <>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => onNavigate(`/r/${d.latestShareId}`)}
                              >
                                View Report
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setSelectedShareId(d.latestShareId);
                                  setProspectDomain(d.domain);
                                }}
                              >
                                Use in Pitch
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleDeleteDomain(d.id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Generated Agency Pitch Links */}
          {pitchLinks.length > 0 && (
            <section className="surface-panel">
              <h3 style={{ marginTop: 0 }}>Active White-Label Agency Pitch Links ({pitchLinks.length})</h3>
              <div className="cards-grid-2">
                {pitchLinks.map((p) => {
                  const url = `${window.location.origin}/r/${p.shareId}?pitch=${p.id}`;
                  return (
                    <div
                      key={p.id}
                      style={{
                        padding: '1rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-hairline)',
                        background: 'var(--bg-canvas)'
                      }}
                    >
                      <strong>
                        {p.prospectDomain} · Branded for {p.agencyName}
                      </strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', margin: '0.3rem 0 0.7rem' }}>
                        CTA: {p.ctaLabel} → {p.ctaUrl}
                      </div>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => navigator.clipboard.writeText(url)}
                        >
                          Copy Prospect Pitch Link
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => onNavigate(`/r/${p.shareId}?pitch=${p.id}`)}
                        >
                          Preview
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
