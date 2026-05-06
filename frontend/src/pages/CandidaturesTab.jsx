// CandidaturesTab.jsx - Version complète pour le dashboard client
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './CandidaturesTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const STATUS_STYLES = {
  PENDING:  { bg: '#fef3c7', color: '#d97706', label: 'En attente', icon: '⏳' },
  ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée',   icon: '✅' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée',    icon: '❌' },
};

const PROJECT_STATUS = {
  OUVERT:   { dot: '#16a34a', label: 'Ouvert', icon: '🟢' },
  EN_COURS: { dot: '#1a56db', label: 'En cours', icon: '🔵' },
  EN_REVUE: { dot: '#7c3aed', label: 'En revue', icon: '🟣' },
  TERMINE:  { dot: '#94a3b8', label: 'Terminé', icon: '⚪' },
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
      setSuccessMsg('✅ Candidature acceptée avec succès !');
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
      setSuccessMsg('❌ Candidature refusée');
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
      setSuccessMsg('🔄 Candidature remise en attente');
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
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="candidatures-toast candidatures-toast--error">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Header */}
      <div className="candidatures-header">
        <div>
          <h1 className="candidatures-header__title">
            <svg className="candidatures-header__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              <path d="M12 11v6" />
              <path d="M9 14h6" />
            </svg>
            Candidatures reçues
          </h1>
          <p className="candidatures-header__sub">
            Gérez les propositions de vos freelances pour chaque projet
          </p>
        </div>
        <div className="candidatures-stats">
          <div className="candidatures-stat candidatures-stat--pending">
            <span className="candidatures-stat__icon">⏳</span>
            <div>
              <div className="candidatures-stat__value">{pendingCount}</div>
              <div className="candidatures-stat__label">En attente</div>
            </div>
          </div>
          <div className="candidatures-stat candidatures-stat--accepted">
            <span className="candidatures-stat__icon">✅</span>
            <div>
              <div className="candidatures-stat__value">{acceptedCount}</div>
              <div className="candidatures-stat__label">Acceptées</div>
            </div>
          </div>
        </div>
      </div>

      {/* Layout principal */}
      <div className="candidatures-layout">

        {/* Sidebar projets */}
        <aside className="candidatures-sidebar">
          <div className="candidatures-sidebar__title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
            Mes projets
          </div>

          {loadingProj ? (
            <div className="candidatures-loading-sm">
              <div className="candidatures-spinner-sm" />
              <span>Chargement...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="candidatures-empty-sm">
              <span>📭</span>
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
                      <span>💰 {project.budget} DT</span>
                      <span>📁 {project.category}</span>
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
              <div className="candidatures-empty__icon">📂</div>
              <h3 className="candidatures-empty__title">Sélectionnez un projet</h3>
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
              {/* Bannière projet */}
              <div className="candidatures-project-banner">
                <div className="candidatures-project-banner__info">
                  <div className="candidatures-project-banner__category">
                    {selectedProj.category}
                  </div>
                  <h2 className="candidatures-project-banner__title">
                    {selectedProj.title}
                  </h2>
                  <div className="candidatures-project-banner__meta">
                    <span>💰 {selectedProj.budget} DT</span>
                    {selectedProj.deadline && (
                      <span>📅 {new Date(selectedProj.deadline).toLocaleDateString('fr-FR')}</span>
                    )}
                    {selectedProj.duration && (
                      <span>⏱️ {selectedProj.duration}</span>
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
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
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
                      {status === 'Tous' && '📋 Tous'}
                      {status === 'PENDING' && '⏳ En attente'}
                      {status === 'ACCEPTED' && '✅ Acceptées'}
                      {status === 'REJECTED' && '❌ Refusées'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Liste des candidatures */}
              {loadingProp ? (
                <div className="candidatures-loading">
                  <div className="candidatures-spinner" />
                  <span>Chargement des candidatures...</span>
                </div>
              ) : filteredProposals.length === 0 ? (
                <div className="candidatures-empty candidatures-empty--inline">
                  <div className="candidatures-empty__icon">📭</div>
                  <h3 className="candidatures-empty__title">Aucune candidature</h3>
                  <p className="candidatures-empty__sub">
                    {proposals.length === 0
                      ? 'Aucun freelance n\'a encore postulé à ce projet'
                      : 'Aucune candidature ne correspond à vos filtres'}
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
              💰 {proposal.price?.toLocaleString('fr-FR')} DT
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
            🕐 {proposal.createdAt
              ? new Date(proposal.createdAt).toLocaleString('fr-FR', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : 'Récemment'}
          </div>
        </div>

        {/* Partie droite - Actions */}
        <div className="candidatures-card__right">
          <span className="candidatures-status" style={{ backgroundColor: status.bg, color: status.color }}>
            {status.icon} {status.label}
          </span>

          <div className="candidatures-actions">
            <button
              className="candidatures-btn candidatures-btn--chat"
              onClick={onChat}
              disabled={isLoading}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              Chat
            </button>

            {proposal.status === 'PENDING' && (
              <>
                <button
                  className="candidatures-btn candidatures-btn--accept"
                  onClick={onAccept}
                  disabled={isLoading}
                >
                  {isLoading ? '⏳' : '✅ Accepter'}
                </button>
                <button
                  className="candidatures-btn candidatures-btn--reject"
                  onClick={onReject}
                  disabled={isLoading}
                >
                  {isLoading ? '⏳' : '❌ Refuser'}
                </button>
              </>
            )}

            {proposal.status === 'ACCEPTED' && (
              <button
                className="candidatures-btn candidatures-btn--reject-sm"
                onClick={onReject}
                disabled={isLoading}
              >
                Annuler
              </button>
            )}

            {proposal.status === 'REJECTED' && (
              <button
                className="candidatures-btn candidatures-btn--reconsider"
                onClick={onReconsider}
                disabled={isLoading}
              >
                🔄 Reconsidérer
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
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Retour
        </button>
        <div className="candidatures-chat__peer">
          <div className="candidatures-chat__avatar" style={{ backgroundColor: avatarColor }}>
            {initials}
          </div>
          <div>
            <div className="candidatures-chat__peer-name">{freelanceName}</div>
            <div className="candidatures-chat__peer-project">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="12" height="12">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              {project.title}
            </div>
          </div>
        </div>
      </div>

      <div className="candidatures-chat__messages">
        {loading ? (
          <div className="candidatures-chat__loading">
            <div className="candidatures-spinner" />
            <span>Chargement des messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="candidatures-chat__empty">
            <div className="candidatures-chat__empty-icon">👋</div>
            <p>Démarrez la conversation avec {freelanceName}</p>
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
                      : 'À l\'instant'}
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
            placeholder={`Message à ${freelanceName}... (Entrée pour envoyer)`}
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
            {sending ? '⏳' : '➤'}
          </button>
        </div>
        <p className="candidatures-chat__hint">
          Entrée pour envoyer · Shift+Entrée pour nouvelle ligne
        </p>
      </div>
    </div>
  );
}