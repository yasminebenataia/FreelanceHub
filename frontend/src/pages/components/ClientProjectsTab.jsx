// ClientProjectsTab.jsx - Version améliorée pour les projets du client
import React, { useState, useEffect, useCallback } from 'react';
import './ClientProjectsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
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
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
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
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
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
  Users: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  TrendingUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Filter: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
    </svg>
  )
};

// Configuration des statuts
const STATUS_CONFIG = {
  OUVERT: { bg: '#dcfce7', color: '#16a34a', label: 'Ouvert' },
  EN_COURS: { bg: '#dbeafe', color: '#1a56db', label: 'En cours' },
  TERMINE: { bg: '#f1f5f9', color: '#64748b', label: 'Terminé' },
  COMPLETED: { bg: '#f1f5f9', color: '#64748b', label: 'Terminé' },
  ANNULE: { bg: '#fef2f2', color: '#dc2626', label: 'Annulé' }
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
  return (amount || 0).toLocaleString('fr-FR') + ' DT';
}

export default function ClientProjectsTab({ onProjectUpdate }) {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid');
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedProjectForStats, setSelectedProjectForStats] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/projects/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch {
      setProjects([]);
      setErrorMsg('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) return;
    try {
      await fetch(`${API_URL}/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMsg('Projet supprimé avec succès');
      fetchProjects();
      if (onProjectUpdate) onProjectUpdate();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      setErrorMsg('Erreur lors de la suppression');
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  const getSortedProjects = (projectsList) => {
    let sorted = [...projectsList];
    sorted.sort((a, b) => {
      let valA, valB;
      switch (sortBy) {
        case 'budget':
          valA = Number(a.budget) || 0;
          valB = Number(b.budget) || 0;
          break;
        case 'candidates':
          valA = a.candidatesCount || 0;
          valB = b.candidatesCount || 0;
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

  const filteredProjects = projects.filter(project => {
    if (filterStatus !== 'ALL' && project.status !== filterStatus) return false;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (project.title || '').toLowerCase().includes(searchLower) ||
             (project.category || '').toLowerCase().includes(searchLower);
    }
    return true;
  });

  const sortedProjects = getSortedProjects(filteredProjects);

  const stats = {
    total: projects.length,
    ouvert: projects.filter(p => p.status === 'OUVERT').length,
    enCours: projects.filter(p => p.status === 'EN_COURS').length,
    termine: projects.filter(p => p.status === 'TERMINE' || p.status === 'COMPLETED').length,
    totalBudget: projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0),
    totalCandidates: projects.reduce((sum, p) => sum + (p.candidatesCount || 0), 0)
  };

  if (loading) {
    return (
      <div className="cpt-loading">
        <Icons.Loading />
        <span>Chargement de vos projets...</span>
      </div>
    );
  }

  return (
    <div className="cpt-wrapper">
      {/* Toast Messages */}
      {successMsg && (
        <div className="cpt-toast cpt-toast--success" onClick={() => setSuccessMsg('')}>
          <Icons.Check />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="cpt-toast cpt-toast--error" onClick={() => setErrorMsg('')}>
          <Icons.X />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="cpt-header">
        <div>
          <h1 className="cpt-header__title">
            <Icons.Briefcase />
            Mes projets
          </h1>
          <p className="cpt-header__sub">
            {stats.total} projet(s) au total · {stats.ouvert} ouvert(s) · {stats.enCours} en cours · {stats.termine} terminé(s)
          </p>
        </div>
        <div className="cpt-header-stats">
          <div className="cpt-stat-badge cpt-stat-badge--budget">
            <Icons.DollarSign />
            <span>{formatCurrency(stats.totalBudget)}</span>
          </div>
          <div className="cpt-stat-badge cpt-stat-badge--candidates">
            <Icons.Users />
            <span>{stats.totalCandidates} candidatures</span>
          </div>
          <button className="cpt-refresh-btn" onClick={fetchProjects} title="Rafraîchir">
            <Icons.Refresh />
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="cpt-search-filters">
        <div className="cpt-search">
          <Icons.Search />
          <input
            type="text"
            placeholder="Rechercher un projet ou catégorie..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="cpt-search-clear" onClick={() => setSearchTerm('')}>
              <Icons.X />
            </button>
          )}
        </div>
        <div className="cpt-sort-controls">
          <select className="cpt-sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Trier par date</option>
            <option value="budget">Trier par budget</option>
            <option value="candidates">Trier par candidatures</option>
          </select>
          <button className={`cpt-sort-order-btn ${sortOrder === 'asc' ? 'active' : ''}`} onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
            {sortOrder === 'desc' ? '↓' : '↑'}
          </button>
        </div>
        <div className="cpt-view-toggle">
          <button className={`cpt-view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
          </button>
          <button className={`cpt-view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
          </button>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="cpt-filters">
        <div className="cpt-filter-chips">
          {[
            { key: 'ALL', label: 'Tous', count: stats.total, icon: <Icons.Briefcase /> },
            { key: 'OUVERT', label: 'Ouverts', count: stats.ouvert, icon: <Icons.Check /> },
            { key: 'EN_COURS', label: 'En cours', count: stats.enCours, icon: <Icons.Clock /> },
            { key: 'TERMINE', label: 'Terminés', count: stats.termine, icon: <Icons.Check /> }
          ].map(filter => (
            <button
              key={filter.key}
              className={`cpt-filter-chip ${filterStatus === filter.key ? 'cpt-filter-chip--active' : ''}`}
              onClick={() => setFilterStatus(filter.key)}
            >
              <span className="cpt-filter-chip__icon">{filter.icon}</span>
              <span>{filter.label}</span>
              <span className="cpt-filter-chip__count">{filter.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="cpt-empty">
          <Icons.Inbox />
          <h3>Aucun projet trouvé</h3>
          <p>
            {filterStatus !== 'ALL' || searchTerm
              ? 'Aucun projet ne correspond à vos critères de recherche'
              : 'Vous n\'avez pas encore créé de projet'}
          </p>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'cpt-grid' : 'cpt-list'}>
          {sortedProjects.map(project => {
            const status = STATUS_CONFIG[project.status] || STATUS_CONFIG.OUVERT;
            const isExpanded = expandedId === project.id;
            const candidatesCount = project.candidatesCount || 0;

            return (
              <div key={project.id} className={`cpt-card cpt-card--${project.status?.toLowerCase() || 'ouvert'}`}>
                {/* Card Header */}
                <div className="cpt-card__header">
                  <div className="cpt-card__status-badge" style={{ backgroundColor: status.bg, color: status.color }}>
                    <span>{status.label}</span>
                  </div>
                  <div className="cpt-card__price">
                    <Icons.DollarSign />
                    <span>{formatCurrency(project.budget)}</span>
                  </div>
                </div>

                {/* Project Title & Category */}
                <h3 className="cpt-card__title">{project.title}</h3>
                <div className="cpt-card__category">
                  <Icons.Briefcase />
                  <span>{project.category || 'Non catégorisé'}</span>
                </div>

                {/* Deadline Info */}
                {project.deadline && (
                  <div className="cpt-card__deadline">
                    <Icons.Calendar />
                    <span>Date limite: {formatDate(project.deadline)}</span>
                  </div>
                )}

                {/* Candidates Count */}
                <div className="cpt-card__candidates">
                  <Icons.Users />
                  <span>{candidatesCount} candidature(s) reçue(s)</span>
                </div>

                {/* Description */}
                {project.description && (
                  <>
                    <p className={`cpt-card__desc ${isExpanded ? 'cpt-card__desc--expanded' : ''}`}>
                      {isExpanded ? project.description : `${project.description.substring(0, 100)}...`}
                    </p>
                    {project.description.length > 100 && (
                      <button className="cpt-card__expand" onClick={() => setExpandedId(isExpanded ? null : project.id)}>
                        {isExpanded ? <><Icons.ChevronUp /> Voir moins</> : <><Icons.ChevronDown /> Voir plus</>}
                      </button>
                    )}
                  </>
                )}

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="cpt-card__details">
                    <div className="cpt-detail-row">
                      <span className="cpt-detail-label">ID Projet</span>
                      <span className="cpt-detail-value">#{project.id}</span>
                    </div>
                    <div className="cpt-detail-row">
                      <span className="cpt-detail-label">Date de création</span>
                      <span className="cpt-detail-value">{formatDate(project.createdAt)}</span>
                    </div>
                    {project.duration && (
                      <div className="cpt-detail-row">
                        <span className="cpt-detail-label">Durée estimée</span>
                        <span className="cpt-detail-value">{project.duration}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Card Footer Actions */}
                <div className="cpt-card__footer">
                  <div className="cpt-card__actions">
                    <button
                      className="cpt-btn cpt-btn--details"
                      onClick={() => setExpandedId(isExpanded ? null : project.id)}
                      title={isExpanded ? "Masquer les détails" : "Afficher les détails"}
                    >
                      <Icons.Eye />
                      {isExpanded ? 'Masquer' : 'Détails'}
                    </button>
                    <button
                      className="cpt-btn cpt-btn--stats"
                      onClick={() => {
                        setSelectedProjectForStats(project);
                        setShowStatsModal(true);
                      }}
                      title="Voir les statistiques du projet"
                    >
                      <Icons.BarChart />
                      Stats
                    </button>
                    <button
                      className="cpt-btn cpt-btn--delete"
                      onClick={() => handleDeleteProject(project.id)}
                      title="Supprimer le projet"
                    >
                      <Icons.X />
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats Modal */}
      {showStatsModal && selectedProjectForStats && (
        <div className="cpt-modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="cpt-modal" onClick={e => e.stopPropagation()}>
            <div className="cpt-modal__header">
              <h3><Icons.BarChart /> Statistiques du projet</h3>
              <button className="cpt-modal__close" onClick={() => setShowStatsModal(false)}><Icons.X /></button>
            </div>
            <div className="cpt-modal__body">
              <div className="cpt-stats-item">
                <span className="cpt-stats-label">Projet</span>
                <span className="cpt-stats-value">{selectedProjectForStats.title}</span>
              </div>
              <div className="cpt-stats-item">
                <span className="cpt-stats-label">Catégorie</span>
                <span className="cpt-stats-value">{selectedProjectForStats.category || '—'}</span>
              </div>
              <div className="cpt-stats-item">
                <span className="cpt-stats-label">Budget</span>
                <span className="cpt-stats-value cpt-stats-value--price">{formatCurrency(selectedProjectForStats.budget)}</span>
              </div>
              <div className="cpt-stats-item">
                <span className="cpt-stats-label">Candidatures</span>
                <span className="cpt-stats-value">{selectedProjectForStats.candidatesCount || 0}</span>
              </div>
              <div className="cpt-stats-item">
                <span className="cpt-stats-label">Statut</span>
                <span className="cpt-stats-value">{STATUS_CONFIG[selectedProjectForStats.status]?.label || selectedProjectForStats.status}</span>
              </div>
              <div className="cpt-stats-item">
                <span className="cpt-stats-label">Créé le</span>
                <span className="cpt-stats-value">{formatDate(selectedProjectForStats.createdAt)}</span>
              </div>
              {selectedProjectForStats.deadline && (
                <div className="cpt-stats-item">
                  <span className="cpt-stats-label">Date limite</span>
                  <span className="cpt-stats-value">{formatDate(selectedProjectForStats.deadline)}</span>
                </div>
              )}
            </div>
            <div className="cpt-modal__footer">
              <button className="cpt-btn cpt-btn--primary" onClick={() => setShowStatsModal(false)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}