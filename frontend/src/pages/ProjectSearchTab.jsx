// ProjectSearchTab.jsx - Version complète avec les deux vues
import React, { useState, useEffect, useCallback } from 'react';
import './ProjectSearchTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Search: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>),
  Briefcase: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>),
  Clock: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>),
  Calendar: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>),
  Price: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>),
  Send: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>),
  X: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>),
  Filter: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" /></svg>),
  Star: ({ filled = false }) => (<svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>),
  Loading: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" /></circle></svg>),
  Alert: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><circle cx="12" cy="16" r="0.5" fill="currentColor" /></svg>),
  Refresh: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>),
  Sparkles: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" /><path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" /></svg>),
  User: () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>)
};

const CATEGORIES = ['Tous', 'Développement Web', 'Mobile', 'Data / IA', 'Design UI/UX', 'Backend', 'Marketing Digital', 'DevOps / Cloud', 'Cybersécurité'];
const BUDGETS = ['Tous', '< 1 000 DT', '1 000–3 000 DT', '3 000–6 000 DT', '> 6 000 DT'];
const DURATIONS = ['Tous', '< 1 mois', '1–3 mois', '3–6 mois', 'Long terme'];

function formatCurrency(amount) {
  return (amount || 0).toLocaleString('fr-FR') + ' DT';
}

export default function ProjectSearchTab({ freelanceProfile, onProposalSent }) {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('Tous');
  const [filterBudget, setFilterBudget] = useState('Tous');
  const [filterDur, setFilterDur] = useState('Tous');
  const [allProjects, setAllProjects] = useState([]);
  const [aiProjects, setAiProjects] = useState([]);
  const [loadingAll, setLoadingAll] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorAll, setErrorAll] = useState('');
  const [errorAi, setErrorAi] = useState('');
  const [applyModal, setApplyModal] = useState(null);
  const [applyPrice, setApplyPrice] = useState('');
  const [applyMsg, setApplyMsg] = useState('');
  const [applying, setApplying] = useState(false);
  const [activeView, setActiveView] = useState('all'); // ← 'all' par défaut pour voir tous les projets
  const [usingMockData, setUsingMockData] = useState(false);

  // Charger recommandations IA
  const fetchAiRecommendations = useCallback(async () => {
    if (!userId || !token) {
      setLoadingAi(false);
      return;
    }
    setLoadingAi(true);
    setErrorAi('');
    try {
      const res = await fetch(`${API_URL}/api/projects/recommendations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setAiProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Erreur recommandations:', err);
      setErrorAi('Impossible de charger les recommandations IA.');
      setAiProjects([]);
    } finally {
      setLoadingAi(false);
    }
  }, [userId, token]);

  // Charger tous les projets
  const fetchAllProjects = useCallback(async () => {
    if (!token) { setLoadingAll(false); return; }
    setLoadingAll(true);
    setErrorAll('');
    setUsingMockData(false);
    try {
      const params = new URLSearchParams();
      if (search && search.trim()) params.append('search', search.trim());
      if (filterCat !== 'Tous') params.append('category', filterCat);

      const url = `${API_URL}/api/projects/open?${params.toString()}`;
      console.log('Fetching projects from:', url);

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      let projects = [];
      if (Array.isArray(data)) projects = data;
      else if (data.projects && Array.isArray(data.projects)) projects = data.projects;
      else if (data.content && Array.isArray(data.content)) projects = data.content;
      else if (data.data && Array.isArray(data.data)) projects = data.data;

      setAllProjects(projects);
      setErrorAll('');
    } catch (err) {
      console.error('Erreur:', err);
      setErrorAll(`Erreur de chargement: ${err.message}`);
    } finally {
      setLoadingAll(false);
    }
  }, [token, search, filterCat]);

  useEffect(() => {
    fetchAiRecommendations();
  }, [fetchAiRecommendations]);

  useEffect(() => {
    const delay = setTimeout(() => fetchAllProjects(), 400);
    return () => clearTimeout(delay);
  }, [fetchAllProjects]);

  const handleApply = async () => {
    if (!applyPrice || !applyMsg) { alert('Veuillez remplir tous les champs'); return; }
    setApplying(true);
    try {
      const res = await fetch(`${API_URL}/api/proposals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          projectId: applyModal.id,
          freelanceId: Number(userId),
          price: Number(applyPrice),
          message: applyMsg,
        }),
      });
      const data = await res.json();
      if (!res.ok) { alert(data.message || 'Erreur'); return; }
      if (onProposalSent) {
        onProposalSent({
          id: data.proposalId,
          project: applyModal.title,
          projectId: applyModal.id,
          client: applyModal.clientName || 'Client',
          price: Number(applyPrice),
          message: applyMsg,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        });
      }
      setApplyModal(null);
      setApplyPrice('');
      setApplyMsg('');
      alert('Candidature envoyée avec succès !');
    } catch (err) {
      console.error(err);
      alert('Erreur réseau. Réessayez.');
    } finally {
      setApplying(false);
    }
  };

  const applyFilters = (projects) => {
    let filtered = [...projects];
    filtered = filtered.filter(p => {
      const budget = Number(p.budget);
      if (filterBudget === 'Tous') return true;
      if (filterBudget === '< 1 000 DT') return budget < 1000;
      if (filterBudget === '1 000–3 000 DT') return budget >= 1000 && budget <= 3000;
      if (filterBudget === '3 000–6 000 DT') return budget > 3000 && budget <= 6000;
      if (filterBudget === '> 6 000 DT') return budget > 6000;
      return true;
    });
    filtered = filtered.filter(p => {
      if (filterDur === 'Tous') return true;
      const dur = p.duration || '';
      return dur.includes(filterDur.replace('Tous', '').trim());
    });
    if (search.trim()) {
      const s = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.title?.toLowerCase().includes(s) ||
        p.description?.toLowerCase().includes(s) ||
        p.category?.toLowerCase().includes(s)
      );
    }
    return filtered;
  };

  const displayedAll = applyFilters(allProjects);

  return (
    <div className="pst-wrapper">
      <div className="pst-hero">
        <div className="pst-hero__content">
          <h1 className="pst-hero__title">Trouvez votre prochain <span>projet</span></h1>
          <p className="pst-hero__sub">Notre IA analyse votre profil et vous propose les missions les plus adaptées</p>
          <div className="pst-search-bar">
            <span className="pst-search-bar__icon"><Icons.Search /></span>
            <input className="pst-search-bar__input" placeholder="Rechercher par titre, compétence..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="pst-search-bar__clear" onClick={() => setSearch('')}><Icons.X /></button>}
          </div>
        </div>
      </div>

      <div className="pst-filters">
        <div className="pst-filter-group">
          <label className="pst-filter-label"><Icons.Filter /> Catégorie</label>
          <div className="pst-chips">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setFilterCat(cat)} className={`pst-chip ${filterCat === cat ? 'pst-chip--active' : ''}`}>{cat}</button>
            ))}
          </div>
        </div>
        <div className="pst-filter-row">
          <div className="pst-filter-group">
            <label className="pst-filter-label"><Icons.Price /> Budget</label>
            <div className="pst-chips">
              {BUDGETS.map(b => (<button key={b} onClick={() => setFilterBudget(b)} className={`pst-chip ${filterBudget === b ? 'pst-chip--active' : ''}`}>{b}</button>))}
            </div>
          </div>
          <div className="pst-filter-group">
            <label className="pst-filter-label"><Icons.Clock /> Durée</label>
            <div className="pst-chips">
              {DURATIONS.map(d => (<button key={d} onClick={() => setFilterDur(d)} className={`pst-chip ${filterDur === d ? 'pst-chip--active' : ''}`}>{d}</button>))}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== BOUTONS POUR CHANGER DE VUE ==================== */}
      <div className="pst-view-toggle">
        <button
          className={`pst-view-btn ${activeView === 'all' ? 'pst-view-btn--active' : ''}`}
          onClick={() => setActiveView('all')}
        >
          <Icons.Search />
          Tous les projets
          <span className="pst-view-count">{displayedAll.length}</span>
        </button>
        <button
          className={`pst-view-btn ${activeView === 'ai' ? 'pst-view-btn--active' : ''}`}
          onClick={() => setActiveView('ai')}
        >
          <Icons.Sparkles />
          Recommandés par IA
          <span className="pst-view-count">{aiProjects.length}</span>
        </button>
      </div>

      {/* ==================== VUE : TOUS LES PROJETS ==================== */}
      {activeView === 'all' && (
        <div className="pst-section">
          <div className="pst-section__header">
            <h2 className="pst-section__title">{search ? `Résultats pour "${search}"` : 'Tous les projets disponibles'}</h2>
          </div>

          {loadingAll ? (
            <div className="pst-loading"><Icons.Loading /><span>Chargement des projets...</span></div>
          ) : errorAll ? (
            <div className="pst-error"><Icons.Alert /><div>{errorAll}</div></div>
          ) : displayedAll.length === 0 ? (
            <div className="pst-empty"><Icons.Briefcase /><h3>Aucun projet trouvé</h3><p>Essayez de modifier vos filtres</p></div>
          ) : (
            <div className="pst-projects-grid">
              {displayedAll.map(p => (
                <div key={p.id} className="pst-card">
                  <div className="pst-card__header">
                    <span className="pst-card__category">{p.category}</span>
                    {p.duration && <span className="pst-card__duration"><Icons.Clock /> {p.duration}</span>}
                  </div>
                  <h3 className="pst-card__title">{p.title}</h3>
                  {p.description && <p className="pst-card__desc">{p.description.substring(0, 100)}...</p>}
                  <div className="pst-card__footer">
                    <div className="pst-card__budget">
                      <span className="pst-card__budget-val"><Icons.Price /> {formatCurrency(p.budget)}</span>
                    </div>
                    <button className="pst-card__apply-btn" onClick={() => setApplyModal(p)}>Postuler <Icons.Send /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== VUE : RECOMMANDATIONS IA ==================== */}
      {activeView === 'ai' && (
        <div className="pst-section">
          <div className="pst-section__header">
            <h2 className="pst-section__title">
              <Icons.Sparkles /> Projets recommandés pour vous
            </h2>
          </div>

          {loadingAi ? (
            <div className="pst-loading"><Icons.Loading /><span>L'IA analyse votre profil...</span></div>
          ) : errorAi ? (
            <div className="pst-error"><Icons.Alert /><div>{errorAi}</div></div>
          ) : aiProjects.length === 0 ? (
            <div className="pst-empty">
              <Icons.Sparkles />
              <h3>Aucune recommandation IA</h3>
              <p>Complétez votre profil (compétences, domaine, TJM) pour recevoir des recommandations personnalisées</p>
            </div>
          ) : (
            <div className="pst-projects-grid">
              {aiProjects.map((p, idx) => (
                <div key={p.id} className="pst-card pst-card--ai">
                  <div className="pst-card__rank">#{idx + 1}</div>
                  <div className="pst-card__header">
                    <span className="pst-card__category">{p.category}</span>
                    {p.duration && <span className="pst-card__duration"><Icons.Clock /> {p.duration}</span>}
                  </div>
                  <h3 className="pst-card__title">{p.title}</h3>
                  {p.description && <p className="pst-card__desc">{p.description.substring(0, 100)}...</p>}
                  <div className="pst-card__footer">
                    <div className="pst-card__budget">
                      <span className="pst-card__budget-val"><Icons.Price /> {formatCurrency(p.budget)}</span>
                    </div>
                    <button className="pst-card__apply-btn" onClick={() => setApplyModal(p)}>Postuler <Icons.Send /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal de candidature */}
      {applyModal && (
        <div className="pst-modal-overlay" onClick={() => setApplyModal(null)}>
          <div className="pst-modal" onClick={e => e.stopPropagation()}>
            <div className="pst-modal__header">
              <div><h2 className="pst-modal__title">Postuler au projet</h2><p className="pst-modal__sub">Envoyez votre meilleure proposition</p></div>
              <button className="pst-modal__close" onClick={() => setApplyModal(null)}><Icons.X /></button>
            </div>
            <div className="pst-modal__project-preview">
              <div className="pst-modal__project-cat">{applyModal.category}</div>
              <div className="pst-modal__project-title">{applyModal.title}</div>
              <div className="pst-modal__project-info"><span><Icons.Price /> Budget : <strong>{formatCurrency(applyModal.budget)}</strong></span></div>
            </div>
            <div className="pst-modal__body">
              <div className="pst-modal__field">
                <label className="pst-modal__label">Votre prix proposé (DT) <span>*</span></label>
                <input className="pst-modal__input" type="number" placeholder={`Suggestion : ${Math.round(applyModal.budget * 0.9)}`} value={applyPrice} onChange={e => setApplyPrice(e.target.value)} />
              </div>
              <div className="pst-modal__field">
                <label className="pst-modal__label">Message de motivation <span>*</span></label>
                <textarea className="pst-modal__input pst-modal__textarea" rows={4} placeholder="Expliquez pourquoi vous êtes le candidat idéal..." value={applyMsg} onChange={e => setApplyMsg(e.target.value)} />
              </div>
            </div>
            <div className="pst-modal__actions">
              <button className="pst-btn-outline" onClick={() => setApplyModal(null)}>Annuler</button>
              <button className="pst-btn-primary" onClick={handleApply} disabled={!applyPrice || !applyMsg || applying}>{applying ? <Icons.Loading /> : <><Icons.Send /> Envoyer</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}