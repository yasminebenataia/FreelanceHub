// CandidaturesTab.jsx - Version modifiée sans emojis et avec icônes SVG harmonisées
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './CandidaturesTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Folder: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="18" height="18">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Chat: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Back: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="12" height="12">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  DollarSign: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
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
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </circle>
    </svg>
  )
};

const STATUS_STYLES = {
  PENDING:  { bg: '#fef3c7', color: '#d97706', label: 'En attente' },
  ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptee' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusee' },
};

const PROJECT_STATUS = {
  OUVERT:   { dot: '#16a34a', label: 'Ouvert' },
  EN_COURS: { dot: '#1a56db', label: 'En cours' },
  EN_REVUE: { dot: '#7c3aed', label: 'En revue' },
  TERMINE:  { dot: '#94a3b8', label: 'Termine' },
};

export default function CandidaturesTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  // États
  const [projects, setProjects] = useState([]);
  const [selectedProj, setSelectedProj] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loadingProj, setLoadingProj] = useState(true);
  const [loadingProp, setLoadingProp] = useState(false);
  const [chatOpen, setChatOpen] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tous');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Charger projets du client
  const fetchProjects = useCallback(async () => {
    setLoadingProj(true);
    try {
      const res = await fetch(`${API_URL}/api/projects/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
      if (data.length > 0 && !selectedProj) {
        setSelectedProj(data[0]);
      }
    } catch (err) {
      console.error('Erreur chargement projets:', err);
      setErrorMsg('Impossible de charger vos projets');
    } finally {
      setLoadingProj(false);
    }
  }, [userId, token, selectedProj]);

  // Charger candidatures d'un projet
  const fetchProposals = useCallback(async (projectId) => {
    if (!projectId) return;
    setLoadingProp(true);
    try {
      const res = await fetch(`${API_URL}/api/proposals/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProposals(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Erreur chargement candidatures:', err);
      setProposals([]);
    } finally {
      setLoadingProp(false);
    }
  }, [token]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (selectedProj) {
      fetchProposals(selectedProj.id);
    }
  }, [selectedProj, fetchProposals]);

  // Accepter une candidature
  const handleAccept = async (proposalId) => {
    setUpdatingId(proposalId);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/api/proposals/${proposalId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'ACCEPTED' }),
      });
      if (!res.ok) throw new Error();

      setProposals(prev =>
        prev.map(p => p.id === proposalId ? { ...p, status: 'ACCEPTED' } : p)
      );
      setSuccessMsg('Candidature acceptee avec succes');
      setTimeout(() => setSuccessMsg(''), 3000);

      // Rafraîchir les projets pour mettre à jour le statut
      fetchProjects();
    } catch {
      setErrorMsg('Erreur lors de l\'acceptation');
    } finally {
      setUpdatingId(null);
    }
  };

  // Refuser une candidature
  const handleReject = async (proposalId) => {
    setUpdatingId(proposalId);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/api/proposals/${proposalId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'REJECTED' }),
      });
      if (!res.ok) throw new Error();

      setProposals(prev =>
        prev.map(p => p.id === proposalId ? { ...p, status: 'REJECTED' } : p)
      );
      setSuccessMsg('Candidature refusee');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      setErrorMsg('Erreur lors du refus');
    } finally {
      setUpdatingId(null);
    }
  };

  // Reconsidérer une candidature refusée
  const handleReconsider = async (proposalId) => {
    setUpdatingId(proposalId);
    try {
      const res = await fetch(`${API_URL}/api/proposals/${proposalId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'PENDING' }),
      });
      if (!res.ok) throw new Error();

      setProposals(prev =>
        prev.map(p => p.id === proposalId ? { ...p, status: 'PENDING' } : p)
      );
      setSuccessMsg('Candidature remise en attente');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      setErrorMsg('Erreur lors de la reconsideration');
    } finally {
      setUpdatingId(null);
    }
  };

  // Filtrer les candidatures
  const filteredProposals = proposals.filter(p => {
    const matchSearch = (p.freelanceName || '')
      .toLowerCase()
      .includes(search.toLowerCase()) ||
      (p.message || '')
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchStatus = filterStatus === 'Tous' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const pendingCount = proposals.filter(p => p.status === 'PENDING').length;
  const acceptedCount = proposals.filter(p => p.status === 'ACCEPTED').length;

  // Get project status style
  const getProjectStatus = (status) => {
    return PROJECT_STATUS[status] || PROJECT_STATUS['OUVERT'];
  };

  return (
    <div className="candidatures-tab">
      {/* Messages de succès/erreur */}
      {successMsg && (
        <div className="candidatures-toast candidatures-toast--success">
          <Icons.Check />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="candidatures-toast candidatures-toast--error">
          <Icons.X />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="candidatures-header">
        <div>
          <h1 className="candidatures-header__title">
            <Icons.Folder />
            Candidatures recues
          </h1>
          <p className="candidatures-header__sub">
            Gerez les propositions de vos freelances pour chaque projet
          </p>
        </div>
        <div className="candidatures-stats">
          <div className="candidatures-stat candidatures-stat--pending">
            <span className="candidatures-stat__icon">
              <Icons.Clock />
            </span>
            <div>
              <div className="candidatures-stat__value">{pendingCount}</div>
              <div className="candidatures-stat__label">En attente</div>
            </div>
          </div>
          <div className="candidatures-stat candidatures-stat--accepted">
            <span className="candidatures-stat__icon">
              <Icons.Check />
            </span>
            <div>
              <div className="candidatures-stat__value">{acceptedCount}</div>
              <div className="candidatures-stat__label">Acceptees</div>
            </div>
          </div>
        </div>
      </div>

      {/* Layout principal */}
      <div className="candidatures-layout">

        {/* Sidebar projets */}
        <aside className="candidatures-sidebar">
          <div className="candidatures-sidebar__title">
            <Icons.Briefcase />
            Mes projets
          </div>

          {loadingProj ? (
            <div className="candidatures-loading-sm">
              <div className="candidatures-spinner-sm" />
              <span>Chargement...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="candidatures-empty-sm">
              <Icons.Inbox />
              <p>Aucun projet</p>
            </div>
          ) : (
            <div className="candidatures-project-list">
              {projects.map(project => {
                const isSelected = selectedProj?.id === project.id;
                const statusStyle = getProjectStatus(project.status);
                return (
                  <button
                    key={project.id}
                    className={`candidatures-project-item ${isSelected ? 'candidatures-project-item--active' : ''}`}
                    onClick={() => {
                      setSelectedProj(project);
                      setChatOpen(null);
                      setSearch('');
                      setFilterStatus('Tous');
                    }}
                  >
                    <div className="candidatures-project-item__header">
                      <span className="candidatures-project-item__title">{project.title}</span>
                      <span
                        className="candidatures-project-item__dot"
                        style={{ backgroundColor: statusStyle.dot }}
                        title={statusStyle.label}
                      />
                    </div>
                    <div className="candidatures-project-item__meta">
                      <span>
                        <Icons.DollarSign /> {project.budget} DT
                      </span>
                      <span>
                        <Icons.Briefcase /> {project.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Contenu principal */}
        <main className="candidatures-main">
          {!selectedProj ? (
            <div className="candidatures-empty">
              <div className="candidatures-empty__icon">
                <Icons.Folder />
              </div>
              <h3 className="candidatures-empty__title">Selectionnez un projet</h3>
              <p className="candidatures-empty__sub">
                Cliquez sur un projet dans la liste de gauche pour voir ses candidatures
              </p>
            </div>
          ) : chatOpen ? (
            <ChatView
              proposal={chatOpen}
              project={selectedProj}
              token={token}
              onClose={() => setChatOpen(null)}
              onRefresh={() => fetchProposals(selectedProj.id)}
            />
          ) : (
            <>
              {/* Banniere projet */}
              <div className="candidatures-project-banner">
                <div className="candidatures-project-banner__info">
                  <div className="candidatures-project-banner__category">
                    {selectedProj.category}
                  </div>
                  <h2 className="candidatures-project-banner__title">
                    {selectedProj.title}
                  </h2>
                  <div className="candidatures-project-banner__meta">
                    <span><Icons.DollarSign /> {selectedProj.budget} DT</span>
                    {selectedProj.deadline && (
                      <span><Icons.Calendar /> {new Date(selectedProj.deadline).toLocaleDateString('fr-FR')}</span>
                    )}
                    {selectedProj.duration && (
                      <span><Icons.Clock /> {selectedProj.duration}</span>
                    )}
                  </div>
                </div>
                <div className="candidatures-project-banner__count">
                  <span className="candidatures-count-badge">{proposals.length}</span>
                  <span className="candidatures-count-label">candidature(s)</span>
                </div>
              </div>

              {/* Filtres */}
              <div className="candidatures-filters">
                <div className="candidatures-search">
                  <Icons.Search />
                  <input
                    type="text"
                    className="candidatures-search__input"
                    placeholder="Rechercher un freelance..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <div className="candidatures-filter-chips">
                  {['Tous', 'PENDING', 'ACCEPTED', 'REJECTED'].map(status => (
                    <button
                      key={status}
                      className={`candidatures-chip ${filterStatus === status ? 'candidatures-chip--active' : ''}`}
                      onClick={() => setFilterStatus(status)}
                    >
                      {status === 'Tous' && 'Tous'}
                      {status === 'PENDING' && 'En attente'}
                      {status === 'ACCEPTED' && 'Acceptees'}
                      {status === 'REJECTED' && 'Refusees'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Liste des candidatures */}
              {loadingProp ? (
                <div className="candidatures-loading">
                  <Icons.Loading />
                  <span>Chargement des candidatures...</span>
                </div>
              ) : filteredProposals.length === 0 ? (
                <div className="candidatures-empty candidatures-empty--inline">
                  <div className="candidatures-empty__icon">
                    <Icons.Inbox />
                  </div>
                  <h3 className="candidatures-empty__title">Aucune candidature</h3>
                  <p className="candidatures-empty__sub">
                    {proposals.length === 0
                      ? 'Aucun freelance n\'a encore postule a ce projet'
                      : 'Aucune candidature ne correspond a vos filtres'}
                  </p>
                </div>
              ) : (
                <div className="candidatures-list">
                  {filteredProposals.map((proposal, index) => (
                    <ProposalCard
                      key={proposal.id}
                      proposal={proposal}
                      rank={index + 1}
                      onAccept={() => handleAccept(proposal.id)}
                      onReject={() => handleReject(proposal.id)}
                      onReconsider={() => handleReconsider(proposal.id)}
                      onChat={() => setChatOpen(proposal)}
                      isLoading={updatingId === proposal.id}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

// Composant Carte de candidature
function ProposalCard({ proposal, rank, onAccept, onReject, onReconsider, onChat, isLoading }) {
  const [expanded, setExpanded] = useState(false);
  const status = STATUS_STYLES[proposal.status] || STATUS_STYLES.PENDING;

  const initials = (proposal.freelanceName || 'F')
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const avatarColors = ['#1a56db', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
  const avatarColor = avatarColors[(proposal.freelanceId || 0) % avatarColors.length];

  const showExpandButton = proposal.message && proposal.message.length > 120;

  return (
    <div className={`candidatures-card candidatures-card--${proposal.status.toLowerCase()}`}>
      <div className="candidatures-card__rank">#{rank}</div>

      <div className="candidatures-card__body">
        {/* Partie gauche - Freelance */}
        <div className="candidatures-card__left">
          <div className="candidatures-avatar" style={{ backgroundColor: avatarColor }}>
            {initials}
          </div>
          <div className="candidatures-freelance-info">
            <div className="candidatures-freelance-info__name">
              {proposal.freelanceName || `Freelance #${proposal.freelanceId}`}
            </div>
            <div className="candidatures-freelance-info__price">
              <Icons.DollarSign /> {proposal.price?.toLocaleString('fr-FR')} DT
            </div>
          </div>
        </div>

        {/* Partie centrale - Message */}
        <div className="candidatures-card__center">
          <div className={`candidatures-card__message ${expanded ? 'candidatures-card__message--expanded' : ''}`}>
            "{proposal.message || 'Aucun message fourni'}"
          </div>
          {showExpandButton && (
            <button className="candidatures-expand-btn" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Voir moins ↑' : 'Voir plus ↓'}
            </button>
          )}
          <div className="candidatures-card__date">
            <Icons.Clock /> {proposal.createdAt
              ? new Date(proposal.createdAt).toLocaleString('fr-FR', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : 'Recement'}
          </div>
        </div>

        {/* Partie droite - Actions */}
        <div className="candidatures-card__right">
          <span className="candidatures-status" style={{ backgroundColor: status.bg, color: status.color }}>
            {status.label}
          </span>

          <div className="candidatures-actions">
            <button
              className="candidatures-btn candidatures-btn--chat"
              onClick={onChat}
              disabled={isLoading}
            >
              <Icons.Chat />
              Chat
            </button>

            {proposal.status === 'PENDING' && (
              <>
                <button
                  className="candidatures-btn candidatures-btn--accept"
                  onClick={onAccept}
                  disabled={isLoading}
                >
                  <Icons.Check />
                  Accepter
                </button>
                <button
                  className="candidatures-btn candidatures-btn--reject"
                  onClick={onReject}
                  disabled={isLoading}
                >
                  <Icons.X />
                  Refuser
                </button>
              </>
            )}

            {proposal.status === 'ACCEPTED' && (
              <button
                className="candidatures-btn candidatures-btn--reject-sm"
                onClick={onReject}
                disabled={isLoading}
              >
                <Icons.X />
                Annuler
              </button>
            )}

            {proposal.status === 'REJECTED' && (
              <button
                className="candidatures-btn candidatures-btn--reconsider"
                onClick={onReconsider}
                disabled={isLoading}
              >
                <Icons.Check />
                Reconsiderer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Composant Chat View
function ChatView({ proposal, project, token, onClose, onRefresh }) {
  const userId = Number(localStorage.getItem('userId'));
  const freelanceId = proposal.freelanceId;
  const projectId = project.id;
  const freelanceName = proposal.freelanceName || 'Freelance';

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/messages/${userId}/${freelanceId}/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [userId, freelanceId, projectId, token]);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    const content = input.trim();
    setInput('');

    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderId: userId,
          receiverId: freelanceId,
          projectId,
          content,
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, data]);
    } catch {
      alert('Erreur lors de l\'envoi du message');
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const initials = freelanceName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarColors = ['#1a56db', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
  const avatarColor = avatarColors[(freelanceId || 0) % avatarColors.length];

  return (
    <div className="candidatures-chat">
      <div className="candidatures-chat__header">
        <button className="candidatures-chat__back" onClick={onClose}>
          <Icons.Back />
          Retour
        </button>
        <div className="candidatures-chat__peer">
          <div className="candidatures-chat__avatar" style={{ backgroundColor: avatarColor }}>
            {initials}
          </div>
          <div>
            <div className="candidatures-chat__peer-name">{freelanceName}</div>
            <div className="candidatures-chat__peer-project">
              <Icons.Briefcase />
              {project.title}
            </div>
          </div>
        </div>
      </div>

      <div className="candidatures-chat__messages">
        {loading ? (
          <div className="candidatures-chat__loading">
            <Icons.Loading />
            <span>Chargement des messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="candidatures-chat__empty">
            <div className="candidatures-chat__empty-icon">
              <Icons.Chat />
            </div>
            <p>Demarrez la conversation avec {freelanceName}</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = Number(msg.senderId) === userId;
            return (
              <div key={msg.id} className={`candidatures-msg candidatures-msg--${isMe ? 'client' : 'freelance'}`}>
                {!isMe && (
                  <div className="candidatures-msg__avatar" style={{ backgroundColor: avatarColor }}>
                    {initials}
                  </div>
                )}
                <div className="candidatures-msg__bubble">
                  <div className="candidatures-msg__text">{msg.content}</div>
                  <div className="candidatures-msg__time">
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : "A l'instant"}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="candidatures-chat__input">
        <div className="candidatures-chat__input-wrapper">
          <textarea
            className="candidatures-chat__textarea"
            placeholder={`Message a ${freelanceName}... (Entree pour envoyer)`}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button
            className="candidatures-chat__send"
            onClick={sendMessage}
            disabled={!input.trim() || sending}
          >
            <Icons.Send />
          </button>
        </div>
        <p className="candidatures-chat__hint">
          Entree pour envoyer · Shift+Entree pour nouvelle ligne
        </p>
      </div>
    </div>
  );
}