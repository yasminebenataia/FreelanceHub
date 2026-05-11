// ActiveProjectsTab.jsx - Version Ultra Développée avec SVG uniquement
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './ActiveProjectsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS UNIQUEMENT ====================
const Icons = {
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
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
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </circle>
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  Filter: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  ChevronDown: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  ChevronUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  ),
  Star: ({ filled = false }) => (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  TrendingUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  FileText: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  ExternalLink: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  BarChart: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="3" y1="22" x2="21" y2="22" />
    </svg>
  ),
  DollarSign: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  AlertCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),

};

// ==================== CONFIGURATION ====================
const STATUS_CONFIG = {
  ACTIVE: { bg: '#dcfce7', color: '#16a34a', label: 'Actif', icon: '🟢' },
  COMPLETED: { bg: '#dbeafe', color: '#1a56db', label: 'Terminé', icon: '✅' },
  CANCELLED: { bg: '#fef2f2', color: '#dc2626', label: 'Annulé', icon: '❌' }
};

function formatDate(dateStr, format = 'short') {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (format === 'short') {
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatCurrency(amount) {
  return (amount || 0).toLocaleString('fr-FR') + ' DT';
}

function getDaysRemaining(endDate) {
  if (!endDate) return null;
  const end = new Date(endDate);
  const today = new Date();
  const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  if (diff < 0) return 0;
  return diff;
}

// ==================== COMPOSANT PRINCIPAL ====================
export default function ActiveProjectsTab({ onStatusChange }) {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [allContracts, setAllContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // date, price, progress
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid'); // grid, list
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedContractForStats, setSelectedContractForStats] = useState(null);

  const fetchAllContracts = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/contracts/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAllContracts(Array.isArray(data) ? data : []);
    } catch {
      setAllContracts([]);
      setErrorMsg('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchAllContracts();
    const interval = setInterval(fetchAllContracts, 15000);
    return () => clearInterval(interval);
  }, [fetchAllContracts]);

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  const updateProgress = async (contractId, progress) => {
    setUpdatingId(contractId);
    try {
      await fetch(`${API_URL}/api/contracts/${contractId}/progress`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ completionPercentage: progress })
      });
      fetchAllContracts();
      if (onStatusChange) onStatusChange();
      setSuccessMsg(`Progression mise à jour : ${progress}%`);
    } catch {
      setErrorMsg('Erreur lors de la mise à jour');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setUpdatingId(null);
    }
  };

  const requestCompletion = async (contractId) => {
    if (!window.confirm('Confirmez-vous que ce projet est terminé ?')) return;
    setUpdatingId(contractId);
    try {
      await fetch(`${API_URL}/api/contracts/${contractId}/complete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMsg('Demande de complétion envoyée au client');
      fetchAllContracts();
      if (onStatusChange) onStatusChange();
    } catch {
      setErrorMsg('Erreur lors de la demande');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportContract = async (contract) => {
    try {
      const res = await fetch(`${API_URL}/api/contracts/${contract.id}/pdf`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Erreur PDF');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `contrat_${contract.id}_${contract.projectTitle?.replace(/[^a-z0-9]/gi, '_') || 'projet'}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      setSuccessMsg('PDF téléchargé');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      setErrorMsg('Erreur téléchargement PDF');
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  const getSortedContracts = (contracts) => {
    let sorted = [...contracts];
    sorted.sort((a, b) => {
      let valA, valB;
      switch (sortBy) {
        case 'price':
          valA = a.price || 0;
          valB = b.price || 0;
          break;
        case 'progress':
          valA = a.completionPercentage || 0;
          valB = b.completionPercentage || 0;
          break;
        case 'date':
        default:
          valA = new Date(a.createdAt || 0).getTime();
          valB = new Date(b.createdAt || 0).getTime();
          break;
      }
      if (sortOrder === 'asc') return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });
    return sorted;
  };

  const filteredContracts = allContracts.filter(contract => {
    if (filterStatus !== 'ALL' && contract.status !== filterStatus) return false;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (contract.projectTitle || '').toLowerCase().includes(searchLower) ||
             (contract.clientName || '').toLowerCase().includes(searchLower) ||
             (contract.projectCategory || '').toLowerCase().includes(searchLower);
    }
    return true;
  });

  const sortedContracts = getSortedContracts(filteredContracts);

  const stats = {
    total: allContracts.length,
    active: allContracts.filter(c => c.status === 'ACTIVE').length,
    completed: allContracts.filter(c => c.status === 'COMPLETED').length,
    cancelled: allContracts.filter(c => c.status === 'CANCELLED').length,
    totalEarnings: allContracts.filter(c => c.status === 'COMPLETED').reduce((sum, c) => sum + (c.price || 0), 0),
    averageProgress: allContracts.filter(c => c.status === 'ACTIVE').reduce((sum, c) => sum + (c.completionPercentage || 0), 0) / (allContracts.filter(c => c.status === 'ACTIVE').length || 1)
  };

  if (loading) {
    return (
      <div className="apt-loading">
        <Icons.Loading />
        <span>Chargement de vos projets...</span>
      </div>
    );
  }

  return (
    <div className="apt-wrapper">
      {/* Toast Messages */}
      {successMsg && (
        <div className="apt-toast apt-toast--success" onClick={() => setSuccessMsg('')}>
          <Icons.Check />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="apt-toast apt-toast--error" onClick={() => setErrorMsg('')}>
          <Icons.AlertCircle />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="apt-header">
        <div>
          <h1 className="apt-header__title">
            <Icons.Briefcase />
            Mes projets
          </h1>
          <p className="apt-header__sub">
            {stats.total} projet(s) au total · {stats.active} en cours · {stats.completed} terminés
          </p>
        </div>
        <div className="apt-header-stats">
          <div className="apt-stat-badge apt-stat-badge--earnings">
            <Icons.DollarSign />
            <span>{formatCurrency(stats.totalEarnings)}</span>
          </div>
          <div className="apt-stat-badge apt-stat-badge--progress">
            <Icons.TrendingUp />
            <span>Progression moyenne: {Math.round(stats.averageProgress)}%</span>
          </div>
          <button className="apt-refresh-btn" onClick={fetchAllContracts} title="Rafraîchir">
            <Icons.Refresh />
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="apt-search-filters">
        <div className="apt-search">
          <Icons.Search />
          <input
            type="text"
            placeholder="Rechercher un projet, client ou catégorie..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="apt-search-clear" onClick={() => setSearchTerm('')}>
              <Icons.X />
            </button>
          )}
        </div>
        <div className="apt-sort-controls">
          <select className="apt-sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Trier par date</option>
            <option value="price">Trier par montant</option>
            <option value="progress">Trier par progression</option>
          </select>
          <button className={`apt-sort-order-btn ${sortOrder === 'asc' ? 'active' : ''}`} onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
            {sortOrder === 'desc' ? '↓' : '↑'}
          </button>
        </div>
        <div className="apt-view-toggle">
          <button className={`apt-view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
          </button>
          <button className={`apt-view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="apt-filters">
        <div className="apt-filter-chips">
          {[
            { key: 'ALL', label: 'Tous', count: stats.total, icon: <Icons.Briefcase /> },
            { key: 'ACTIVE', label: 'Actifs', count: stats.active, icon: <Icons.Clock /> },
            { key: 'COMPLETED', label: 'Terminés', count: stats.completed, icon: <Icons.Check /> },
            { key: 'CANCELLED', label: 'Annulés', count: stats.cancelled, icon: <Icons.X /> }
          ].map(filter => (
            <button
              key={filter.key}
              className={`apt-filter-chip ${filterStatus === filter.key ? 'apt-filter-chip--active' : ''}`}
              onClick={() => setFilterStatus(filter.key)}
            >
              <span className="apt-filter-chip__icon">{filter.icon}</span>
              <span>{filter.label}</span>
              <span className="apt-filter-chip__count">{filter.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredContracts.length === 0 ? (
        <div className="apt-empty">
          <Icons.Inbox />
          <h3>Aucun projet trouvé</h3>
          <p>
            {filterStatus !== 'ALL' || searchTerm
              ? 'Aucun projet ne correspond à vos critères de recherche'
              : 'Vous n\'avez aucun contrat pour le moment'}
          </p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'apt-grid' : 'apt-list'}>
          {sortedContracts.map(contract => {
            const status = STATUS_CONFIG[contract.status] || STATUS_CONFIG.ACTIVE;
            const isExpanded = expandedId === contract.id;
            const isActive = contract.status === 'ACTIVE';
            const isCompleted = contract.status === 'COMPLETED';
            const progress = contract.completionPercentage || 0;
            const daysRemaining = getDaysRemaining(contract.endDate);
            const isUrgent = daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0 && !isCompleted;

            return (
              <div key={contract.id} className={`apt-card apt-card--${contract.status.toLowerCase()} ${isUrgent ? 'apt-card--urgent' : ''}`}>
                {/* Card Header */}
                <div className="apt-card__header">
                  <div className="apt-card__status-badge" style={{ backgroundColor: status.bg, color: status.color }}>
                    <span className="apt-card__status-icon">{status.icon}</span>
                    <span>{status.label}</span>
                  </div>
                  <div className="apt-card__price">
                    <Icons.DollarSign />
                    <span>{formatCurrency(contract.price)}</span>
                  </div>
                </div>

                {/* Project Title & Category */}
                <h3 className="apt-card__title">{contract.projectTitle}</h3>
                <div className="apt-card__category">
                  <Icons.Briefcase />
                  <span>{contract.projectCategory || 'Non catégorisé'}</span>
                </div>

                {/* Client Info */}
                <div className="apt-card__client">
                  <Icons.User />
                  <span>{contract.clientName}</span>
                </div>

                {/* Urgent Badge */}
                {isUrgent && (
                  <div className="apt-card__urgent-badge">
                    <Icons.AlertCircle />
                    <span>Échéance dans {daysRemaining} jour(s)</span>
                  </div>
                )}

                {/* Description et Expand */}
                {contract.projectDescription && (
                  <>
                    <p className={`apt-card__desc ${isExpanded ? 'apt-card__desc--expanded' : ''}`}>
                      {isExpanded ? contract.projectDescription : `${contract.projectDescription.substring(0, 100)}...`}
                    </p>
                    {contract.projectDescription.length > 100 && (
                      <button className="apt-card__expand" onClick={() => setExpandedId(isExpanded ? null : contract.id)}>
                        {isExpanded ? <><Icons.ChevronUp /> Voir moins</> : <><Icons.ChevronDown /> Voir plus</>}
                      </button>
                    )}
                  </>
                )}

                {/* Progress Section (only for active contracts) */}
                {isActive && (
                  <div className="apt-progress">
                    <div className="apt-progress__label">
                      <span>Progression</span>
                      <span className="apt-progress__percent">{progress}%</span>
                    </div>
                    <div className="apt-progress__bar-bg" onClick={() => setSelectedContractForStats(contract)}>
                      <div className="apt-progress__bar-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={progress}
                      onChange={(e) => updateProgress(contract.id, parseInt(e.target.value))}
                      disabled={updatingId === contract.id}
                      className="apt-progress__slider"
                    />
                  </div>
                )}

                {/* Completed Date */}
                {isCompleted && contract.completedAt && (
                  <div className="apt-completion-date">
                    <Icons.Calendar />
                    <span>Terminé le {formatDate(contract.completedAt)}</span>
                  </div>
                )}

                {/* Contract Dates */}
                <div className="apt-card__dates">
                  {contract.startDate && (
                    <div className="apt-date">
                      <Icons.Calendar />
                      <span>Début: {formatDate(contract.startDate)}</span>
                    </div>
                  )}
                  {contract.endDate && !isCompleted && (
                    <div className={`apt-date apt-date--end ${daysRemaining !== null && daysRemaining <= 7 ? 'apt-date--urgent' : ''}`}>
                      <Icons.Clock />
                      <span>Fin: {formatDate(contract.endDate)}</span>
                    </div>
                  )}
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="apt-card__details">
                    <div className="apt-detail-row">
                      <span className="apt-detail-label">ID Contrat</span>
                      <span className="apt-detail-value">#{contract.id}</span>
                    </div>
                    <div className="apt-detail-row">
                      <span className="apt-detail-label">Date de création</span>
                      <span className="apt-detail-value">{formatDate(contract.createdAt, 'full')}</span>
                    </div>
                    {contract.terms && (
                      <div className="apt-detail-row apt-detail-row--full">
                        <span className="apt-detail-label">Conditions</span>
                        <span className="apt-detail-value">{contract.terms}</span>
                      </div>
                    )}
                    {contract.duration && (
                      <div className="apt-detail-row">
                        <span className="apt-detail-label">Durée estimée</span>
                        <span className="apt-detail-value">{contract.duration}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Card Footer Actions */}
                <div className="apt-card__footer">
                  <div className="apt-card__actions">
                    <button
                      className="apt-btn apt-btn--details"
                      onClick={() => setExpandedId(isExpanded ? null : contract.id)}
                      title={isExpanded ? "Masquer les détails" : "Afficher les détails"}
                    >
                      <Icons.Eye />
                      {isExpanded ? 'Masquer' : 'Détails'}
                    </button>
                    <button
                      className="apt-btn apt-btn--pdf"
                      onClick={() => handleExportContract(contract)}
                      title="Télécharger le contrat en PDF"
                    >
                      <Icons.Download />
                      PDF
                    </button>
                    <button
                      className="apt-btn apt-btn--stats"
                      onClick={() => {
                        console.log('Stats button clicked for contract:', contract);
                        setSelectedContractForStats(contract);
                        setShowStatsModal(true);
                      }}
                      title="Voir les statistiques du projet"
                    >
                      <Icons.BarChart />
                      Stats
                    </button>
                  </div>
                  {isActive && (
                    <button
                      className={`apt-btn-complete ${progress >= 100 ? 'active' : 'disabled'}`}
                      onClick={() => requestCompletion(contract.id)}
                      disabled={updatingId === contract.id || progress < 100}
                      title={progress >= 100 ? "Marquer ce projet comme terminé" : "Complétez la progression à 100% pour valider"}
                    >
                      {progress >= 100 ? (
                        <>
                          <Icons.Check />
                          Marquer terminé
                        </>
                      ) : (
                        <>
                          <Icons.Clock />
                          {progress}% complété
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats Modal */}
      {showStatsModal && selectedContractForStats && (
        <div className="apt-modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="apt-modal" onClick={e => e.stopPropagation()}>
            <div className="apt-modal__header">
              <h3><Icons.BarChart /> Statistiques du projet</h3>
              <button className="apt-modal__close" onClick={() => setShowStatsModal(false)}><Icons.X /></button>
            </div>
            <div className="apt-modal__body">
              <div className="apt-stats-item">
                <span className="apt-stats-label">Projet</span>
                <span className="apt-stats-value">{selectedContractForStats.projectTitle}</span>
              </div>
              <div className="apt-stats-item">
                <span className="apt-stats-label">Client</span>
                <span className="apt-stats-value">{selectedContractForStats.clientName}</span>
              </div>
              <div className="apt-stats-item">
                <span className="apt-stats-label">Montant</span>
                <span className="apt-stats-value apt-stats-value--price">{formatCurrency(selectedContractForStats.price)}</span>
              </div>
              <div className="apt-stats-item">
                <span className="apt-stats-label">Progression</span>
                <div className="apt-stats-progress">
                  <div className="apt-stats-progress-bar" style={{ width: `${selectedContractForStats.completionPercentage || 0}%` }} />
                  <span className="apt-stats-progress-value">{selectedContractForStats.completionPercentage || 0}%</span>
                </div>
              </div>
              <div className="apt-stats-item">
                <span className="apt-stats-label">Statut</span>
                <span className="apt-stats-value">{STATUS_CONFIG[selectedContractForStats.status]?.label || selectedContractForStats.status}</span>
              </div>
              {selectedContractForStats.completedAt && (
                <div className="apt-stats-item">
                  <span className="apt-stats-label">Terminé le</span>
                  <span className="apt-stats-value">{formatDate(selectedContractForStats.completedAt, 'full')}</span>
                </div>
              )}
            </div>
            <div className="apt-modal__footer">
              <button className="apt-btn apt-btn--primary" onClick={() => setShowStatsModal(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}