import React, { useState, useEffect, useCallback } from 'react';
import './ProjectSearchTab.css';

const CATEGORIES = ['Tous', 'Dev Web', 'Mobile', 'Data / IA', 'Design', 'Backend', 'Marketing', 'DevOps', 'Cybersécurité'];
const BUDGETS    = ['Tous', '< 1 000 DT', '1 000–3 000 DT', '3 000–6 000 DT', '> 6 000 DT'];
const DURATIONS  = ['Tous', '< 1 mois', '1–3 mois', '3–6 mois', 'Long terme'];

export default function ProjectSearchTab({ freelanceProfile, onProposalSent }) {
  const token  = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [search,      setSearch]      = useState('');
  const [filterCat,   setFilterCat]   = useState('Tous');
  const [filterBudget,setFilterBudget]= useState('Tous');
  const [filterDur,   setFilterDur]   = useState('Tous');

  const [allProjects,  setAllProjects]  = useState([]);
  const [aiProjects,   setAiProjects]   = useState([]);
  const [loadingAll,   setLoadingAll]   = useState(false);
  const [loadingAi,    setLoadingAi]    = useState(false);
  const [errorAll,     setErrorAll]     = useState('');
  const [errorAi,      setErrorAi]      = useState('');
  const [applyModal,   setApplyModal]   = useState(null);
  const [applyPrice,   setApplyPrice]   = useState('');
  const [applyMsg,     setApplyMsg]     = useState('');
  const [applySuccess, setApplySuccess] = useState('');
  const [applying,     setApplying]     = useState(false);
  const [activeView,   setActiveView]   = useState('ai');

  const fetchAiRecommendations = useCallback(async () => {
    setLoadingAi(true);
    setErrorAi('');
    try {
      const res = await fetch(`/api/projects/recommendations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAiProjects(data);
    } catch {
      setErrorAi('Impossible de charger les recommandations IA.');
    } finally {
      setLoadingAi(false);
    }
  }, [userId, token]);

  const fetchAllProjects = useCallback(async () => {
    setLoadingAll(true);
    setErrorAll('');
    try {
      const params = new URLSearchParams();
      if (search)              params.append('search',   search);
      if (filterCat !== 'Tous') params.append('category', filterCat);

      const res = await fetch(`/api/projects/open?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAllProjects(data);
    } catch {
      setErrorAll('Impossible de charger les projets.');
    } finally {
      setLoadingAll(false);
    }
  }, [token, search, filterCat]);

  useEffect(() => {
    fetchAiRecommendations();
  }, [fetchAiRecommendations]);

  useEffect(() => {
    const delay = setTimeout(fetchAllProjects, 400);
    return () => clearTimeout(delay);
  }, [fetchAllProjects]);

  // ── MODIFICATION : Nouveau handleApply ──
  const handleApply = async () => {
    if (!applyPrice || !applyMsg) return;
    setApplying(true);
    try {
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectId:   applyModal.id,
          freelanceId: Number(userId),
          price:       Number(applyPrice),
          message:     applyMsg,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || 'Erreur lors de la soumission.');
        return;
      }

      setApplyModal(null);
      setApplyPrice('');
      setApplyMsg('');

      // ✅ Notifie le dashboard avec la nouvelle proposal
      if (onProposalSent) onProposalSent({
        id:        data.proposalId,
        project:   applyModal.title,
        projectId: applyModal.id,
        client:    '—',
        price:     Number(applyPrice),
        message:   applyMsg,
        status:    'PENDING',
        createdAt: new Date().toISOString(),
      });

    } catch {
      alert('Erreur réseau. Réessayez.');
    } finally {
      setApplying(false);
    }
  };

  const applyClientFilters = (projects) => {
    return projects.filter(p => {
      const budget = Number(p.budget);
      const budgetOk =
        filterBudget === 'Tous' ||
        (filterBudget === '< 1 000 DT'      && budget < 1000)  ||
        (filterBudget === '1 000–3 000 DT'  && budget >= 1000 && budget <= 3000) ||
        (filterBudget === '3 000–6 000 DT'  && budget > 3000  && budget <= 6000) ||
        (filterBudget === '> 6 000 DT'      && budget > 6000);

      const dur = p.duration || '';
      const durOk =
        filterDur === 'Tous' ||
        dur.includes(filterDur.replace('Tous','').trim());

      return budgetOk && durOk;
    });
  };

  const displayedAi  = applyClientFilters(aiProjects);
  const displayedAll = applyClientFilters(allProjects);

  return (
    <div className="pst-wrapper">
      {applySuccess && (
        <div className="pst-toast">{applySuccess}</div>
      )}

      <div className="pst-hero">
        <div className="pst-hero__content">
          <h1 className="pst-hero__title">
            Trouvez votre prochain <span>projet</span>
          </h1>
          <p className="pst-hero__sub">
            Notre IA analyse votre profil et vous propose les missions les plus adaptées
          </p>
          <div className="pst-search-bar">
            <span className="pst-search-bar__icon">🔍</span>
            <input
              className="pst-search-bar__input"
              placeholder="Rechercher par titre, compétence, technologie…"
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveView('all'); }}
            />
            {search && (
              <button className="pst-search-bar__clear" onClick={() => setSearch('')}>✕</button>
            )}
          </div>
        </div>
      </div>

      <div className="pst-filters">
        <div className="pst-filter-group">
          <label className="pst-filter-label">Catégorie</label>
          <div className="pst-chips">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`pst-chip${filterCat === cat ? ' pst-chip--active' : ''}`}
                onClick={() => { setFilterCat(cat); setActiveView('all'); }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="pst-filter-row">
          <div className="pst-filter-group">
            <label className="pst-filter-label">Budget</label>
            <div className="pst-chips">
              {BUDGETS.map(b => (
                <button
                  key={b}
                  className={`pst-chip${filterBudget === b ? ' pst-chip--active' : ''}`}
                  onClick={() => setFilterBudget(b)}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div className="pst-filter-group">
            <label className="pst-filter-label">Durée</label>
            <div className="pst-chips">
              {DURATIONS.map(d => (
                <button
                  key={d}
                  className={`pst-chip${filterDur === d ? ' pst-chip--active' : ''}`}
                  onClick={() => setFilterDur(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pst-view-toggle">
        <button
          className={`pst-view-btn${activeView === 'ai' ? ' pst-view-btn--active' : ''}`}
          onClick={() => setActiveView('ai')}
        >
          ✦ Recommandés par IA
          {aiProjects.length > 0 && (
            <span className="pst-view-count">{displayedAi.length}</span>
          )}
        </button>
        <button
          className={`pst-view-btn${activeView === 'all' ? ' pst-view-btn--active' : ''}`}
          onClick={() => setActiveView('all')}
        >
          📋 Tous les projets
          {allProjects.length > 0 && (
            <span className="pst-view-count">{displayedAll.length}</span>
          )}
        </button>
      </div>

      {activeView === 'ai' && (
        <div className="pst-section">
          <div className="pst-section__header">
            <div className="pst-ai-header">
              <div className="pst-ai-header__icon">🤖</div>
              <div>
                <h2 className="pst-ai-header__title">Recommandations IA personnalisées</h2>
                <p className="pst-ai-header__sub">
                  Basées sur vos compétences, votre domaine et vos préférences de mission
                </p>
              </div>
            </div>
          </div>

          {loadingAi ? (
            <div className="pst-loading">
              <div className="pst-loading__spinner" />
              <div className="pst-loading__text">
                <strong>L'IA analyse votre profil…</strong>
                <span>Recherche des meilleures opportunités</span>
              </div>
            </div>
          ) : errorAi ? (
            <div className="pst-error">
              <span>⚠️</span>
              <div>
                <div>{errorAi}</div>
                <button className="pst-retry-btn" onClick={fetchAiRecommendations}>
                  Réessayer
                </button>
              </div>
            </div>
          ) : displayedAi.length === 0 ? (
            <div className="pst-empty">
              <div className="pst-empty__icon">🤖</div>
              <h3 className="pst-empty__title">Aucune recommandation disponible</h3>
              <p className="pst-empty__sub">
                Complétez votre profil pour recevoir des recommandations personnalisées
              </p>
            </div>
          ) : (
            <div className="pst-projects-grid">
              {displayedAi.map((p, i) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onApply={() => setApplyModal(p)}
                  aiScore={p.matchScore}
                  rank={i + 1}
                  isAi
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeView === 'all' && (
        <div className="pst-section">
          <div className="pst-section__header">
            <h2 className="pst-section__title">
              {search
                ? `Résultats pour "${search}"`
                : 'Tous les projets disponibles'}
            </h2>
            <span className="pst-section__count">
              {displayedAll.length} projet(s)
            </span>
          </div>

          {loadingAll ? (
            <div className="pst-loading">
              <div className="pst-loading__spinner" />
              <span>Chargement des projets…</span>
            </div>
          ) : errorAll ? (
            <div className="pst-error">
              <span>⚠️</span>
              <div>
                <div>{errorAll}</div>
                <button className="pst-retry-btn" onClick={fetchAllProjects}>
                  Réessayer
                </button>
              </div>
            </div>
          ) : displayedAll.length === 0 ? (
            <div className="pst-empty">
              <div className="pst-empty__icon">📭</div>
              <h3 className="pst-empty__title">Aucun projet trouvé</h3>
              <p className="pst-empty__sub">Essayez de modifier vos filtres</p>
            </div>
          ) : (
            <div className="pst-projects-grid">
              {displayedAll.map(p => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  onApply={() => setApplyModal(p)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {applyModal && (
        <div className="pst-modal-overlay" onClick={() => setApplyModal(null)}>
          <div className="pst-modal" onClick={e => e.stopPropagation()}>
            <div className="pst-modal__header">
              <div>
                <h2 className="pst-modal__title">Postuler au projet</h2>
                <p className="pst-modal__sub">Envoyez votre meilleure proposition</p>
              </div>
              <button className="pst-modal__close" onClick={() => setApplyModal(null)}>✕</button>
            </div>

            <div className="pst-modal__project-preview">
              <div className="pst-modal__project-cat">{applyModal.category}</div>
              <div className="pst-modal__project-title">{applyModal.title}</div>
              <div className="pst-modal__project-info">
                <span>💰 Budget : <strong>{applyModal.budget} DT</strong></span>
                {applyModal.deadline && (
                  <span>📅 Deadline : {new Date(applyModal.deadline).toLocaleDateString('fr-FR')}</span>
                )}
              </div>
            </div>

            <div className="pst-modal__body">
              <div className="pst-modal__field">
                <label className="pst-modal__label">Votre prix proposé (DT) <span>*</span></label>
                <input
                  className="pst-modal__input"
                  type="number"
                  placeholder={`Suggestion : ${Math.round(applyModal.budget * 0.9)}`}
                  value={applyPrice}
                  onChange={e => setApplyPrice(e.target.value)}
                />
              </div>
              <div className="pst-modal__field">
                <label className="pst-modal__label">Message de motivation <span>*</span></label>
                <textarea
                  className="pst-modal__input pst-modal__textarea"
                  placeholder="Expliquez pourquoi vous êtes le candidat idéal, vos expériences similaires, votre approche…"
                  rows={5}
                  value={applyMsg}
                  onChange={e => setApplyMsg(e.target.value)}
                />
                <span className="pst-modal__hint">
                  {applyMsg.length}/500 caractères
                </span>
              </div>
            </div>

            <div className="pst-modal__actions">
              <button className="pst-btn-outline" onClick={() => setApplyModal(null)}>
                Annuler
              </button>
              <button
                className="pst-btn-primary"
                onClick={handleApply}
                disabled={!applyPrice || !applyMsg || applying}
              >
                {applying
                  ? <><span className="pst-btn-spinner" /> Envoi…</>
                  : '🚀 Envoyer ma proposal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project: p, onApply, aiScore, rank, isAi }) {
  const [expanded, setExpanded] = useState(false);

  const budgetNum = Number(p.budget);
  const scoreColor =
    aiScore >= 90 ? '#16a34a' :
    aiScore >= 75 ? '#1a56db' :
    aiScore >= 60 ? '#f59e0b' : '#94a3b8';

  return (
    <div className={`pst-card${isAi ? ' pst-card--ai' : ''}`}>
      {isAi && rank <= 3 && (
        <div className="pst-card__rank">
          {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
        </div>
      )}

      {aiScore != null && (
        <div className="pst-card__ai-score" style={{ '--score-color': scoreColor }}>
          <div className="pst-card__ai-score-circle">
            <svg viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke={scoreColor} strokeWidth="3"
                strokeDasharray={`${aiScore} 100`}
                strokeLinecap="round"
                transform="rotate(-90 18 18)"
              />
            </svg>
            <span className="pst-card__ai-score-val">{aiScore}%</span>
          </div>
          <span className="pst-card__ai-score-label">Match IA</span>
        </div>
      )}

      <div className="pst-card__header">
        <span className="pst-card__category">{p.category}</span>
        {p.duration && (
          <span className="pst-card__duration">⏱ {p.duration}</span>
        )}
      </div>

      <h3 className="pst-card__title">{p.title}</h3>

      {p.description && (
        <p className={`pst-card__desc${expanded ? ' pst-card__desc--expanded' : ''}`}>
          {p.description}
        </p>
      )}
      {p.description && p.description.length > 120 && (
        <button className="pst-card__expand" onClick={() => setExpanded(e => !e)}>
          {expanded ? 'Voir moins ↑' : 'Voir plus ↓'}
        </button>
      )}

      {p.skills && p.skills.length > 0 && (
        <div className="pst-card__skills">
          {p.skills.slice(0, 5).map(s => (
            <span key={s} className="pst-card__skill">{s}</span>
          ))}
          {p.skills.length > 5 && (
            <span className="pst-card__skill pst-card__skill--more">+{p.skills.length - 5}</span>
          )}
        </div>
      )}

      <div className="pst-card__footer">
        <div className="pst-card__budget">
          <span className="pst-card__budget-val">{budgetNum.toLocaleString('fr-FR')} DT</span>
          {p.deadline && (
            <span className="pst-card__deadline">
              📅 {new Date(p.deadline).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>
        <button className="pst-card__apply-btn" onClick={onApply}>
          Postuler →
        </button>
      </div>

      {isAi && p.aiReason && (
        <div className="pst-card__ai-reason">
          <span>✦</span>
          <span>{p.aiReason}</span>
        </div>
      )}
    </div>
  );
}