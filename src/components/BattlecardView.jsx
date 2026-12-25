import React, { useState } from 'react';
import ScorecardView from './ScorecardView.jsx';

export default function BattlecardView({ comparison, t, lang }) {
  const [selectedDomain, setSelectedDomain] = useState('A');

  if (!comparison || !comparison.reportA || !comparison.reportB) return null;

  const { reportA, reportB, winner, scoreDelta, pillarWinners, keyAdvantagesA, keyAdvantagesB } = comparison;
  const activeReport = selectedDomain === 'A' ? reportA : reportB;

  return (
    <div className="section-block">
      <section className="surface-panel">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.25rem'
          }}
        >
          <div>
            <div className="hero-kicker" style={{ marginBottom: '0.3rem' }}>
              HEAD-TO-HEAD COMPETITOR BATTLECARD
            </div>
            <h2 style={{ margin: 0, fontSize: '1.6rem' }}>
              {reportA.domain} vs {reportB.domain}
            </h2>
          </div>
          <div className="status-tag status-pass" style={{ fontSize: '0.92rem', padding: '0.45rem 0.9rem' }}>
            {winner === 'tie'
              ? 'Tied Overall Score'
              : `Winner: ${winner} (+${scoreDelta} pts advantage)`}
          </div>
        </div>

        <div className="cards-grid-2">
          {[
            ['A', reportA, keyAdvantagesA],
            ['B', reportB, keyAdvantagesB]
          ].map(([side, rep, advs]) => (
            <div
              key={side}
              style={{
                padding: '1.35rem',
                borderRadius: '12px',
                border: winner === rep.domain ? '2px solid var(--accent-teal)' : '1px solid var(--border-hairline)',
                background: 'var(--bg-canvas)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.28rem' }}>{rep.domain}</h3>
                  <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    {rep.passedChecks}/{rep.totalChecks} {t.checksPassed}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800 }}>
                    {rep.overallScore}/100
                  </div>
                  <span className="status-tag status-pass">Grade {rep.grade}</span>
                </div>
              </div>

              <div style={{ marginTop: '1rem' }}>
                {Object.entries(rep.pillars).map(([pKey, pVal]) => (
                  <div
                    key={pKey}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '0.35rem 0',
                      borderBottom: '1px solid var(--border-hairline)',
                      fontSize: '0.86rem'
                    }}
                  >
                    <span>{lang === 'ar' ? pVal.labelAr || pVal.label : pVal.label}</span>
                    <strong style={{ fontFamily: 'var(--font-mono)' }}>
                      {pVal.score}/100 {pillarWinners?.[pKey] === rep.domain ? '★' : ''}
                    </strong>
                  </div>
                ))}
              </div>

              {advs && advs.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Verified Technical Wins ({advs.length}):
                  </div>
                  <ul className="clean-list" style={{ margin: 0 }}>
                    {advs.slice(0, 4).map((a) => (
                      <li key={a.id} style={{ fontSize: '0.82rem', padding: '0.2rem 0' }}>
                        {a.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                className={`btn btn-sm ${selectedDomain === side ? 'btn-dark' : 'btn-outline'}`}
                style={{ marginTop: '1rem', width: '100%' }}
                onClick={() => setSelectedDomain(side)}
              >
                Inspect {rep.domain} Full 52-Point Fix Pack
              </button>
            </div>
          ))}
        </div>
      </section>

      <ScorecardView report={activeReport} t={t} lang={lang} />
    </div>
  );
}
