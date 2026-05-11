// src/pages/components/earnings/EarningsTab.jsx
import React, { useState, useEffect, useCallback } from 'react';
import './EarningsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Earnings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
  Wallet: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 6.5h-4a4 4 0 0 0 0 8h4" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <circle cx="17" cy="12" r="1" fill="currentColor" />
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
  TrendingUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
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
  ChevronLeft: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  ChevronRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
  return (amount || 0).toLocaleString('fr-FR') + ' DT';
}

// ==================== COMPOSANT PRINCIPAL ====================
export default function EarningsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear());
  const [filterMonth, setFilterMonth] = useState('all');
  const [expandedItem, setExpandedItem] = useState(null);
  const [exporting, setExporting] = useState(false);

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
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  // ✅ Calcul des 12 derniers mois (affichage graphique)
  // ✅ Correction de la fonction getLast12MonthsData()
  const getLast12MonthsData = () => {
    const monthsData = [];
    const now = new Date();

    // Récupérer TOUS les contrats (même ceux sans completedAt)
    // Pour les contrats terminés, on utilise completedAt
    // Pour les contrats actifs, on utilise createdAt
    const eligibleContracts = contracts.filter(c =>
      c.status === 'COMPLETED' || c.status === 'ACTIVE'
    );

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthName = date.toLocaleString('fr-FR', { month: 'short' });

      let amount = 0;
      let count = 0;

      eligibleContracts.forEach(contract => {
        // Utiliser completedAt si dispo, sinon createdAt
        const contractDate = contract.completedAt
          ? new Date(contract.completedAt)
          : new Date(contract.createdAt);

        if (contractDate.getFullYear() === year && contractDate.getMonth() + 1 === month) {
          // Pour les contrats ACTIFS, on n'ajoute pas au revenu total
          // car ils ne sont pas encore payés, mais on peut les compter séparément
          if (contract.status === 'COMPLETED') {
            amount += contract.price || 0;
            count++;
          }
        }
      });

      monthsData.push({
        year,
        month,
        monthName,
        amount,
        count,
        label: `${monthName} ${year.toString().slice(-2)}`
      });
    }

    return monthsData;
  };

  const monthlyData = getLast12MonthsData();
  const maxAmount = Math.max(...monthlyData.map(m => m.amount), 1);

  // Calculer les revenus par mois pour le filtre année (stats)
  const getMonthlyEarningsByYear = () => {
    const monthly = {};
    const completedContracts = contracts.filter(c => c.status === 'COMPLETED');

    completedContracts.forEach(contract => {
      const date = new Date(contract.completedAt || contract.createdAt);
      if (date.getFullYear() === filterYear) {
        const monthIndex = date.getMonth();
        const monthName = date.toLocaleString('fr-FR', { month: 'long' });

        if (!monthly[monthIndex]) {
          monthly[monthIndex] = { month: monthIndex + 1, monthName, amount: 0, count: 0 };
        }
        monthly[monthIndex].amount += contract.price || 0;
        monthly[monthIndex].count += 1;
      }
    });

    // Créer un tableau des 12 mois avec des valeurs par défaut
    const result = [];
    for (let i = 0; i < 12; i++) {
      const monthDate = new Date(filterYear, i, 1);
      const monthName = monthDate.toLocaleString('fr-FR', { month: 'long' });
      result.push({
        month: i + 1,
        monthName,
        amount: monthly[i]?.amount || 0,
        count: monthly[i]?.count || 0
      });
    }
    return result;
  };

  // Filtrer les contrats
  const getFilteredContracts = () => {
    return contracts.filter(contract => {
      const date = new Date(contract.completedAt || contract.createdAt);
      const yearMatch = date.getFullYear() === filterYear;
      const monthMatch = filterMonth === 'all' || (date.getMonth() + 1) === parseInt(filterMonth);
      return contract.status === 'COMPLETED' && yearMatch && monthMatch;
    });
  };

  const yearMonthlyData = getMonthlyEarningsByYear();
  const yearMaxAmount = Math.max(...yearMonthlyData.map(m => m.amount), 1);
  const filteredContracts = getFilteredContracts();

  const totalEarned = contracts.filter(c => c.status === 'COMPLETED').reduce((sum, c) => sum + (c.price || 0), 0);
  const pendingAmount = contracts.filter(c => c.status === 'ACTIVE').reduce((sum, c) => sum + (c.price || 0), 0);
  const completedCount = contracts.filter(c => c.status === 'COMPLETED').length;
  const activeCount = contracts.filter(c => c.status === 'ACTIVE').length;

  // Export CSV
  const exportToCSV = () => {
    setExporting(true);
    const headers = ['Date', 'Projet', 'Client', 'Montant (DT)', 'Statut', 'Date de complétion'];
    const rows = filteredContracts.map(contract => [
      formatDate(contract.createdAt),
      contract.projectTitle,
      contract.clientName,
      contract.price,
      contract.status === 'COMPLETED' ? 'Payé' : 'En attente',
      contract.completedAt ? formatDate(contract.completedAt) : ''
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(';')).join('\n');
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `revenus_${filterYear}_${filterMonth === 'all' ? 'annee' : filterMonth}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    setExporting(false);
  };

  // Export PDF
  const exportToPDF = () => {
    setExporting(true);
    const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

    const rowsHtml = filteredContracts.map(contract => `
      <tr>
        <td>${formatDate(contract.createdAt)}</td>
        <td>${contract.projectTitle || '-'}</td>
        <td>${contract.clientName || '-'}</td>
        <td class="text-right">${formatCurrency(contract.price)}</td>
        <td>${contract.status === 'COMPLETED' ? 'Payé' : 'En attente'}</td>
      </tr>
    `).join('');

    const pdfContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Historique des revenus - FreelanceHub</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Times New Roman', Times, serif; padding: 40px; color: #1a1a2e; font-size: 11pt; }
  .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #d4af37; padding-bottom: 20px; }
  .logo { font-size: 24px; font-weight: bold; color: #1a365d; }
  .logo span { color: #d4af37; }
  .title { font-size: 18px; font-weight: bold; margin-top: 10px; }
  .date { text-align: right; margin-bottom: 20px; color: #666; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
  th { background: #f1f5f9; font-weight: bold; }
  .text-right { text-align: right; }
  .summary { margin-top: 30px; padding: 15px; background: #f8fafc; border-radius: 8px; }
  .summary-row { display: flex; justify-content: space-between; margin: 5px 0; }
  .footer { margin-top: 40px; text-align: center; font-size: 9pt; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
</style>
</head>
<body>
<div class="header">
  <div class="logo">Freelance<span>Hub</span></div>
  <div class="title">Historique des revenus</div>
</div>
<div class="date">Généré le : ${today}</div>

<table>
  <thead><tr><th>Date</th><th>Projet</th><th>Client</th><th class="text-right">Montant</th><th>Statut</th></tr></thead>
  <tbody>${rowsHtml || '<tr><td colspan="5" class="text-center">Aucune donnée</td></tr>'}</tbody>
</table>

<div class="summary">
  <div class="summary-row"><strong>Période :</strong><span>${filterMonth === 'all' ? 'Année ' + filterYear : new Date(filterYear, parseInt(filterMonth)-1).toLocaleString('fr-FR', { month: 'long' }) + ' ' + filterYear}</span></div>
  <div class="summary-row"><strong>Nombre de projets :</strong><span>${filteredContracts.length}</span></div>
  <div class="summary-row"><strong>Montant total :</strong><span><strong>${formatCurrency(filteredContracts.reduce((sum, c) => sum + (c.price || 0), 0))}</strong></span></div>
</div>

<div class="footer">
  <p>FreelanceHub – www.freelancehub.com</p>
  <p>Document généré automatiquement</p>
</div>
</body>
</html>`;

    const blob = new Blob([pdfContent], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `rapport_revenus_${filterYear}_${filterMonth === 'all' ? 'annee' : filterMonth}.html`;
    link.click();
    URL.revokeObjectURL(link.href);
    setExporting(false);
  };

  // Années disponibles pour le filtre
  const availableYears = [...new Set(contracts.map(c => {
    const date = new Date(c.completedAt || c.createdAt);
    return date.getFullYear();
  }))].filter(y => y).sort((a, b) => b - a);

  if (availableYears.length === 0 && new Date().getFullYear()) {
    availableYears.push(new Date().getFullYear());
  }

  const months = [
    { value: 'all', label: 'Tous les mois' },
    { value: '1', label: 'Janvier' }, { value: '2', label: 'Février' },
    { value: '3', label: 'Mars' }, { value: '4', label: 'Avril' },
    { value: '5', label: 'Mai' }, { value: '6', label: 'Juin' },
    { value: '7', label: 'Juillet' }, { value: '8', label: 'Août' },
    { value: '9', label: 'Septembre' }, { value: '10', label: 'Octobre' },
    { value: '11', label: 'Novembre' }, { value: '12', label: 'Décembre' }
  ];

  if (loading) {
    return (
      <div className="earnings-loading">
        <Icons.Loading />
        <span>Chargement de vos revenus...</span>
      </div>
    );
  }

  return (
    <div className="earnings-tab">
      <div className="earnings-header">
        <div>
          <h1 className="earnings-header__title">
            <Icons.Earnings />
            Revenus & Paiements
          </h1>
          <p className="earnings-header__sub">Suivez vos gains et exportez votre historique</p>
        </div>
        <div className="earnings-export-buttons">
          <button className="earnings-export-btn earnings-export-btn--csv" onClick={exportToCSV} disabled={exporting}>
            <Icons.Download />
            {exporting ? 'Export...' : 'CSV'}
          </button>
          <button className="earnings-export-btn earnings-export-btn--pdf" onClick={exportToPDF} disabled={exporting}>
            <Icons.Download />
            {exporting ? 'Export...' : 'PDF'}
          </button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="earnings-summary">
        <div className="earnings-card earnings-card--total">
          <div className="earnings-card__icon"><Icons.Wallet /></div>
          <div className="earnings-card__value">{formatCurrency(totalEarned)}</div>
          <div className="earnings-card__label">Total gagné</div>
        </div>
        <div className="earnings-card earnings-card--pending">
          <div className="earnings-card__icon"><Icons.Clock /></div>
          <div className="earnings-card__value">{formatCurrency(pendingAmount)}</div>
          <div className="earnings-card__label">En cours / à venir</div>
        </div>
        <div className="earnings-card earnings-card--paid">
          <div className="earnings-card__icon"><Icons.Check /></div>
          <div className="earnings-card__value">{completedCount}</div>
          <div className="earnings-card__label">Projets complétés</div>
        </div>
        <div className="earnings-card earnings-card--projects">
          <div className="earnings-card__icon"><Icons.Briefcase /></div>
          <div className="earnings-card__value">{activeCount}</div>
          <div className="earnings-card__label">Projets actifs</div>
        </div>
      </div>

      {/* Graphique d'évolution - 12 derniers mois */}
      <div className="earnings-chart-section">
        <div className="earnings-chart__header">
          <h3 className="earnings-chart__title">
            <Icons.TrendingUp />
            Évolution des revenus (12 derniers mois)
          </h3>
          <span className="earnings-chart__year">Mois glissants</span>
        </div>
        <div className="earnings-chart-container">
          <div className="earnings-chart">
            {monthlyData.map((item, idx) => {
              const heightPercent = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
              const barHeight = Math.max(heightPercent, 4);
              return (
                <div key={idx} className="earnings-chart__bar">
                  <div
                    className="earnings-chart__bar-fill"
                    style={{ height: `${barHeight}%` }}
                  >
                    {item.amount > 0 && (
                      <span className="earnings-chart__tooltip">
                        {formatCurrency(item.amount)} ({item.count} projet{item.count > 1 ? 's' : ''})
                      </span>
                    )}
                  </div>
                  <span className="earnings-chart__label">{item.label}</span>
                </div>
              );
            })}
          </div>
          {monthlyData.every(m => m.amount === 0) && (
            <div className="earnings-chart__empty">
              <Icons.Inbox />
              <span>Aucun revenu enregistré sur les 12 derniers mois</span>
            </div>
          )}
        </div>
        <div className="earnings-chart-total">
          <span className="earnings-chart-total__label">Total 12 mois :</span>
          <span className="earnings-chart-total__value">
            {formatCurrency(monthlyData.reduce((sum, m) => sum + m.amount, 0))}
          </span>
        </div>
      </div>

      {/* Filtres */}
      <div className="earnings-filters">
        <div className="earnings-filter-group">
          <label className="earnings-filter-label"><Icons.Calendar /> Année</label>
          <select className="earnings-filter-select" value={filterYear} onChange={(e) => setFilterYear(parseInt(e.target.value))}>
            {availableYears.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="earnings-filter-group">
          <label className="earnings-filter-label"><Icons.Calendar /> Mois</label>
          <select className="earnings-filter-select" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>
            {months.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Graphique par mois de l'année sélectionnée */}
      {yearMonthlyData.some(m => m.amount > 0) && (
        <div className="earnings-chart-section earnings-chart-section--small">
          <div className="earnings-chart__header">
            <h3 className="earnings-chart__title">
              <Icons.TrendingUp />
              Répartition mensuelle - {filterYear}
            </h3>
          </div>
          <div className="earnings-chart earnings-chart--small">
            {yearMonthlyData.map((item, idx) => {
              const heightPercent = yearMaxAmount > 0 ? (item.amount / yearMaxAmount) * 100 : 0;
              return (
                <div key={idx} className="earnings-chart__bar">
                  <div
                    className="earnings-chart__bar-fill earnings-chart__bar-fill--secondary"
                    style={{ height: `${Math.max(heightPercent, 2)}%` }}
                  >
                    {item.amount > 0 && (
                      <span className="earnings-chart__tooltip">
                        {formatCurrency(item.amount)}
                      </span>
                    )}
                  </div>
                  <span className="earnings-chart__label">{item.monthName.substring(0, 3)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Historique des paiements */}
      <div className="earnings-history">
        <h3 className="earnings-history__title">
          <Icons.Calendar />
          Historique des paiements
          <span className="earnings-history__count">{filteredContracts.length} paiement(s)</span>
        </h3>

        {filteredContracts.length === 0 ? (
          <div className="earnings-empty">
            <Icons.Inbox />
            <p>Aucun paiement trouvé pour cette période</p>
          </div>
        ) : (
          <div className="earnings-table-container">
            <table className="earnings-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Projet</th>
                  <th>Client</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredContracts.map(contract => (
                  <React.Fragment key={contract.id}>
                    <tr className={expandedItem === contract.id ? 'earnings-table__row--expanded' : ''}>
                      <td className="earnings-table__date">
                        <Icons.Calendar />
                        {formatDate(contract.completedAt || contract.createdAt)}
                      </td>
                      <td className="earnings-table__project">{contract.projectTitle}</td>
                      <td>
                        <div className="earnings-client">
                          <Icons.User />
                          <span>{contract.clientName}</span>
                        </div>
                      </td>
                      <td className="earnings-table__amount">{formatCurrency(contract.price)}</td>
                      <td>
                        <span className="earnings-status earnings-status--paid">
                          <Icons.Check />
                          Payé
                        </span>
                      </td>
                      <td>
                        <button className="earnings-expand-btn" onClick={() => setExpandedItem(expandedItem === contract.id ? null : contract.id)}>
                          {expandedItem === contract.id ? <Icons.ChevronLeft /> : <Icons.ChevronRight />}
                        </button>
                      </td>
                    </tr>
                    {expandedItem === contract.id && (
                      <tr className="earnings-table__details">
                        <td colSpan="6">
                          <div className="earnings-details">
                            <div className="earnings-details__row">
                              <span className="earnings-details__label">ID Contrat :</span>
                              <span className="earnings-details__value">#{contract.id}</span>
                            </div>
                            <div className="earnings-details__row">
                              <span className="earnings-details__label">Catégorie :</span>
                              <span className="earnings-details__value">{contract.projectCategory || '-'}</span>
                            </div>
                            <div className="earnings-details__row">
                              <span className="earnings-details__label">Date de début :</span>
                              <span className="earnings-details__value">{formatDate(contract.startDate) || '-'}</span>
                            </div>
                            <div className="earnings-details__row">
                              <span className="earnings-details__label">Date de fin :</span>
                              <span className="earnings-details__value">{formatDate(contract.endDate) || '-'}</span>
                            </div>
                            {contract.projectDescription && (
                              <div className="earnings-details__row earnings-details__row--full">
                                <span className="earnings-details__label">Description :</span>
                                <span className="earnings-details__value">{contract.projectDescription.substring(0, 200)}...</span>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .earnings-tab { width: 100%; animation: earningsFadeIn 0.4s ease; }
        @keyframes earningsFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        .earnings-loading { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 3rem; color: #64748b; }
        .earnings-loading svg { width: 24px; height: 24px; animation: earningsSpin 0.8s linear infinite; }
        @keyframes earningsSpin { to { transform: rotate(360deg); } }

        .earnings-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; padding: 0 0.5rem; }
        .earnings-header__title { font-family: 'Inter', sans-serif; font-size: 1.6rem; font-weight: 800; color: #0f172a; display: flex; align-items: center; gap: 10px; }
        .earnings-header__title svg { width: 28px; height: 28px; color: #d4af37; }
        .earnings-header__sub { font-size: 0.85rem; color: #64748b; margin-top: 4px; }

        .earnings-export-buttons { display: flex; gap: 0.75rem; }
        .earnings-export-btn { display: inline-flex; align-items: center; gap: 8px; padding: 8px 18px; border: none; border-radius: 10px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .earnings-export-btn--csv { background: linear-gradient(135deg, #16a34a, #15803d); color: white; }
        .earnings-export-btn--pdf { background: linear-gradient(135deg, #dc2626, #b91c1c); color: white; }
        .earnings-export-btn:hover:not(:disabled) { transform: translateY(-2px); }
        .earnings-export-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .earnings-export-btn svg { width: 16px; height: 16px; }

        .earnings-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem; padding: 0 0.5rem; }
        .earnings-card { background: white; border-radius: 16px; padding: 1rem; display: flex; align-items: center; gap: 0.75rem; border: 1px solid #e2e8f0; transition: all 0.3s; }
        .earnings-card:hover { transform: translateY(-3px); box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
        .earnings-card__icon { width: 44px; height: 44px; background: linear-gradient(135deg, rgba(212,175,55,0.1), rgba(26,54,93,0.05)); border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .earnings-card__icon svg { width: 22px; height: 22px; color: #d4af37; }
        .earnings-card__value { font-size: 1.3rem; font-weight: 800; color: #0f172a; }
        .earnings-card__label { font-size: 0.7rem; color: #64748b; }
        .earnings-card--total { border-top: 3px solid #d4af37; }
        .earnings-card--pending { border-top: 3px solid #f59e0b; }
        .earnings-card--paid { border-top: 3px solid #16a34a; }
        .earnings-card--projects { border-top: 3px solid #1a56db; }

        .earnings-chart-section { background: white; border-radius: 16px; padding: 1.25rem; border: 1px solid #e2e8f0; margin-bottom: 1.5rem; margin: 0 0.5rem 1.5rem; }
        .earnings-chart-section--small { margin-top: 0; }
        .earnings-chart__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem; }
        .earnings-chart__title { font-size: 0.95rem; font-weight: 700; color: #0f172a; display: flex; align-items: center; gap: 8px; }
        .earnings-chart__title svg { width: 18px; height: 18px; color: #d4af37; }
        .earnings-chart__year { font-size: 0.7rem; color: #94a3b8; background: #f1f5f9; padding: 4px 10px; border-radius: 20px; }

        .earnings-chart-container { position: relative; }
        .earnings-chart { display: flex; align-items: flex-end; gap: 6px; height: 220px; padding: 1rem 0; }
        .earnings-chart--small { height: 160px; }
        .earnings-chart__bar { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; height: 100%; min-width: 30px; }
        .earnings-chart__bar-fill { width: 100%; max-width: 40px; background: linear-gradient(180deg, #d4af37, #b8941e); border-radius: 6px 6px 0 0; transition: height 0.5s ease-out; position: relative; cursor: pointer; min-height: 4px; }
        .earnings-chart__bar-fill--secondary { background: linear-gradient(180deg, #1a56db, #7c3aed); }
        .earnings-chart__tooltip { position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%) translateY(-4px); background: #0f172a; color: white; font-size: 0.65rem; padding: 4px 8px; border-radius: 6px; white-space: nowrap; opacity: 0; transition: opacity 0.2s; pointer-events: none; z-index: 10; }
        .earnings-chart__bar-fill:hover .earnings-chart__tooltip { opacity: 1; }
        .earnings-chart__label { font-size: 0.6rem; color: #64748b; text-align: center; white-space: nowrap; }
        .earnings-chart__empty { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #94a3b8; background: rgba(255,255,255,0.9); border-radius: 12px; }
        .earnings-chart__empty svg { width: 40px; height: 40px; }

        .earnings-chart-total { text-align: right; margin-top: 0.5rem; padding-top: 0.5rem; border-top: 1px solid #e2e8f0; }
        .earnings-chart-total__label { font-size: 0.75rem; color: #64748b; }
        .earnings-chart-total__value { font-size: 1rem; font-weight: 800; color: #d4af37; margin-left: 8px; }

        .earnings-filters { display: flex; gap: 1rem; margin-bottom: 1.5rem; padding: 0 0.5rem; flex-wrap: wrap; }
        .earnings-filter-group { display: flex; align-items: center; gap: 0.5rem; background: white; border: 1px solid #e2e8f0; border-radius: 10px; padding: 0.4rem 0.8rem; }
        .earnings-filter-label { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: #64748b; }
        .earnings-filter-label svg { width: 14px; height: 14px; }
        .earnings-filter-select { border: none; background: transparent; font-size: 0.8rem; font-weight: 500; color: #0f172a; outline: none; cursor: pointer; }

        .earnings-history { background: white; border-radius: 16px; padding: 1.25rem; border: 1px solid #e2e8f0; margin: 0 0.5rem; }
        .earnings-history__title { font-size: 0.95rem; font-weight: 700; color: #0f172a; display: flex; align-items: center; gap: 8px; margin-bottom: 1rem; flex-wrap: wrap; }
        .earnings-history__title svg { width: 18px; height: 18px; color: #d4af37; }
        .earnings-history__count { margin-left: auto; font-size: 0.7rem; color: #94a3b8; font-weight: normal; }

        .earnings-table-container { overflow-x: auto; }
        .earnings-table { width: 100%; border-collapse: collapse; }
        .earnings-table th { text-align: left; padding: 0.75rem; font-size: 0.7rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; }
        .earnings-table td { padding: 0.75rem; font-size: 0.85rem; border-bottom: 1px solid #e2e8f0; color: #0f172a; vertical-align: middle; }
        .earnings-table tr:hover td { background: #f8fafc; }
        .earnings-table__row--expanded td { background: #eff6ff; }
        .earnings-table__project { font-weight: 600; }
        .earnings-table__amount { font-weight: 700; color: #d4af37; }
        .earnings-table__date { display: flex; align-items: center; gap: 6px; color: #64748b; font-size: 0.75rem; }
        .earnings-table__date svg { width: 14px; height: 14px; }

        .earnings-client { display: flex; align-items: center; gap: 6px; }
        .earnings-client svg { width: 14px; height: 14px; color: #64748b; }

        .earnings-status { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 100px; font-size: 0.7rem; font-weight: 600; }
        .earnings-status--paid { background: #dcfce7; color: #16a34a; }

        .earnings-expand-btn { background: none; border: none; cursor: pointer; padding: 4px; border-radius: 4px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
        .earnings-expand-btn svg { width: 16px; height: 16px; color: #64748b; }
        .earnings-expand-btn:hover { background: #e2e8f0; }

        .earnings-table__details td { padding: 0; border-bottom: 1px solid #e2e8f0; }
        .earnings-details { padding: 1rem; background: #f8fafc; margin: 0 0.75rem 0.75rem 0.75rem; border-radius: 10px; }
        .earnings-details__row { display: flex; padding: 4px 0; font-size: 0.75rem; }
        .earnings-details__label { width: 100px; color: #64748b; }
        .earnings-details__value { flex: 1; color: #0f172a; word-break: break-word; }
        .earnings-details__row--full { flex-direction: column; }
        .earnings-details__row--full .earnings-details__label { margin-bottom: 4px; }

        .earnings-empty { text-align: center; padding: 2rem; color: #94a3b8; display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .earnings-empty svg { width: 48px; height: 48px; }

        @media (max-width: 968px) { .earnings-summary { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) {
          .earnings-summary { grid-template-columns: 1fr; }
          .earnings-header { flex-direction: column; align-items: flex-start; }
          .earnings-export-buttons { width: 100%; }
          .earnings-export-btn { flex: 1; justify-content: center; }
          .earnings-chart { height: 160px; gap: 4px; }
          .earnings-chart__bar { min-width: 20px; }
          .earnings-chart__label { font-size: 0.5rem; transform: rotate(-45deg); margin-top: 4px; }
          .earnings-chart__tooltip { font-size: 0.55rem; white-space: nowrap; }
          .earnings-table th, .earnings-table td { font-size: 0.7rem; padding: 0.5rem; }
          .earnings-details__label { width: 80px; }
        }
      `}</style>
    </div>
  );
}