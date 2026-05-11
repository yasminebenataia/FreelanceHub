// FreelancerSearchTab.jsx - Version corrigée sans emojis, icônes SVG harmonisées, IA réelle
import React, { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="16" height="16">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Filter: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
    </svg>
  ),
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </svg>
  ),
  Users: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="12" height="12">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Mail: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 7L2 7" />
    </svg>
  ),
  DollarSign: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="12" height="12">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="12" height="12">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </circle>
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  ArrowRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="20" height="20">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
};

const DOMAINS = ['Tous', 'Développement Web', 'Mobile', 'Data / IA',
                 'Design UI/UX', 'DevOps / Cloud', 'Cybersécurité', 'Autre'];

// Fonction helper pour formater les dates
function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function FreelancerSearchTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [search, setSearch] = useState('');
  const [filterDomain, setFilterDomain] = useState('Tous');
  const [allFreelancers, setAllFreelancers] = useState([]);
  const [aiFreelancers, setAiFreelancers] = useState([]);
  const [loadingAll, setLoadingAll] = useState(false);
  const [loadingAi, setLoadingAi] = useState(true);
  const [activeView, setActiveView] = useState('ai');
  const [errorAll, setErrorAll] = useState('');
  const [errorAi, setErrorAi] = useState('');

  // Invitation states
  const [inviteModal, setInviteModal] = useState(null);
  const [myProjects, setMyProjects] = useState([]);
  const [selectedProj, setSelectedProj] = useState('');
  const [inviteMsg, setInviteMsg] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [inviteError, setInviteError] = useState('');

  const fetchAiRecommendations = useCallback(async () => {
    if (!userId || !token) {
      setLoadingAi(false);
      return;
    }

    setLoadingAi(true);
    setErrorAi('');

    try {
      // ✅ Appel au bon endpoint avec userId (client)
      const res = await fetch(`${API_URL}/api/profile/freelancers/recommendations/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      console.log('📡 Réponse API recommandations:', res.status);

      if (!res.ok) {
        if (res.status === 401) throw new Error('Session expirée');
        if (res.status === 404) throw new Error('Service IA non disponible');
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      console.log('📊 Données IA reçues:', data);

      // ✅ Vérifier que data est un tableau
      if (Array.isArray(data)) {
        if (data.length === 0) {
          setErrorAi('Aucune recommandation IA disponible. Créez un projet pour obtenir des suggestions personnalisées.');
        }
        setAiFreelancers(data);
      } else {
        console.warn('⚠️ Format de données inattendu:', data);
        setAiFreelancers([]);
        setErrorAi('Le service IA a retourné un format inattendu');
      }

    } catch (err) {
      console.error('❌ Erreur détaillée recommandations IA:', err);
      setErrorAi(err.message === 'Session expirée'
        ? 'Votre session a expiré. Veuillez vous reconnecter.'
        : 'Service IA temporairement indisponible. Réessayez plus tard.');
      setAiFreelancers([]);
    } finally {
      setLoadingAi(false);
    }
  }, [userId, token]);

  // Charger tous les freelances avec filtres
  const fetchAllFreelancers = useCallback(async () => {
    if (!token) {
      setLoadingAll(false);
      return;
    }
    setLoadingAll(true);
    setErrorAll('');
    try {
      const params = new URLSearchParams();
      if (search && search.trim()) params.append('search', search.trim());
      if (filterDomain !== 'Tous') params.append('domain', filterDomain);

      const url = `${API_URL}/api/profile/freelancers?${params.toString()}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      setAllFreelancers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Erreur chargement freelances:', err);
      setErrorAll('Erreur de chargement des freelances');
      setAllFreelancers([]);
    } finally {
      setLoadingAll(false);
    }
  }, [token, search, filterDomain]);

  // Charger les projets du client pour l'invitation
  const fetchMyProjects = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const res = await fetch(`${API_URL}/api/projects/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const open = Array.isArray(data) ? data.filter(p => p.status === 'OUVERT') : [];
      setMyProjects(open);
      if (open.length > 0) setSelectedProj(open[0].id);
    } catch (err) {
      console.error('Erreur chargement projets:', err);
      setMyProjects([]);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchAiRecommendations();
    fetchMyProjects();
  }, [fetchAiRecommendations, fetchMyProjects]);

  useEffect(() => {
    const delay = setTimeout(() => fetchAllFreelancers(), 400);
    return () => clearTimeout(delay);
  }, [fetchAllFreelancers]);

  // Envoyer une invitation
  const handleInvite = async () => {
    if (!selectedProj) {
      setInviteError('Veuillez sélectionner un projet');
      return;
    }
    setInviting(true);
    setInviteError('');
    try {
      const res = await fetch(`${API_URL}/api/invitations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clientId: Number(userId),
          freelanceId: inviteModal.userId || inviteModal.id,
          projectId: Number(selectedProj),
          message: inviteMsg,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erreur lors de l\'envoi');

      setInviteSuccess(`Invitation envoyée à ${inviteModal.firstName} ${inviteModal.lastName}`);
      setInviteModal(null);
      setInviteMsg('');
      setTimeout(() => setInviteSuccess(''), 4000);
    } catch (err) {
      setInviteError(err.message || 'Erreur lors de l\'envoi de l\'invitation');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="cd-page">
      {/* Toast de succès */}
      {inviteSuccess && (
        <div className="cd-toast cd-toast--success">
          <Icons.Check />
          <span>{inviteSuccess}</span>
        </div>
      )}

      {/* Header */}
      <div className="cd-welcome">
        <div>
          <h1 className="cd-welcome__title">
            <Icons.Users />
            Freelances disponibles
          </h1>
          <p className="cd-welcome__sub">Trouvez le talent idéal pour votre projet</p>
        </div>
      </div>

      {/* Search bar */}
      <div className="cd-card cd-card--full" style={{ marginBottom: '1.25rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="cd-search" style={{ flex: 1, minWidth: 250 }}>
            <Icons.Search />
            <input
              className="cd-search__input"
              placeholder="Rechercher par nom, compétence, domaine..."
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveView('all'); }}
            />
            {search && (
              <button className="cd-search__clear" onClick={() => setSearch('')}>
                <Icons.X />
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {DOMAINS.map(d => (
              <button
                key={d}
                onClick={() => { setFilterDomain(d); setActiveView('all'); }}
                className={`cd-domain-chip ${filterDomain === d ? 'cd-domain-chip--active' : ''}`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* View toggle */}
      <div className="cd-view-toggle">
        <button
          className={`cd-view-toggle__btn ${activeView === 'ai' ? 'cd-view-toggle__btn--active' : ''}`}
          onClick={() => setActiveView('ai')}
        >
          <Icons.Sparkles />
          Recommandes par IA
          {aiFreelancers.length > 0 && (
            <span className="cd-view-toggle__count">{aiFreelancers.length}</span>
          )}
        </button>
        <button
          className={`cd-view-toggle__btn ${activeView === 'all' ? 'cd-view-toggle__btn--active' : ''}`}
          onClick={() => setActiveView('all')}
        >
          <Icons.Users />
          Tous les freelances
          {allFreelancers.length > 0 && (
            <span className="cd-view-toggle__count">{allFreelancers.length}</span>
          )}
        </button>
      </div>

      {/* Vue IA - Recommandations */}
      {activeView === 'ai' && (
        <div>
          <div className="cd-section-header">
            <h2 className="cd-section-header__title">
              <Icons.Sparkles /> Freelances recommandés par l'IA
            </h2>
            <p className="cd-section-header__subtitle">
              Basés sur vos projets et besoins actuels
            </p>
          </div>

          {loadingAi ? (
            <div className="cd-loading-state">
              <Icons.Loading />
              <span>L'IA analyse vos projets...</span>
            </div>
          ) : errorAi ? (
            <div className="cd-error-state">
              <Icons.X />
              <span>{errorAi}</span>
              <button className="cd-retry-btn" onClick={fetchAiRecommendations}>
                <Icons.Refresh /> Réessayer
              </button>
            </div>
          ) : aiFreelancers.length === 0 ? (
            <div className="cd-card cd-card--empty">
              <Icons.Inbox />
              <h3>Aucune recommandation IA</h3>
              <p>
                Complétez votre profil ou publiez un projet pour recevoir des recommandations personnalisées
              </p>
            </div>
          ) : (
            <div className="cd-freelancer-grid cd-freelancer-grid--wide">
              {aiFreelancers.map(f => (
                <FreelancerCard
                  key={f.id || f.userId}
                  freelancer={f}
                  isAi
                  onInvite={() => {
                    setInviteModal(f);
                    setInviteMsg('');
                    setInviteError('');
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Vue tous les freelances */}
      {activeView === 'all' && (
        <div>
          <div className="cd-section-header">
            <h2 className="cd-section-header__title">
              <Icons.Users /> Tous les freelances ({allFreelancers.length})
            </h2>
          </div>

          {loadingAll ? (
            <div className="cd-loading-state">
              <Icons.Loading />
              <span>Chargement des freelances...</span>
            </div>
          ) : errorAll ? (
            <div className="cd-error-state">
              <Icons.X />
              <span>{errorAll}</span>
              <button className="cd-retry-btn" onClick={fetchAllFreelancers}>
                <Icons.Refresh /> Réessayer
              </button>
            </div>
          ) : allFreelancers.length === 0 ? (
            <div className="cd-card cd-card--empty">
              <Icons.Inbox />
              <h3>Aucun freelance trouve</h3>
              <p>Essayez de modifier vos critères de recherche</p>
            </div>
          ) : (
            <div className="cd-freelancer-grid cd-freelancer-grid--wide">
              {allFreelancers.map(f => (
                <FreelancerCard
                  key={f.id || f.userId}
                  freelancer={f}
                  onInvite={() => {
                    setInviteModal(f);
                    setInviteMsg('');
                    setInviteError('');
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal d'invitation */}
      {inviteModal && (
        <div className="cd-modal-overlay" onClick={() => setInviteModal(null)}>
          <div className="cd-modal" onClick={e => e.stopPropagation()}>
            <div className="cd-modal__header">
              <div>
                <h2 className="cd-modal__title">Inviter un freelance</h2>
                <p className="cd-modal__subtitle">
                  Proposer un projet à <strong>{inviteModal.firstName} {inviteModal.lastName}</strong>
                </p>
              </div>
              <button className="cd-modal__close" onClick={() => setInviteModal(null)}>
                <Icons.X />
              </button>
            </div>

            {/* Info freelance */}
            <div className="cd-modal__freelance-info">
              <div className="cd-modal__freelance-avatar">
                {inviteModal.firstName?.charAt(0)}{inviteModal.lastName?.charAt(0)}
              </div>
              <div>
                <div className="cd-modal__freelance-name">
                  {inviteModal.firstName} {inviteModal.lastName}
                </div>
                <div className="cd-modal__freelance-details">
                  {inviteModal.mainDomain || 'Freelance'} · {inviteModal.tjm ? `${inviteModal.tjm} DT/j` : '—'}
                </div>
              </div>
            </div>

            {/* Choix du projet */}
            <div className="cd-modal__field">
              <label className="cd-modal__label">
                Choisir un projet <span>*</span>
              </label>
              {myProjects.length === 0 ? (
                <div className="cd-modal__warning">
                  <span>Vous n'avez aucun projet ouvert.</span>
                  <button onClick={() => setInviteModal(null)}>Creer un projet →</button>
                </div>
              ) : (
                <select
                  className="cd-modal__select"
                  value={selectedProj}
                  onChange={e => setSelectedProj(e.target.value)}
                >
                  {myProjects.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title} — {p.budget} DT
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Message */}
            <div className="cd-modal__field">
              <label className="cd-modal__label">Message (optionnel)</label>
              <textarea
                className="cd-modal__textarea"
                rows={4}
                value={inviteMsg}
                onChange={e => setInviteMsg(e.target.value)}
                placeholder={`Bonjour ${inviteModal.firstName}, j'ai un projet qui correspond à votre profil...`}
              />
            </div>

            {inviteError && (
              <div className="cd-modal__error">
                <Icons.X />
                <span>{inviteError}</span>
              </div>
            )}

            {/* Actions */}
            <div className="cd-modal__actions">
              <button className="cd-btn-outline" onClick={() => setInviteModal(null)}>
                Annuler
              </button>
              <button
                className="cd-btn-primary"
                onClick={handleInvite}
                disabled={inviting || myProjects.length === 0}
              >
                {inviting ? <Icons.Loading /> : <Icons.Send />}
                {inviting ? 'Envoi...' : 'Envoyer l\'invitation'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .cd-toast {
          position: fixed;
          top: 80px;
          right: 20px;
          z-index: 1000;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 20px;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 500;
          animation: slideInRight 0.3s ease;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        }
        .cd-toast--success {
          background: linear-gradient(135deg, #16a34a, #15803d);
          color: white;
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(100%); }
          to { opacity: 1; transform: translateX(0); }
        }
        .cd-welcome {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding: 0 0.5rem;
        }
        .cd-welcome__title {
          font-size: 1.6rem;
          font-weight: 800;
          color: #0f172a;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .cd-welcome__title svg {
          width: 28px;
          height: 28px;
          color: #d4af37;
        }
        .cd-welcome__sub {
          font-size: 0.85rem;
          color: #64748b;
          margin-top: 4px;
        }
        .cd-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
        }
        .cd-card--full {
          width: 100%;
        }
        .cd-search {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          padding: 0.6rem 1rem;
          transition: all 0.2s;
        }
        .cd-search:focus-within {
          border-color: #d4af37;
          box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
          background: white;
        }
        .cd-search__input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 0.85rem;
          background: transparent;
        }
        .cd-search__clear {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .cd-search__clear:hover {
          background: #f1f5f9;
        }
        .cd-domain-chip {
          padding: 5px 12px;
          border-radius: 100px;
          border: 1.5px solid #e2e8f0;
          background: white;
          color: #64748b;
          font-size: 0.78rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        .cd-domain-chip:hover {
          border-color: #1a56db;
          color: #1a56db;
        }
        .cd-domain-chip--active {
          background: #eff6ff;
          border-color: #1a56db;
          color: #1a56db;
        }
        .cd-view-toggle {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
          background: #f1f5f9;
          padding: 0.5rem;
          border-radius: 50px;
          width: fit-content;
        }
        .cd-view-toggle__btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 20px;
          border-radius: 40px;
          border: none;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          background: transparent;
          color: #64748b;
        }
        .cd-view-toggle__btn svg {
          width: 16px;
          height: 16px;
        }
        .cd-view-toggle__btn:hover {
          background: rgba(255,255,255,0.7);
          color: #1a56db;
        }
        .cd-view-toggle__btn--active {
          background: white;
          color: #1a56db;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .cd-view-toggle__count {
          background: #e2e8f0;
          padding: 2px 8px;
          border-radius: 40px;
          font-size: 0.7rem;
          font-weight: 600;
        }
        .cd-view-toggle__btn--active .cd-view-toggle__count {
          background: #1a56db;
          color: white;
        }
        .cd-section-header {
          margin-bottom: 1rem;
        }
        .cd-section-header__title {
          font-family: 'Inter', sans-serif;
          font-size: 1rem;
          font-weight: 700;
          color: #0f172a;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cd-section-header__subtitle {
          font-size: 0.8rem;
          color: #64748b;
          margin-top: 4px;
        }
        .cd-loading-state, .cd-error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 3rem;
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          color: #64748b;
        }
        .cd-loading-state svg, .cd-error-state svg {
          width: 32px;
          height: 32px;
        }
        .cd-retry-btn {
          margin-top: 8px;
          padding: 6px 16px;
          background: #eff6ff;
          color: #1a56db;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.75rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .cd-card--empty {
          text-align: center;
          padding: 3rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
        }
        .cd-card--empty svg {
          width: 56px;
          height: 56px;
          color: #cbd5e1;
        }
        .cd-card--empty h3 {
          font-size: 1rem;
          font-weight: 700;
          color: #0f172a;
        }
        .cd-card--empty p {
          font-size: 0.85rem;
          color: #94a3b8;
        }
        .cd-freelancer-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }
        @media (max-width: 1200px) {
          .cd-freelancer-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 900px) {
          .cd-freelancer-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .cd-freelancer-grid { grid-template-columns: 1fr; }
          .cd-view-toggle { width: 100%; justify-content: center; }
          .cd-view-toggle__btn { flex: 1; justify-content: center; }
        }
        .cd-freelancer-card {
          background: white;
          border-radius: 20px;
          padding: 1.25rem;
          border: 1px solid #e2e8f0;
          transition: all 0.3s;
          position: relative;
        }
        .cd-freelancer-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px -12px rgba(0,0,0,0.15);
          border-color: #d4af37;
        }
        .cd-freelancer-card__ai-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          background: linear-gradient(135deg, #1a56db, #7c3aed);
          color: white;
          font-size: 0.65rem;
          font-weight: 700;
          padding: 2px 10px;
          border-radius: 100px;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .cd-freelancer-card__avatar {
          width: 70px;
          height: 70px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1.2rem;
          margin-bottom: 0.75rem;
        }
        .cd-freelancer-card__name {
          font-size: 1rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 4px;
        }
        .cd-freelancer-card__role {
          font-size: 0.75rem;
          color: #64748b;
          margin-bottom: 8px;
        }
        .cd-freelancer-card__bio {
          font-size: 0.8rem;
          color: #64748b;
          line-height: 1.5;
          margin: 0.5rem 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .cd-freelancer-card__skills {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin: 0.5rem 0;
        }
        .cd-skill-tag {
          background: #eff6ff;
          color: #1a56db;
          padding: 3px 10px;
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 500;
        }
        .cd-freelancer-card__footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 0.75rem;
          padding-top: 0.75rem;
          border-top: 1px solid #e2e8f0;
        }
        .cd-freelancer-card__price {
          font-size: 1rem;
          font-weight: 800;
          color: #d4af37;
        }
        .cd-freelancer-card__price span {
          font-size: 0.7rem;
          font-weight: 400;
          color: #94a3b8;
        }
        .cd-invite-btn {
          padding: 6px 14px;
          background: #eff6ff;
          color: #1a56db;
          border: none;
          border-radius: 8px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cd-invite-btn svg {
          width: 14px;
          height: 14px;
        }
        .cd-invite-btn:hover {
          background: #1a56db;
          color: white;
          transform: translateY(-1px);
        }
        .cd-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(4px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }
        .cd-modal {
          background: white;
          border-radius: 24px;
          width: 100%;
          max-width: 520px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
        }
        .cd-modal__header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 1.5rem;
          border-bottom: 1px solid #e2e8f0;
        }
        .cd-modal__title {
          font-size: 1.2rem;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 4px;
        }
        .cd-modal__subtitle {
          font-size: 0.8rem;
          color: #64748b;
        }
        .cd-modal__close {
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          border-radius: 8px;
          transition: all 0.2s;
          color: #94a3b8;
        }
        .cd-modal__close:hover {
          background: #f1f5f9;
        }
        .cd-modal__freelance-info {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 1.5rem;
          padding: 1rem;
          background: #f8fafc;
          border-radius: 12px;
        }
        .cd-modal__freelance-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, #1a56db, #7c3aed);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1rem;
        }
        .cd-modal__freelance-name {
          font-weight: 700;
          color: #0f172a;
        }
        .cd-modal__freelance-details {
          font-size: 0.75rem;
          color: #64748b;
          margin-top: 2px;
        }
        .cd-modal__field {
          margin: 0 1.5rem 1.25rem;
        }
        .cd-modal__label {
          display: block;
          font-size: 0.8rem;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 6px;
        }
        .cd-modal__label span {
          color: #ef4444;
        }
        .cd-modal__select, .cd-modal__textarea {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-family: 'Inter', sans-serif;
          font-size: 0.85rem;
          outline: none;
          transition: all 0.2s;
        }
        .cd-modal__select:focus, .cd-modal__textarea:focus {
          border-color: #1a56db;
          box-shadow: 0 0 0 3px rgba(26,86,219,0.08);
        }
        .cd-modal__textarea {
          resize: vertical;
          min-height: 100px;
        }
        .cd-modal__warning {
          padding: 0.75rem 1rem;
          background: #fef3c7;
          border-radius: 8px;
          font-size: 0.8rem;
          color: #d97706;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .cd-modal__warning button {
          background: none;
          border: none;
          color: #1a56db;
          font-weight: 600;
          cursor: pointer;
        }
        .cd-modal__error {
          margin: 0 1.5rem 1rem;
          padding: 0.75rem 1rem;
          background: #fef2f2;
          border-radius: 8px;
          color: #dc2626;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cd-modal__actions {
          display: flex;
          gap: 0.75rem;
          padding: 1rem 1.5rem 1.5rem;
          border-top: 1px solid #e2e8f0;
          justify-content: flex-end;
        }
        .cd-btn-outline {
          padding: 0.6rem 1.2rem;
          background: transparent;
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          color: #64748b;
        }
        .cd-btn-outline:hover {
          border-color: #1a56db;
          color: #1a56db;
        }
        .cd-btn-primary {
          padding: 0.6rem 1.4rem;
          background: linear-gradient(135deg, #1a56db, #7c3aed);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .cd-btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(26,86,219,0.3);
        }
        .cd-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .cd-btn-primary svg {
          width: 16px;
          height: 16px;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .cd-btn-primary svg:first-child {
          animation: spin 0.8s linear infinite;
        }
      `}</style>
    </div>
  );
}

// Composant FreelancerCard
function FreelancerCard({ freelancer: f, isAi, onInvite }) {
  const initials = `${f.firstName?.charAt(0) || ''}${f.lastName?.charAt(0) || ''}`.toUpperCase();
  const colors = ['#1a56db', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
  const color = colors[(f.userId || f.id) % colors.length];

  return (
    <div className="cd-freelancer-card">
      {isAi && (
        <div className="cd-freelancer-card__ai-badge">
          <Icons.Sparkles /> IA Match
        </div>
      )}

      <div className="cd-freelancer-card__avatar" style={{ backgroundColor: color }}>
        {f.photoUrl ? (
          <img
            src={`${API_URL}${f.photoUrl}`}
            alt={f.firstName}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
            onError={e => { e.target.style.display = 'none'; e.target.parentElement.innerText = initials; }}
          />
        ) : initials}
      </div>

      <div className="cd-freelancer-card__name">
        {f.firstName} {f.lastName}
      </div>

      <div className="cd-freelancer-card__role">
        {f.mainDomain || 'Freelance'}
      </div>

      {f.bio && (
        <p className="cd-freelancer-card__bio">{f.bio}</p>
      )}

      <div className="cd-freelancer-card__skills">
        {(f.skills || []).slice(0, 3).map(s => (
          <span key={s} className="cd-skill-tag">{s}</span>
        ))}
        {(f.skills || []).length > 3 && (
          <span className="cd-skill-tag">+{f.skills.length - 3}</span>
        )}
      </div>

      <div className="cd-freelancer-card__footer">
        <div className="cd-freelancer-card__price">
          {f.tjm ? `${f.tjm}` : '—'} <span>DT/j</span>
        </div>
        <button className="cd-invite-btn" onClick={onInvite}>
          <Icons.Send /> Inviter
        </button>
      </div>
    </div>
  );
}