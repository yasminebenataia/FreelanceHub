// src/pages/components/proposals/ProposalsTab.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './ProposalsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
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
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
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
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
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
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Filter: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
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
  Printer: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 9V3h12v6" />
      <rect x="4" y="9" width="16" height="10" rx="2" />
      <path d="M6 19v2h12v-2" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
};

const STATUS_CONFIG = {
  PENDING: { bg: '#fef3c7', color: '#d97706', label: 'En attente', icon: '⏳' },
  ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée', icon: '✅' },
  REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée', icon: '❌' }
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function getAvatarColor(id) {
  const colors = ['#1a56db', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
  return colors[(id || 0) % colors.length];
}

// Fonction de génération PDF
const generateProposalPDF = async (proposal, freelanceName) => {
  // Créer un contenu HTML pour le PDF
  const pdfContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Candidature - ${proposal.project}</title>
      <style>
        body {
          font-family: 'Helvetica', Arial, sans-serif;
          padding: 40px;
          color: #333;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #d4af37;
        }
        .logo {
          font-size: 24px;
          font-weight: bold;
          color: #1a365d;
        }
        .logo span {
          color: #d4af37;
        }
        .title {
          font-size: 20px;
          font-weight: bold;
          margin: 20px 0;
          color: #1a365d;
        }
        .section {
          margin-bottom: 25px;
        }
        .section-title {
          font-size: 16px;
          font-weight: bold;
          color: #d4af37;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 5px;
          margin-bottom: 15px;
        }
        .info-row {
          display: flex;
          margin-bottom: 10px;
        }
        .info-label {
          width: 150px;
          font-weight: bold;
          color: #64748b;
        }
        .info-value {
          flex: 1;
          color: #0f172a;
        }
        .message-box {
          background: #f8fafc;
          padding: 15px;
          border-radius: 8px;
          border-left: 3px solid #d4af37;
          margin-top: 10px;
        }
        .status {
          display: inline-block;
          padding: 5px 15px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: bold;
        }
        .status-pending { background: #fef3c7; color: #d97706; }
        .status-accepted { background: #dcfce7; color: #16a34a; }
        .status-rejected { background: #fef2f2; color: #dc2626; }
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          text-align: center;
          font-size: 10px;
          color: #94a3b8;
          border-top: 1px solid #e2e8f0;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Freelance<span>Hub</span></div>
        <div class="title">Détail de votre candidature</div>
      </div>

      <div class="section">
        <div class="section-title">📋 Informations générales</div>
        <div class="info-row">
          <div class="info-label">ID Candidature :</div>
          <div class="info-value">#${proposal.id}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Projet :</div>
          <div class="info-value">${proposal.project}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Client :</div>
          <div class="info-value">${proposal.clientName || 'Non spécifié'}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Date d'envoi :</div>
          <div class="info-value">${formatDate(proposal.createdAt)}</div>
        </div>
        <div class="info-row">
          <div class="info-label">Montant proposé :</div>
          <div class="info-value"><strong>${proposal.price?.toLocaleString('fr-FR')} DT</strong></div>
        </div>
        <div class="info-row">
          <div class="info-label">Statut :</div>
          <div class="info-value">
            <span class="status status-${proposal.status?.toLowerCase()}">
              ${proposal.status === 'PENDING' ? 'En attente' : proposal.status === 'ACCEPTED' ? 'Acceptée' : 'Refusée'}
            </span>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">💬 Message de motivation</div>
        <div class="message-box">
          ${proposal.message || 'Aucun message fourni'}
        </div>
      </div>

      <div class="footer">
        <p>Document généré automatiquement par FreelanceHub</p>
        <p>© ${new Date().getFullYear()} FreelanceHub - Tous droits réservés</p>
      </div>
    </body>
    </html>
  `;

  // Créer un Blob et télécharger
  const blob = new Blob([pdfContent], { type: 'text/html' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `candidature_${proposal.project.replace(/[^a-z0-9]/gi, '_')}_${proposal.id}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);

  alert(`📄 Le document "${link.download}" a été téléchargé. Ouvrez-le dans votre navigateur pour l\'imprimer en PDF.`);
};

export default function ProposalsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const firstName = localStorage.getItem('firstName') || 'Freelance';

  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [exportingId, setExportingId] = useState(null);

  const fetchProposals = useCallback(async () => {
    if (!userId || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/proposals/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProposals(Array.isArray(data) ? data : []);
    } catch {
      setProposals([]);
      setErrorMsg('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  const handleExportPDF = async (proposal) => {
    setExportingId(proposal.id);
    try {
      await generateProposalPDF(proposal, firstName);
      setSuccessMsg('Document exporté avec succès !');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (error) {
      setErrorMsg('Erreur lors de l\'export');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setExportingId(null);
    }
  };

  // Ajouter cette fonction après handleExportPDF
  const handleViewContract = (proposal) => {
    // Rediriger vers l'onglet des contrats ou vers la page du contrat
    // Option 1: Changer l'onglet actif dans le parent
    if (window.parent && window.parent.postMessage) {
      window.parent.postMessage({ type: 'changeTab', tab: 'contracts' }, '*');
    }
    // Option 2: Rediriger directement
    window.location.hash = '#/dashboard/freelance?tab=contracts';

    // Alternative: ouvrir une modale avec le contrat
    alert(`Contrat pour le projet "${proposal.project}" - Fonctionnalité disponible dans l'onglet "Mes contrats"`);
  };

  const filteredProposals = proposals.filter(p => {
    const matchSearch = p.project?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        p.message?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: proposals.length,
    pending: proposals.filter(p => p.status === 'PENDING').length,
    accepted: proposals.filter(p => p.status === 'ACCEPTED').length,
    rejected: proposals.filter(p => p.status === 'REJECTED').length,
    acceptanceRate: proposals.length > 0 ? Math.round((proposals.filter(p => p.status === 'ACCEPTED').length / proposals.length) * 100) : 0
  };

  if (loading) {
    return (
      <div className="proposals-loading">
        <Icons.Loading />
        <span>Chargement de vos candidatures...</span>
      </div>
    );
  }

  return (
    <div className="proposals-tab">
      {successMsg && <div className="proposals-toast proposals-toast--success"><Icons.Check /> {successMsg}</div>}
      {errorMsg && <div className="proposals-toast proposals-toast--error"><Icons.Close /> {errorMsg}</div>}

      <div className="proposals-header">
        <div>
          <h1 className="proposals-header__title">
            <Icons.Proposal />
            Mes candidatures
          </h1>
          <p className="proposals-header__sub">Suivez l'état de vos candidatures</p>
        </div>
        <div className="proposals-stats">
          <div className="proposals-stat proposals-stat--pending">
            <div className="proposals-stat__icon"><Icons.Clock /></div>
            <div>
              <div className="proposals-stat__value">{stats.pending}</div>
              <div className="proposals-stat__label">En attente</div>
            </div>
          </div>
          <div className="proposals-stat proposals-stat--accepted">
            <div className="proposals-stat__icon"><Icons.Check /></div>
            <div>
              <div className="proposals-stat__value">{stats.accepted}</div>
              <div className="proposals-stat__label">Acceptées</div>
            </div>
          </div>
          <div className="proposals-stat proposals-stat--rate">
            <div className="proposals-stat__icon"><Icons.Award /></div>
            <div>
              <div className="proposals-stat__value">{stats.acceptanceRate}%</div>
              <div className="proposals-stat__label">Taux réussite</div>
            </div>
          </div>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="proposals-search-bar">
        <div className="proposals-search">
          <Icons.Search />
          <input
            type="text"
            placeholder="Rechercher par projet ou message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="proposals-filter-chips">
          {[
            { key: 'ALL', label: 'Toutes', count: stats.total },
            { key: 'PENDING', label: 'En attente', count: stats.pending },
            { key: 'ACCEPTED', label: 'Acceptées', count: stats.accepted },
            { key: 'REJECTED', label: 'Refusées', count: stats.rejected }
          ].map(filter => (
            <button
              key={filter.key}
              className={`proposals-chip ${filterStatus === filter.key ? 'proposals-chip--active' : ''}`}
              onClick={() => setFilterStatus(filter.key)}
            >
              {filter.label}
              <span className="proposals-chip__count">{filter.count}</span>
            </button>
          ))}
        </div>
      </div>

      {filteredProposals.length === 0 ? (
        <div className="proposals-empty">
          <div className="proposals-empty__icon"><Icons.Inbox /></div>
          <h3 className="proposals-empty__title">Aucune candidature</h3>
          <p className="proposals-empty__sub">
            {filterStatus === 'ALL'
              ? 'Vous n\'avez pas encore postulé à des projets'
              : `Aucune candidature ${filterStatus === 'PENDING' ? 'en attente' : filterStatus === 'ACCEPTED' ? 'acceptée' : 'refusée'}`}
          </p>
          <button className="proposals-empty__btn" onClick={() => window.location.href = '/dashboard/freelance?tab=projects'}>
            <Icons.Send /> Trouver des projets
          </button>
        </div>
      ) : (
        <div className="proposals-list">
          {filteredProposals.map(proposal => {
            const status = STATUS_CONFIG[proposal.status] || STATUS_CONFIG.PENDING;
            const avatarColor = getAvatarColor(proposal.id);
            const initials = getInitials(proposal.freelanceName || firstName);
            const isExpanded = selectedProposal?.id === proposal.id;
            const isExporting = exportingId === proposal.id;

            return (
              <div key={proposal.id} className={`proposals-card proposals-card--${proposal.status.toLowerCase()}`}>
                <div className="proposals-card__header">
                  <div className="proposals-card__left">
                    <div className="proposals-avatar" style={{ backgroundColor: avatarColor }}>
                      {initials}
                    </div>
                    <div>
                      <h3 className="proposals-card__title">{proposal.project}</h3>
                      <div className="proposals-card__meta">
                        <span><Icons.User /> {proposal.freelanceName || firstName}</span>
                        <span><Icons.Calendar /> {formatDate(proposal.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="proposals-card__right">
                    <div className="proposals-card__price">{proposal.price?.toLocaleString('fr-FR')} DT</div>
                    <span className="proposals-status" style={{ backgroundColor: status.bg, color: status.color }}>
                      {status.icon} {status.label}
                    </span>
                  </div>
                </div>

                {proposal.message && (
                  <div className={`proposals-card__message ${!isExpanded ? 'proposals-card__message--collapsed' : ''}`}>
                    <p>"{proposal.message}"</p>
                  </div>
                )}

                {proposal.message && proposal.message.length > 150 && (
                  <button className="proposals-expand-btn" onClick={() => setSelectedProposal(isExpanded ? null : proposal)}>
                    {isExpanded ? <Icons.ChevronUp /> : <Icons.ChevronDown />}
                    {isExpanded ? 'Voir moins' : 'Voir plus'}
                  </button>
                )}

                {isExpanded && (
                  <div className="proposals-card__details">
                    <div className="proposals-detail-row">
                      <span className="proposals-detail-label">ID Candidature</span>
                      <span className="proposals-detail-value">#{proposal.id}</span>
                    </div>
                    <div className="proposals-detail-row">
                      <span className="proposals-detail-label">Date d'envoi</span>
                      <span className="proposals-detail-value">{formatDate(proposal.createdAt)}</span>
                    </div>
                    <div className="proposals-detail-row">
                      <span className="proposals-detail-label">Montant proposé</span>
                      <span className="proposals-detail-value">{proposal.price?.toLocaleString('fr-FR')} DT</span>
                    </div>
                    <div className="proposals-detail-row">
                      <span className="proposals-detail-label">Statut actuel</span>
                      <span className="proposals-detail-value">{status.label}</span>
                    </div>
                    {proposal.status === 'ACCEPTED' && (
                      <span className="proposals-badge-accepted">
                        <Icons.Check /> Acceptée
                      </span>
                    )}
                    {proposal.status === 'REJECTED' && (
                      <div className="proposals-detail-error">
                        <Icons.Close /> Cette candidature n'a pas été retenue.
                      </div>
                    )}
                  </div>
                )}

                <div className="proposals-card__footer">
                  <button className="proposals-btn proposals-btn--details" onClick={() => setSelectedProposal(isExpanded ? null : proposal)}>
                    <Icons.Eye />
                    {isExpanded ? 'Masquer détails' : 'Voir détails'}
                  </button>
                  <button
                    className="proposals-btn proposals-btn--pdf"
                    onClick={() => handleExportPDF(proposal)}
                    disabled={isExporting}
                  >
                    {isExporting ? <Icons.Loading /> : <Icons.Download />}
                    {isExporting ? 'Export...' : 'Exporter PDF'}
                  </button>
                 {proposal.status === 'ACCEPTED' && (
                   <button className="proposals-btn proposals-btn--contract" onClick={() => handleViewContract(proposal)}>
                     <Icons.FileText />
                     Voir contrat
                   </button>
                 )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .proposals-search-bar {
          margin-bottom: 1.5rem;
          padding: 0 0.5rem;
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          align-items: center;
        }
        .proposals-search {
          flex: 1;
          min-width: 250px;
          display: flex;
          align-items: center;
          gap: 10px;
          background: white;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          padding: 0.6rem 1rem;
          transition: all 0.2s;
        }
        .proposals-search svg {
          width: 18px;
          height: 18px;
          color: #94a3b8;
        }
        .proposals-search input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 0.85rem;
          font-family: inherit;
        }
        .proposals-search:focus-within {
          border-color: #d4af37;
          box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
        }
        .proposals-stat--rate {
          border-left: 3px solid #d4af37;
        }
        .proposals-card__message--collapsed {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .proposals-expand-btn {
          background: none;
          border: none;
          color: #1a56db;
          font-size: 0.7rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 4px;
          margin-top: 4px;
        }
        .proposals-expand-btn svg {
          width: 12px;
          height: 12px;
        }
        .proposals-detail-success {
          background: #dcfce7;
          color: #16a34a;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 0.75rem;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 8px;
        }
        .proposals-detail-error {
          background: #fef2f2;
          color: #dc2626;
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 0.75rem;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 8px;
        }
        .proposals-btn--contract {
          background: #ede9fe;
          color: #7c3aed;
        }
        .proposals-btn--contract:hover {
          background: #7c3aed;
          color: white;
        }
        .proposals-empty__btn {
          margin-top: 1rem;
          padding: 8px 20px;
          background: linear-gradient(135deg, #1a56db, #7c3aed);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .proposals-empty__btn svg {
          width: 16px;
          height: 16px;
        }
    .proposals-btn--contract {
      background: #dcfce7;
      color: #16a34a;
      padding: 5px 12px;
      font-size: 0.7rem;
      border-radius: 6px;
    }
    .proposals-btn--contract:hover {
      background: #16a34a;
      color: white;
      transform: translateY(-1px);
    }
    .proposals-btn--contract svg {
      width: 12px;
      height: 12px;
    }

.proposals-badge-accepted {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: #dcfce7;
  color: #16a34a;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 0.65rem;
  font-weight: 600;
  margin: 0.5rem 0;
  width: fit-content;
}

.proposals-badge-accepted svg {
  width: 10px;
  height: 10px;
}
      `}</style>
    </div>
  );
}