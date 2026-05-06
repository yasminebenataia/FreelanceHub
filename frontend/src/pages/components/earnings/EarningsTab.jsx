// src/pages/components/earnings/EarningsTab.jsx
import React, { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Earnings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  Wallet: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 6.5h-4a4 4 0 0 0 0 8h4" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <circle cx="17" cy="12" r="1" fill="currentColor" />
    </svg>
  ),
  TrendingUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  )
};

export default function EarningsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEarned: 0,
    pending: 0,
    completed: 0
  });

  const fetchContracts = useCallback(async () => {
    if (!userId || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/contracts/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setContracts(Array.isArray(data) ? data : []);

      const completed = data.filter(c => c.status === 'COMPLETED');
      const active = data.filter(c => c.status === 'ACTIVE');
      const totalEarned = completed.reduce((sum, c) => sum + (c.price || 0), 0);
      const pending = active.reduce((sum, c) => sum + (c.price || 0), 0);

      setStats({
        totalEarned,
        pending,
        completed: completed.length
      });
    } catch {
      setContracts([]);
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '3rem', color: '#64748b' }}>
        <Icons.Loading />
        <span>Chargement de vos revenus...</span>
      </div>
    );
  }

  const completedContracts = contracts.filter(c => c.status === 'COMPLETED');

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '28px', height: '28px', color: '#d4af37' }}><Icons.Earnings /></span>
          Revenus & Paiements
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>Suivez vos gains et vos paiements</p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', textAlign: 'center', border: '1px solid #e2e8f0', borderTop: '3px solid #d4af37' }}>
          <div style={{ width: '32px', height: '32px', margin: '0 auto 0.5rem', color: '#d4af37' }}><Icons.Wallet /></div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>{stats.totalEarned.toLocaleString('fr-FR')} DT</div>
          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Total gagné</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', textAlign: 'center', border: '1px solid #e2e8f0', borderTop: '3px solid #f59e0b' }}>
          <div style={{ width: '32px', height: '32px', margin: '0 auto 0.5rem', color: '#f59e0b' }}><Icons.Clock /></div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>{stats.pending.toLocaleString('fr-FR')} DT</div>
          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>En attente</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', textAlign: 'center', border: '1px solid #e2e8f0', borderTop: '3px solid #16a34a' }}>
          <div style={{ width: '32px', height: '32px', margin: '0 auto 0.5rem', color: '#16a34a' }}><Icons.Check /></div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>{stats.totalEarned.toLocaleString('fr-FR')} DT</div>
          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Paiements reçus</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', textAlign: 'center', border: '1px solid #e2e8f0', borderTop: '3px solid #1a56db' }}>
          <div style={{ width: '32px', height: '32px', margin: '0 auto 0.5rem', color: '#1a56db' }}><Icons.Briefcase /></div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.25rem' }}>{stats.completed}</div>
          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Projets complétés</div>
        </div>
      </div>

      {/* History Table */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
          <span style={{ width: '20px', height: '20px', color: '#d4af37' }}><Icons.Calendar /></span>
          Historique des paiements
        </h3>

        {completedContracts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '48px', height: '48px' }}><Icons.Inbox /></div>
            <p>Aucun paiement reçu pour le moment</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>Projet</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>Client</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>Montant</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>Date</th>
                  <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.7rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0' }}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {completedContracts.map(contract => (
                  <tr key={contract.id}>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem', borderBottom: '1px solid #e2e8f0', fontWeight: 600, color: '#0f172a' }}>{contract.projectTitle}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>{contract.clientName}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem', borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#d4af37' }}>{contract.price.toLocaleString('fr-FR')} DT</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.75rem', borderBottom: '1px solid #e2e8f0', color: '#94a3b8' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: '14px', height: '14px' }}><Icons.Calendar /></span>
                        {new Date(contract.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem', borderBottom: '1px solid #e2e8f0' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', borderRadius: '100px', fontSize: '0.7rem', fontWeight: 600, background: '#dcfce7', color: '#16a34a' }}>
                        <span style={{ width: '12px', height: '12px' }}><Icons.Check /></span>
                        Payé
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}