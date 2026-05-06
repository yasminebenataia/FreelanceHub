// src/pages/components/proposals/ProposalsTab.jsx
import React, { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Proposal: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <polyline points="16 10 12 14 8 10" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  Pending: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  ),
  Accepted: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Rejected: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  )
};

export default function ProposalsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchProposals = useCallback(async () => {
    if (!userId || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/proposals/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProposals(Array.isArray(data) ? data : []);
    } catch {
      setProposals([]);
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchProposals();
    const interval = setInterval(fetchProposals, 15000);
    return () => clearInterval(interval);
  }, [fetchProposals]);

  const filteredProposals = proposals.filter(p => {
    if (filterStatus === 'ALL') return true;
    return p.status === filterStatus;
  });

  const stats = {
    total: proposals.length,
    pending: proposals.filter(p => p.status === 'PENDING').length,
    accepted: proposals.filter(p => p.status === 'ACCEPTED').length,
    rejected: proposals.filter(p => p.status === 'REJECTED').length,
  };

  const statusConfig = {
    PENDING: { bg: '#fef3c7', color: '#d97706', label: 'En attente', icon: <Icons.Pending /> },
    ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée', icon: <Icons.Accepted /> },
    REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée', icon: <Icons.Rejected /> },
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '3rem', color: '#64748b' }}>
        <Icons.Loading />
        <span>Chargement de vos candidatures...</span>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ width: '28px', height: '28px', color: '#d4af37' }}><Icons.Proposal /></span>
            Mes candidatures
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>Suivez l'état de vos propositions envoyées</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '0.7rem 1rem', borderLeft: '3px solid #f59e0b' }}>
            <span style={{ width: '20px', height: '20px' }}><Icons.Pending /></span>
            <div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>{stats.pending}</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>En attente</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '0.7rem 1rem', borderLeft: '3px solid #16a34a' }}>
            <span style={{ width: '20px', height: '20px' }}><Icons.Accepted /></span>
            <div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f172a' }}>{stats.accepted}</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Acceptées</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { key: 'ALL', label: 'Tous' },
            { key: 'PENDING', label: 'En attente' },
            { key: 'ACCEPTED', label: 'Acceptées' },
            { key: 'REJECTED', label: 'Refusées' }
          ].map(filter => (
            <button
              key={filter.key}
              onClick={() => setFilterStatus(filter.key)}
              style={{
                padding: '6px 14px',
                border: '1.5px solid #e2e8f0',
                borderRadius: '100px',
                fontSize: '0.8rem',
                fontWeight: 500,
                background: filterStatus === filter.key ? '#1a56db' : 'white',
                color: filterStatus === filter.key ? 'white' : '#64748b',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filteredProposals.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <div style={{ width: '48px', height: '48px', margin: '0 auto 1rem', color: '#94a3b8' }}><Icons.Inbox /></div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>Aucune candidature</h3>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            {proposals.length === 0 ? 'Vous n\'avez encore postulé à aucun projet' : 'Aucune candidature ne correspond à vos filtres'}
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>Projet</th>
                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>Prix proposé</th>
                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>Date d'envoi</th>
                <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filteredProposals.map(proposal => {
                const status = statusConfig[proposal.status] || statusConfig.PENDING;
                return (
                  <tr key={proposal.id} style={{ borderLeft: `3px solid ${proposal.status === 'ACCEPTED' ? '#16a34a' : proposal.status === 'REJECTED' ? '#dc2626' : '#f59e0b'}` }}>
                    <td style={{ padding: '1rem', fontSize: '0.85rem', borderBottom: '1px solid #e2e8f0', fontWeight: 600, color: '#0f172a' }}>{proposal.project}</td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem', borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#d4af37' }}>{proposal.price.toLocaleString('fr-FR')} DT</td>
                    <td style={{ padding: '1rem', fontSize: '0.75rem', borderBottom: '1px solid #e2e8f0', color: '#94a3b8' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: '14px', height: '14px' }}><Icons.Clock /></span>
                        {new Date(proposal.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.85rem', borderBottom: '1px solid #e2e8f0' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600, background: status.bg, color: status.color }}>
                        <span style={{ width: '12px', height: '12px' }}>{status.icon}</span>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}