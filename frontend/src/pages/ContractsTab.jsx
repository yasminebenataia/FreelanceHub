// ContractsTab.jsx - Version avec SVG uniquement
import React, { useState, useEffect } from 'react';
import './ContractsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// Icônes SVG
const Icons = {
  Contract: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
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
  Price: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  Active: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Completed: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Cancelled: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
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
  )
};

export default function ContractsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchContracts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/contracts/freelance/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setContracts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError('Erreur de chargement');
        setContracts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchContracts();
  }, [userId, token]);

  if (loading) {
    return (
      <div className="ct-empty">
        <div className="ct-spinner"></div>
        <p>Chargement des contrats...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ct-empty">
        <div className="ct-empty__icon"><Icons.Inbox /></div>
        <p>{error}</p>
      </div>
    );
  }

  if (contracts.length === 0) {
    return (
      <div className="ct-empty">
        <div className="ct-empty__icon"><Icons.Inbox /></div>
        <h3>Aucun contrat</h3>
        <p>Vos contrats apparaîtront ici une fois vos candidatures acceptées</p>
      </div>
    );
  }

  const statusConfig = {
    ACTIVE: { bg: '#dcfce7', color: '#16a34a', label: 'Actif', icon: <Icons.Active /> },
    COMPLETED: { bg: '#dbeafe', color: '#1a56db', label: 'Terminé', icon: <Icons.Completed /> },
    CANCELLED: { bg: '#fef2f2', color: '#dc2626', label: 'Annulé', icon: <Icons.Cancelled /> }
  };

  return (
    <div className="ct-wrapper">
      <div className="ct-header">
        <div>
          <h1 className="ct-header__title">
            <Icons.Contract />
            Mes Contrats
          </h1>
          <p className="ct-header__sub">{contracts.length} contrat(s) au total</p>
        </div>
      </div>

      <div className="ct-layout">
        <div className="ct-card">
          {contracts.map(contract => {
            const sc = statusConfig[contract.status] || statusConfig.ACTIVE;
            return (
              <div key={contract.id} className="ct-card__item">
                <div className="ct-card__content">
                  <div className="ct-card__left">
                    <h3 className="ct-card__title">{contract.projectTitle}</h3>
                    <div className="ct-card__client">
                      <Icons.User />
                      <span>{contract.clientName}</span>
                    </div>
                    <div className="ct-card__date">
                      <Icons.Calendar />
                      <span>{new Date(contract.createdAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                  <div className="ct-card__right">
                    <div className="ct-card__price">
                      <Icons.Price />
                      <span>{contract.price.toLocaleString('fr-FR')} DT</span>
                    </div>
                    <span className="ct-badge" style={{ background: sc.bg, color: sc.color }}>
                      {sc.icon}
                      {sc.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}