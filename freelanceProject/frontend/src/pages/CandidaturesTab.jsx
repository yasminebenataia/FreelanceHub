import React, { useState, useEffect, useCallback } from 'react';
import './CandidaturesTab.css';

const STATUS_STYLES = {
  PENDING:  { bg: '#fef3c7', color: '#d97706', label: 'En attente', icon: '⏳' },
  ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée',   icon: '✅' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée',    icon: '❌' },
};

export default function CandidaturesTab() {
  const token  = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [projects,      setProjects]      = useState([]);
  const [selectedProj,  setSelectedProj]  = useState(null);
  const [proposals,     setProposals]     = useState([]);
  const [loadingProj,   setLoadingProj]   = useState(false);
  const [loadingProp,   setLoadingProp]   = useState(false);
  const [chatOpen,      setChatOpen]      = useState(null); // proposal sélectionnée pour chat
  const [updatingId,    setUpdatingId]    = useState(null);
  const [search,        setSearch]        = useState('');
  const [filterStatus,  setFilterStatus]  = useState('Tous');

  // ── Charger projets du client ──
  const fetchProjects = useCallback(async () => {
    setLoadingProj(true);
    try {
      const res = await fetch(`/api/projects/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProjects(data);
      if (data.length > 0 && !selectedProj) {
        setSelectedProj(data[0]);
      }
    } catch {
      console.error('Erreur chargement projets');
    } finally {
      setLoadingProj(false);
    }
  }, [userId, token]);

  // ── Charger candidatures d'un projet ──
  const fetchProposals = useCallback(async (projectId) => {
    setLoadingProp(true);
    try {
      const res = await fetch(`/api/proposals/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProposals(data);
    } catch {
      setProposals([]);
    } finally {
      setLoadingProp(false);
    }
  }, [token]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  useEffect(() => {
    if (selectedProj) fetchProposals(selectedProj.id);
  }, [selectedProj, fetchProposals]);

  // ── Accepter / Refuser ──
  const updateStatus = async (proposalId, status) => {
    setUpdatingId(proposalId);
    try {
      const res = await fetch(`/api/proposals/${proposalId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setProposals(prev =>
        prev.map(p => p.id === proposalId ? { ...p, status } : p)
      );
    } catch {
      alert('Erreur lors de la mise à jour.');
    } finally {
      setUpdatingId(null);
    }
  };

  // ── Filtres ──
  const filteredProposals = proposals.filter(p => {
    const matchSearch =
      (p.freelanceName || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.message || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      filterStatus === 'Tous' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const pendingCount  = proposals.filter(p => p.status === 'PENDING').length;
  const acceptedCount = proposals.filter(p => p.status === 'ACCEPTED').length;

  return (
    <div className="ct-wrapper">

      {/* ── HEADER ── */}
      <div className="ct-header">
        <div>
          <h1 className="ct-header__title">📨 Candidatures reçues</h1>
          <p className="ct-header__sub">
            Gérez les proposals de vos freelances pour chaque projet
          </p>
        </div>
        <div className="ct-header__stats">
          <div className="ct-header__stat ct-header__stat--yellow">
            <span>⏳</span>
            <div>
              <div className="ct-header__stat-val">{pendingCount}</div>
              <div className="ct-header__stat-label">En attente</div>
            </div>
          </div>
          <div className="ct-header__stat ct-header__stat--green">
            <span>✅</span>
            <div>
              <div className="ct-header__stat-val">{acceptedCount}</div>
              <div className="ct-header__stat-label">Acceptées</div>
            </div>
          </div>
        </div>
      </div>

      <div className="ct-layout">

        {/* ── SIDEBAR PROJETS ── */}
        <aside className="ct-sidebar">
          <div className="ct-sidebar__title">📂 Mes projets</div>
          {loadingProj ? (
            <div className="ct-loading-sm"><div className="ct-spinner-sm" /> Chargement…</div>
          ) : projects.length === 0 ? (
            <div className="ct-empty-sm">Aucun projet</div>
          ) : (
            <div className="ct-proj-list">
              {projects.map(p => {
                const isSelected = selectedProj?.id === p.id;
                const STATUS_PROJ = {
                  OUVERT:   { dot: '#16a34a', label: 'Ouvert'   },
                  EN_COURS: { dot: '#1a56db', label: 'En cours' },
                  EN_REVUE: { dot: '#7c3aed', label: 'En revue' },
                  TERMINE:  { dot: '#94a3b8', label: 'Terminé'  },
                };
                const sp = STATUS_PROJ[p.status] || STATUS_PROJ['OUVERT'];
                return (
                  <button
                    key={p.id}
                    className={`ct-proj-item${isSelected ? ' ct-proj-item--active' : ''}`}
                    onClick={() => { setSelectedProj(p); setChatOpen(null); }}
                  >
                    <div className="ct-proj-item__top">
                      <span className="ct-proj-item__title">{p.title}</span>
                      <span
                        className="ct-proj-item__dot"
                        style={{ background: sp.dot }}
                        title={sp.label}
                      />
                    </div>
                    <div className="ct-proj-item__meta">
                      💰 {p.budget} DT · {p.category}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="ct-main">
          {!selectedProj ? (
            <div className="ct-empty">
              <div className="ct-empty__icon">📂</div>
              <h3 className="ct-empty__title">Sélectionnez un projet</h3>
              <p className="ct-empty__sub">Cliquez sur un projet pour voir ses candidatures</p>
            </div>
          ) : chatOpen ? (
            // ── CHAT VIEW ──
            <ChatView
              proposal={chatOpen}
              project={selectedProj}
              token={token}
              onClose={() => setChatOpen(null)}
            />
          ) : (
            // ── PROPOSALS VIEW ──
            <>
              {/* Project info */}
              <div className="ct-project-info">
                <div className="ct-project-info__left">
                  <div className="ct-project-info__category">{selectedProj.category}</div>
                  <h2 className="ct-project-info__title">{selectedProj.title}</h2>
                  <div className="ct-project-info__meta">
                    💰 {selectedProj.budget} DT
                    {selectedProj.deadline && ` · 📅 ${new Date(selectedProj.deadline).toLocaleDateString('fr-FR')}`}
                    {selectedProj.duration && ` · ⏱ ${selectedProj.duration}`}
                  </div>
                </div>
                <div className="ct-project-info__count">
                  <span className="ct-count-badge">{proposals.length}</span>
                  <span className="ct-count-label">candidature(s)</span>
                </div>
              </div>

              {/* Filters */}
              <div className="ct-filters">
                <div className="ct-search">
                  <span>🔍</span>
                  <input
                    className="ct-search__input"
                    placeholder="Rechercher un freelance, un message…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
                <div className="ct-filter-chips">
                  {['Tous', 'PENDING', 'ACCEPTED', 'REJECTED'].map(s => (
                    <button
                      key={s}
                      className={`ct-chip${filterStatus === s ? ' ct-chip--active' : ''}`}
                      onClick={() => setFilterStatus(s)}
                    >
                      {s === 'Tous'     ? '📋 Tous'        :
                       s === 'PENDING'  ? '⏳ En attente'  :
                       s === 'ACCEPTED' ? '✅ Acceptées'   : '❌ Refusées'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Proposals list */}
              {loadingProp ? (
                <div className="ct-loading">
                  <div className="ct-spinner" />
                  <span>Chargement des candidatures…</span>
                </div>
              ) : filteredProposals.length === 0 ? (
                <div className="ct-empty ct-empty--inline">
                  <div className="ct-empty__icon">📭</div>
                  <h3 className="ct-empty__title">Aucune candidature</h3>
                  <p className="ct-empty__sub">
                    {proposals.length === 0
                      ? 'Aucun freelance n\'a encore postulé à ce projet'
                      : 'Aucune candidature ne correspond à vos filtres'}
                  </p>
                </div>
              ) : (
                <div className="ct-proposals">
                  {filteredProposals.map((prop, idx) => (
                    <ProposalCard
                      key={prop.id}
                      proposal={prop}
                      rank={idx + 1}
                      onAccept={() => updateStatus(prop.id, 'ACCEPTED')}
                      onReject={() => updateStatus(prop.id, 'REJECTED')}
                      onChat={() => setChatOpen(prop)}
                      loading={updatingId === prop.id}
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

// ── PROPOSAL CARD ─────────────────────────────────────────
function ProposalCard({ proposal: p, rank, onAccept, onReject, onChat, loading }) {
  const [expanded, setExpanded] = useState(false);
  const s = STATUS_STYLES[p.status] || STATUS_STYLES['PENDING'];
  const initials = (p.freelanceName || 'F').split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
  const avatarColors = ['#1a56db','#7c3aed','#16a34a','#f59e0b','#ef4444','#06b6d4'];
  const avatarColor  = avatarColors[p.freelanceId % avatarColors.length] || '#1a56db';

  return (
    <div className={`ct-proposal-card ct-proposal-card--${p.status.toLowerCase()}`}>

      {/* Rank */}
      <div className="ct-proposal-card__rank">#{rank}</div>

      <div className="ct-proposal-card__body">

        {/* Left: freelance info */}
        <div className="ct-proposal-card__left">
          <div className="ct-freelance-avatar" style={{ background: avatarColor }}>
            {initials}
          </div>
          <div className="ct-freelance-info">
            <div className="ct-freelance-info__name">
              {p.freelanceName || `Freelance #${p.freelanceId}`}
            </div>
            <div className="ct-freelance-info__role">
              {p.freelanceRole || 'Développeur'}
            </div>
            {p.freelanceRating && (
              <div className="ct-freelance-info__rating">
                {'★'.repeat(Math.floor(p.freelanceRating))}
                <span>{p.freelanceRating}</span>
              </div>
            )}
          </div>
        </div>

        {/* Center: price + message */}
        <div className="ct-proposal-card__center">
          <div className="ct-proposal-card__price">
            💰 {p.price?.toLocaleString('fr-FR')} DT
          </div>
          <div className={`ct-proposal-card__message${expanded ? ' ct-proposal-card__message--expanded' : ''}`}>
            "{p.message}"
          </div>
          {p.message && p.message.length > 120 && (
            <button className="ct-expand-btn" onClick={() => setExpanded(e => !e)}>
              {expanded ? 'Voir moins ↑' : 'Voir plus ↓'}
            </button>
          )}
          <div className="ct-proposal-card__date">
            🕐 {p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : 'Récemment'}
          </div>
        </div>

        {/* Right: status + actions */}
        <div className="ct-proposal-card__right">
          <span className="ct-status-badge" style={{ background: s.bg, color: s.color }}>
            {s.icon} {s.label}
          </span>

          <div className="ct-proposal-card__actions">
            {/* Chat toujours disponible */}
            <button className="ct-btn ct-btn--chat" onClick={onChat}>
              💬 Chat
            </button>

            {/* Actions selon statut */}
            {p.status === 'PENDING' && (
              <>
                <button
                  className="ct-btn ct-btn--accept"
                  onClick={onAccept}
                  disabled={loading}
                >
                  {loading ? '⏳' : '✅ Accepter'}
                </button>
                <button
                  className="ct-btn ct-btn--reject"
                  onClick={onReject}
                  disabled={loading}
                >
                  {loading ? '⏳' : '❌ Refuser'}
                </button>
              </>
            )}

            {p.status === 'ACCEPTED' && (
              <button
                className="ct-btn ct-btn--reject-sm"
                onClick={onReject}
                disabled={loading}
              >
                Annuler
              </button>
            )}

            {p.status === 'REJECTED' && (
              <button
                className="ct-btn ct-btn--reconsider"
                onClick={onAccept}
                disabled={loading}
              >
                Reconsidérer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── CHAT VIEW ─────────────────────────────────────────────
function ChatView({ proposal, project, token, onClose }) {
  const userId         = Number(localStorage.getItem('userId'));
  const freelanceId    = proposal.freelanceId;
  const projectId      = project.id;
  const freelanceName  = proposal.freelanceName || 'Freelance';

  const [messages,     setMessages]     = useState([]);
  const [input,        setInput]        = useState('');
  const [loading,      setLoading]      = useState(true);
  const [sending,      setSending]      = useState(false);
  const messagesEndRef = React.useRef(null);

  // Charger les vrais messages
  const fetchMessages = React.useCallback(async () => {
    try {
      const res  = await fetch(
        `/api/messages/${userId}/${freelanceId}/${projectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch {}
    finally { setLoading(false); }
  }, [userId, freelanceId, projectId, token]);

  useEffect(() => {
    fetchMessages();
    // ✅ Polling toutes les 5 secondes
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  // Scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Envoyer un message
  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    const content = input.trim();
    setInput('');

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderId:   userId,
          receiverId: freelanceId,
          projectId,
          content,
        }),
      });
      const data = await res.json();
      // ✅ Ajoute immédiatement le message sans attendre le polling
      setMessages(prev => [...prev, data]);
    } catch {
      alert('Erreur lors de l\'envoi.');
      setInput(content); // remet le message si erreur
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

  const initials     = freelanceName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const avatarColors = ['#1a56db','#7c3aed','#16a34a','#f59e0b','#ef4444','#06b6d4'];
  const avatarColor  = avatarColors[(freelanceId || 0) % avatarColors.length];

  return (
    <div className="ct-chat">

      {/* Chat header */}
      <div className="ct-chat__header">
        <button className="ct-chat__back" onClick={onClose}>← Retour</button>
        <div className="ct-chat__peer">
          <div className="ct-chat__avatar" style={{ background: avatarColor }}>
            {initials}
          </div>
          <div>
            <div className="ct-chat__peer-name">{freelanceName}</div>
            <div className="ct-chat__peer-project">📋 {project.title}</div>
          </div>
        </div>
        <div className="ct-chat__online">
          <span className="ct-online-dot" />
          En ligne
        </div>
      </div>

      {/* Messages */}
      <div className="ct-chat__messages">
        {loading ? (
          <div style={{ textAlign:'center', padding:'2rem', color:'#64748b' }}>
            <div className="ct-spinner" style={{ margin:'0 auto 0.5rem' }} />
            Chargement…
          </div>
        ) : messages.length === 0 ? (
          <div style={{ textAlign:'center', padding:'3rem', color:'#94a3b8' }}>
            <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>👋</div>
            <div style={{ fontWeight:600, marginBottom:4, color:'#64748b' }}>
              Démarrez la conversation !
            </div>
            <div style={{ fontSize:'0.82rem' }}>
              Envoyez votre premier message à {freelanceName}
            </div>
          </div>
        ) : (
          <>
            <div className="ct-chat__date-sep">Conversation</div>
            {messages.map(msg => {
              const isMe = Number(msg.senderId) === userId;
              return (
                <div
                  key={msg.id}
                  className={`ct-msg ct-msg--${isMe ? 'client' : 'freelance'}`}
                >
                  {!isMe && (
                    <div
                      className="ct-msg__avatar"
                      style={{ background: avatarColor }}
                    >
                      {initials}
                    </div>
                  )}
                  <div className="ct-msg__bubble">
                    <div className="ct-msg__text">{msg.content}</div>
                    <div className="ct-msg__time">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString('fr-FR', {
                            hour:'2-digit', minute:'2-digit',
                          })
                        : 'À l\'instant'}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="ct-chat__input-area">
        <div className="ct-chat__input-wrapper">
          <textarea
            className="ct-chat__input"
            placeholder={`Écrire à ${freelanceName}… (Entrée pour envoyer)`}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button
            className="ct-chat__send"
            onClick={sendMessage}
            disabled={!input.trim() || sending}
            style={{ opacity: !input.trim() || sending ? 0.5 : 1 }}
          >
            {sending ? '⏳' : '➤'}
          </button>
        </div>
        <p className="ct-chat__hint">
          Entrée pour envoyer · Shift+Entrée pour nouvelle ligne
        </p>
      </div>
    </div>
  );
}