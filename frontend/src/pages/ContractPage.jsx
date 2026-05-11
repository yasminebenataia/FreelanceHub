// ContractsTab.jsx - Version complète avec SVG uniquement
import React, { useState, useEffect, useCallback } from 'react';
import './ContractsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Contract: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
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
  Filter: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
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
  FileText: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  )
};

const STATUS_CONFIG = {
  ACTIVE: { bg: '#dcfce7', color: '#16a34a', label: 'Actif', icon: '🟢' },
  COMPLETED: { bg: '#dbeafe', color: '#1a56db', label: 'Terminé', icon: '✅' },
  CANCELLED: { bg: '#fef2f2', color: '#dc2626', label: 'Annulé', icon: '❌' }
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
  return amount?.toLocaleString('fr-FR') + ' DT' || '0 DT';
}

// Fonction de génération PDF du contrat
const generateContractPDF = async (contract) => {
  const pdfContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Contrat - ${contract.projectTitle}</title>
      <style>
        body { font-family: 'Helvetica', Arial, sans-serif; padding: 40px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #d4af37; padding-bottom: 20px; }
        .logo { font-size: 24px; font-weight: bold; color: #1a365d; }
        .logo span { color: #d4af37; }
        .title { font-size: 18px; font-weight: bold; margin: 20px 0; color: #1a365d; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 16px; font-weight: bold; color: #d4af37; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 15px; }
        .info-row { display: flex; margin-bottom: 10px; }
        .info-label { width: 150px; font-weight: bold; color: #64748b; }
        .info-value { flex: 1; color: #0f172a; }
        .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Freelance<span>Hub</span></div>
        <div class="title">Contrat de prestation de services</div>
      </div>
      <div class="section">
        <div class="section-title">📋 Informations du contrat</div>
        <div class="info-row"><div class="info-label">N° Contrat :</div><div class="info-value">#${contract.id}</div></div>
        <div class="info-row"><div class="info-label">Projet :</div><div class="info-value">${contract.projectTitle}</div></div>
        <div class="info-row"><div class="info-label">Montant :</div><div class="info-value"><strong>${formatCurrency(contract.price)}</strong></div></div>
        <div class="info-row"><div class="info-label">Statut :</div><div class="info-value">${contract.status === 'ACTIVE' ? 'En cours' : contract.status === 'COMPLETED' ? 'Terminé' : 'Annulé'}</div></div>
      </div>
      <div class="section">
        <div class="section-title">👥 Parties prenantes</div>
        <div class="info-row"><div class="info-label">Client :</div><div class="info-value">${contract.clientName}</div></div>
        <div class="info-row"><div class="info-label">Email client :</div><div class="info-value">${contract.clientEmail || 'Non renseigné'}</div></div>
        <div class="info-row"><div class="info-label">Freelance :</div><div class="info-value">${contract.freelanceName}</div></div>
      </div>
      <div class="footer"><p>Document généré automatiquement par FreelanceHub</p><p>© ${new Date().getFullYear()} FreelanceHub</p></div>
    </body>
    </html>
  `;
  const blob = new Blob([pdfContent], { type: 'text/html' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `contrat_${contract.projectTitle.replace(/[^a-z0-9]/gi, '_')}_${contract.id}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
  alert(`📄 Contrat téléchargé ! Ouvrez le fichier dans votre navigateur pour l\'imprimer en PDF.`);
};

export default function ContractsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [exportingId, setExportingId] = useState(null);

  const fetchContracts = useCallback(async () => {
    if (!userId || !token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/contracts/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setContracts(Array.isArray(data) ? data : []);
    } catch {
      setContracts([]);
      setErrorMsg('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const handleExportPDF = async (contract) => {
    setExportingId(contract.id);
    try {
      await generateContractPDF(contract);
      setSuccessMsg('Contrat exporté avec succès !');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      setErrorMsg('Erreur lors de l\'export');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setExportingId(null);
    }
  };

  const filteredContracts = contracts.filter(contract => {
    const matchSearch = contract.projectTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        contract.clientName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || contract.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: contracts.length,
    active: contracts.filter(c => c.status === 'ACTIVE').length,
    completed: contracts.filter(c => c.status === 'COMPLETED').length,
    cancelled: contracts.filter(c => c.status === 'CANCELLED').length,
    totalAmount: contracts.reduce((sum, c) => sum + (c.price || 0), 0)
  };

  if (loading) {
    return (
      <div className="contracts-loading">
        <Icons.Loading />
        <span>Chargement de vos contrats...</span>
      </div>
    );
  }

  return (
    <div className="contracts-tab">
      {successMsg && <div className="contracts-toast contracts-toast--success"><Icons.Completed /> {successMsg}</div>}
      {errorMsg && <div className="contracts-toast contracts-toast--error"><Icons.Cancelled /> {errorMsg}</div>}

      <div className="contracts-header">
        <div>
          <h1 className="contracts-header__title">
            <Icons.Contract />
            Mes contrats
          </h1>
          <p className="contracts-header__sub">Gérez tous vos contrats en un seul endroit</p>
        </div>
        <div className="contracts-stats">
          <div className="contracts-stat contracts-stat--active">
            <div className="contracts-stat__icon"><Icons.Active /></div>
            <div>
              <div className="contracts-stat__value">{stats.active}</div>
              <div className="contracts-stat__label">Actifs</div>
            </div>
          </div>
          <div className="contracts-stat contracts-stat--completed">
            <div className="contracts-stat__icon"><Icons.Completed /></div>
            <div>
              <div className="contracts-stat__value">{stats.completed}</div>
              <div className="contracts-stat__label">Terminés</div>
            </div>
          </div>
          <div className="contracts-stat contracts-stat--amount">
            <div className="contracts-stat__icon"><Icons.Price /></div>
            <div>
              <div className="contracts-stat__value">{stats.totalAmount.toLocaleString('fr-FR')} DT</div>
              <div className="contracts-stat__label">Volume total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="contracts-search-bar">
        <div className="contracts-search">
          <Icons.Search />
          <input
            type="text"
            placeholder="Rechercher par projet ou client..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="contracts-filter-chips">
          <button
            className={`contracts-chip ${filterStatus === 'ALL' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('ALL')}
          >
            Tous ({stats.total})
          </button>
          <button
            className={`contracts-chip ${filterStatus === 'ACTIVE' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('ACTIVE')}
          >
            🟢 Actifs ({stats.active})
          </button>
          <button
            className={`contracts-chip ${filterStatus === 'COMPLETED' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('COMPLETED')}
          >
            ✅ Terminés ({stats.completed})
          </button>
          <button
            className={`contracts-chip ${filterStatus === 'CANCELLED' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('CANCELLED')}
          >
            ❌ Annulés ({stats.cancelled})
          </button>
        </div>
      </div>

      {filteredContracts.length === 0 ? (
        <div className="contracts-empty">
          <Icons.Inbox />
          <h3>Aucun contrat</h3>
          <p>
            {filterStatus === 'ALL'
              ? 'Vos contrats apparaîtront ici une fois vos candidatures acceptées'
              : `Aucun contrat ${filterStatus === 'ACTIVE' ? 'actif' : filterStatus === 'COMPLETED' ? 'terminé' : 'annulé'}`}
          </p>
        </div>
      ) : (
        <div className="contracts-list">
          {filteredContracts.map(contract => {
            const status = STATUS_CONFIG[contract.status] || STATUS_CONFIG.ACTIVE;
            const isExpanded = expandedId === contract.id;
            const isExporting = exportingId === contract.id;

            return (
              <div key={contract.id} className={`contracts-card contracts-card--${contract.status.toLowerCase()}`}>
                <div className="contracts-card__header">
                  <div className="contracts-card__left">
                    <h3 className="contracts-card__title">{contract.projectTitle}</h3>
                    <div className="contracts-card__meta">
                      <span><Icons.User /> {contract.clientName}</span>
                      <span><Icons.Calendar /> {formatDate(contract.createdAt)}</span>
                    </div>
                  </div>
                  <div className="contracts-card__right">
                    <div className="contracts-card__price">{formatCurrency(contract.price)}</div>
                    <span className="contracts-status" style={{ backgroundColor: status.bg, color: status.color }}>
                      {status.icon} {status.label}
                    </span>
                  </div>
                </div>

                {contract.projectDescription && (
                  <p className={`contracts-card__desc ${isExpanded ? 'contracts-card__desc--expanded' : ''}`}>
                    {isExpanded ? contract.projectDescription : `${contract.projectDescription.substring(0, 100)}...`}
                    {contract.projectDescription.length > 100 && (
                      <button className="contracts-card__expand" onClick={() => setExpandedId(isExpanded ? null : contract.id)}>
                        {isExpanded ? <Icons.ChevronUp /> : <Icons.ChevronDown />}
                        {isExpanded ? 'Voir moins' : 'Voir plus'}
                      </button>
                    )}
                  </p>
                )}

                {isExpanded && (
                  <div className="contracts-card__details">
                    <div className="contracts-detail-row">
                      <span className="contracts-detail-label">ID Contrat</span>
                      <span className="contracts-detail-value">#{contract.id}</span>
                    </div>
                    <div className="contracts-detail-row">
                      <span className="contracts-detail-label">Date de création</span>
                      <span className="contracts-detail-value">{formatDate(contract.createdAt)}</span>
                    </div>
                    {contract.startDate && (
                      <div className="contracts-detail-row">
                        <span className="contracts-detail-label">Date de début</span>
                        <span className="contracts-detail-value">{formatDate(contract.startDate)}</span>
                      </div>
                    )}
                    {contract.endDate && (
                      <div className="contracts-detail-row">
                        <span className="contracts-detail-label">Date de fin</span>
                        <span className="contracts-detail-value">{formatDate(contract.endDate)}</span>
                      </div>
                    )}
                    {contract.completedAt && (
                      <div className="contracts-detail-row">
                        <span className="contracts-detail-label">Date de complétion</span>
                        <span className="contracts-detail-value">{formatDate(contract.completedAt)}</span>
                      </div>
                    )}
                    {contract.terms && (
                      <div className="contracts-detail-row contracts-detail-row--full">
                        <span className="contracts-detail-label">Conditions</span>
                        <span className="contracts-detail-value">{contract.terms}</span>
                      </div>
                    )}
                   {contract.status === 'COMPLETED' && (
                     <span className="contracts-badge-completed">
                       <Icons.Completed /> Terminé
                     </span>
                   )}
                  </div>
                )}

                <div className="contracts-card__footer">
                  <button className="contracts-btn contracts-btn--details" onClick={() => setExpandedId(isExpanded ? null : contract.id)}>
                    <Icons.Eye />
                    {isExpanded ? 'Masquer' : 'Détails'}
                  </button>
                  <button
                    className="contracts-btn contracts-btn--pdf"
                    onClick={() => handleExportPDF(contract)}
                    disabled={isExporting}
                  >
                    {isExporting ? <Icons.Loading /> : <Icons.Download />}
                    {isExporting ? '...' : 'PDF'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .contracts-search-bar {
          margin-bottom: 1.5rem;
          padding: 0 0.5rem;
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          align-items: center;
        }
        .contracts-search {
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
        .contracts-search svg {
          width: 18px;
          height: 18px;
          color: #94a3b8;
        }
        .contracts-search input {
          flex: 1;
          border: none;
          outline: none;
          font-size: 0.85rem;
          font-family: inherit;
        }
        .contracts-search:focus-within {
          border-color: #d4af37;
          box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
        }
        .contracts-stat--amount {
          border-left: 3px solid #d4af37;
        }
        .contracts-card__desc--expanded {
          display: block;
        }
        .contracts-card__expand {
          background: none;
          border: none;
          color: #1a56db;
          font-size: 0.7rem;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          margin-left: 5px;
        }
        .contracts-card__expand svg {
          width: 12px;
          height: 12px;
        }
        .contracts-detail-success {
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
        .contracts-detail-success svg {
          width: 14px;
          height: 14px;
        }
        .contracts-card--completed {
          border-left: 3px solid #1a56db;
          background: #f8fafc;
        }
        .contracts-card--cancelled {
          border-left: 3px solid #dc2626;
          background: #fef2f2;
          opacity: 0.85;
        }
        .contracts-card--active {
          border-left: 3px solid #16a34a;
        }
        @media (max-width: 768px) {
          .contracts-search-bar {
            flex-direction: column;
          }
          .contracts-search {
            width: 100%;
          }
          .contracts-filter-chips {
            flex-wrap: wrap;
          }
          .contracts-card__header {
            flex-direction: column;
            align-items: flex-start;
          }
          .contracts-card__right {
            text-align: left;
            margin-top: 8px;
          }
          .contracts-card__footer {
            flex-direction: column;
          }
          .contracts-btn {
            justify-content: center;
          }
        }
        @media (max-width: 640px) {
          .contracts-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .contracts-stats {
            width: 100%;
            flex-wrap: wrap;
          }
          .contracts-stat {
            flex: 1;
            min-width: 100px;
          }
          .contracts-filter-chips {
            gap: 6px;
          }
          .contracts-chip {
            padding: 4px 12px;
            font-size: 0.7rem;
          }

      .contracts-badge-completed {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: #dbeafe;
        color: #1a56db;
        padding: 2px 8px;
        border-radius: 20px;
        font-size: 0.65rem;
        font-weight: 600;
        width: fit-content;
        margin: 4px 0;
      }

      .contracts-badge-completed svg {
        width: 10px;
        height: 10px;
      }
        }
      `}</style>
    </div>
  );
}