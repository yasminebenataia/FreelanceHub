// src/pages/components/invitations/InvitationsTab.jsx
import React, { useState, useEffect, useCallback } from 'react';
import './InvitationsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Invitation: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M22 3v7" />
      <path d="M18.5 6.5h7" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Close: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Building: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      <line x1="9" y1="22" x2="9" y2="18" />
      <line x1="15" y1="22" x2="15" y2="18" />
      <rect x="8" y="6" width="8" height="4" rx="1" />
      <rect x="8" y="12" width="4" height="2" />
      <rect x="14" y="12" width="2" height="2" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
};

const STATUS_CONFIG = {
  PENDING: { bg: '#fef3c7', color: '#d97706', label: 'En attente' },
  ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée' },
  REFUSED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée' }
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function InvitationsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  const fetchInvitations = useCallback(async () => {
    if (!userId || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/invitations/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setInvitations(Array.isArray(data) ? data : []);
    } catch {
      setInvitations([]);
      setErrorMsg('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  const handleUpdateStatus = async (invitationId, status) => {
    setUpdatingId(invitationId);
    try {
      const res = await fetch(`${API_URL}/api/invitations/${invitationId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error();

      setInvitations(prev => prev.map(inv =>
        inv.id === invitationId ? { ...inv, status } : inv
      ));
      setSuccessMsg(status === 'ACCEPTED' ? 'Invitation acceptée avec succès !' : 'Invitation refusée');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      setErrorMsg('Erreur lors de la mise à jour');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDownloadPDF = (invitation) => {
    alert(`📄 Téléchargement du PDF pour l'invitation #${invitation.id} - Fonctionnalité à venir`);
  };

  const filteredInvitations = invitations.filter(inv => {
    if (filterStatus === 'ALL') return true;
    return inv.status === filterStatus;
  });

  const stats = {
    total: invitations.length,
    pending: invitations.filter(i => i.status === 'PENDING').length,
    accepted: invitations.filter(i => i.status === 'ACCEPTED').length,
    refused: invitations.filter(i => i.status === 'REFUSED').length
  };

  if (loading) {
    return (
      <div className="invitations-loading">
        <Icons.Loading />
        <span>Chargement des invitations...</span>
      </div>
    );
  }

  return (
    <div className="invitations-tab">
      {successMsg && <div className="invitations-toast invitations-toast--success">{successMsg}</div>}
      {errorMsg && <div className="invitations-toast invitations-toast--error">{errorMsg}</div>}

      <div className="invitations-header">
        <div>
          <h1 className="invitations-header__title">
            <Icons.Invitation />
            Invitations reçues
          </h1>
          <p className="invitations-header__sub">Gérez les invitations des clients</p>
        </div>
        <div className="invitations-stats">
          <div className="invitations-stat invitations-stat--pending">
            <div className="invitations-stat__icon"><Icons.Clock /></div>
            <div>
              <div className="invitations-stat__value">{stats.pending}</div>
              <div className="invitations-stat__label">En attente</div>
            </div>
          </div>
          <div className="invitations-stat invitations-stat--accepted">
            <div className="invitations-stat__icon"><Icons.Check /></div>
            <div>
              <div className="invitations-stat__value">{stats.accepted}</div>
              <div className="invitations-stat__label">Acceptées</div>
            </div>
          </div>
        </div>
      </div>

      <div className="invitations-filters">
        <div className="invitations-filter-chips">
          {[
            { key: 'ALL', label: 'Toutes' },
            { key: 'PENDING', label: 'En attente' },
            { key: 'ACCEPTED', label: 'Acceptées' },
            { key: 'REFUSED', label: 'Refusées' }
          ].map(filter => (
            <button
              key={filter.key}
              className={`invitations-chip ${filterStatus === filter.key ? 'invitations-chip--active' : ''}`}
              onClick={() => setFilterStatus(filter.key)}
            >
              {filter.label}
              {filter.key !== 'ALL' && (
                <span className="invitations-chip__count">
                  {filter.key === 'PENDING' ? stats.pending : filter.key === 'ACCEPTED' ? stats.accepted : stats.refused}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {filteredInvitations.length === 0 ? (
        <div className="invitations-empty">
          <div className="invitations-empty__icon"><Icons.Inbox /></div>
          <h3 className="invitations-empty__title">Aucune invitation</h3>
          <p className="invitations-empty__sub">
            {filterStatus === 'ALL'
              ? 'Les invitations des clients apparaîtront ici'
              : `Aucune invitation ${filterStatus === 'PENDING' ? 'en attente' : filterStatus === 'ACCEPTED' ? 'acceptée' : 'refusée'}`}
          </p>
        </div>
      ) : (
        <div className="invitations-list">
          {filteredInvitations.map(invitation => {
            const status = STATUS_CONFIG[invitation.status] || STATUS_CONFIG.PENDING;
            const isExpanded = expandedId === invitation.id;

            return (
              <div key={invitation.id} className={`invitations-card invitations-card--${invitation.status.toLowerCase()}`}>
                <div className="invitations-card__header">
                  <div className="invitations-card__project">
                    <Icons.Building />
                    <h3>{invitation.projectTitle}</h3>
                  </div>
                  <span className="invitations-status" style={{ backgroundColor: status.bg, color: status.color }}>
                    {invitation.status === 'PENDING' && <Icons.Clock />}
                    {invitation.status === 'ACCEPTED' && <Icons.Check />}
                    {invitation.status === 'REFUSED' && <Icons.Close />}
                    {status.label}
                  </span>
                </div>

                <div className="invitations-card__client">
                  <span className="invitations-card__client-label">Client :</span>
                  <span className="invitations-card__client-name">{invitation.clientName}</span>
                </div>

                {invitation.message && (
                  <div className="invitations-card__message">
                    <span className="invitations-card__message-label">Message :</span>
                    <p>"{invitation.message}"</p>
                  </div>
                )}

                {isExpanded && (
                  <div className="invitations-card__details">
                    <div className="invitations-detail-row">
                      <span className="invitations-detail-label">ID Invitation</span>
                      <span className="invitations-detail-value">#{invitation.id}</span>
                    </div>
                    <div className="invitations-detail-row">
                      <span className="invitations-detail-label">Date d'envoi</span>
                      <span className="invitations-detail-value">{formatDate(invitation.createdAt)}</span>
                    </div>
                    <div className="invitations-detail-row">
                      <span className="invitations-detail-label">Projet</span>
                      <span className="invitations-detail-value">{invitation.projectTitle}</span>
                    </div>
                  </div>
                )}

                <div className="invitations-card__footer">
                  <div className="invitations-card__date">
                    <Icons.Calendar />
                    <span>Reçu le {formatDate(invitation.createdAt)}</span>
                  </div>
                  <div className="invitations-card__actions">
                    <button className="invitations-btn invitations-btn--details" onClick={() => setExpandedId(isExpanded ? null : invitation.id)}>
                      <Icons.Eye />
                      {isExpanded ? 'Masquer' : 'Détails'}
                    </button>
                    <button className="invitations-btn invitations-btn--pdf" onClick={() => handleDownloadPDF(invitation)}>
                      <Icons.Download />
                      PDF
                    </button>
                    {invitation.status === 'PENDING' && (
                      <>
                        <button
                          className="invitations-btn invitations-btn--accept"
                          onClick={() => handleUpdateStatus(invitation.id, 'ACCEPTED')}
                          disabled={updatingId === invitation.id}
                        >
                          {updatingId === invitation.id ? <Icons.Loading /> : <><Icons.Check /> Accepter</>}
                        </button>
                        <button
                          className="invitations-btn invitations-btn--refuse"
                          onClick={() => handleUpdateStatus(invitation.id, 'REFUSED')}
                          disabled={updatingId === invitation.id}
                        >
                          {updatingId === invitation.id ? <Icons.Loading /> : <><Icons.Close /> Refuser</>}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}