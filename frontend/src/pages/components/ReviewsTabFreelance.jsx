// src/pages/components/ReviewsTabFreelance.jsx
import React, { useState, useEffect, useCallback } from 'react';
import './ReviewsTabFreelance.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Star: ({ filled = false }) => (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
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
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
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
  Filter: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
    </svg>
  ),
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </svg>
  )
};

function StarRating({ rating, size = 16 }) {
  return (
    <div className="reviews-star-rating">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`reviews-star ${i <= rating ? 'reviews-star--filled' : ''}`}>
          <Icons.Star filled={i <= rating} />
        </span>
      ))}
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function getAvatarColor(name) {
  const colors = ['#1a56db', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
  return colors[(name?.charCodeAt(0) || 0) % colors.length];
}

export default function ReviewsTabFreelance() {
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');
  const firstName = localStorage.getItem('firstName') || 'Freelance';

  const [data, setData] = useState({ reviews: [], averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [exporting, setExporting] = useState(false);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/reviews/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await res.json();
      setData({
        reviews: Array.isArray(result.reviews) ? result.reviews : [],
        averageRating: result.averageRating || 0,
        totalReviews: result.totalReviews || 0
      });
    } catch {
      setData({ reviews: [], averageRating: 0, totalReviews: 0 });
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Export du rapport
  const handleDownloadReport = () => {
    setExporting(true);

    const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    const ratingDistribution = [5, 4, 3, 2, 1].map(r => ({
      rating: r,
      count: data.reviews.filter(rv => rv.rating === r).length,
      percentage: data.totalReviews > 0 ? ((data.reviews.filter(rv => rv.rating === r).length / data.totalReviews) * 100).toFixed(1) : 0
    }));

    const reviewsHtml = data.reviews.map(review => `
      <tr>
        <td>${formatDate(review.createdAt)}</td>
        <td>${review.reviewerName}</td>
        <td class="text-center">${review.rating}/5</td>
        <td>${review.comment ? review.comment.substring(0, 200) + (review.comment.length > 200 ? '...' : '') : '-'}</td>
        <td>${review.projectTitle}</td>
      </tr>
    `).join('');

    const pdfContent = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Rapport des évaluations - FreelanceHub</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Times New Roman', Times, serif;
    padding: 40px;
    color: #1a1a2e;
    font-size: 11pt;
    line-height: 1.5;
  }
  .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #d4af37; padding-bottom: 20px; }
  .logo { font-size: 28px; font-weight: bold; color: #1a365d; }
  .logo span { color: #d4af37; }
  .title { font-size: 18px; font-weight: bold; margin-top: 10px; text-transform: uppercase; }
  .subtitle { font-size: 12px; color: #666; margin-top: 5px; }
  .date { text-align: right; margin-bottom: 20px; color: #666; font-size: 10pt; }
  .section { margin-bottom: 25px; }
  .section-title { font-size: 14pt; font-weight: bold; color: #d4af37; border-bottom: 1px solid #d4af37; padding-bottom: 5px; margin-bottom: 15px; }
  .summary-cards { display: flex; gap: 20px; margin-bottom: 20px; }
  .summary-card { flex: 1; background: #f8fafc; padding: 15px; border-radius: 8px; text-align: center; border-left: 3px solid #d4af37; }
  .summary-value { font-size: 28px; font-weight: bold; color: #d4af37; }
  .summary-label { font-size: 10pt; color: #64748b; margin-top: 5px; }
  .distribution { margin: 20px 0; }
  .distribution-bar { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .distribution-rating { width: 30px; font-weight: bold; }
  .distribution-track { flex: 1; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
  .distribution-fill { height: 100%; background: linear-gradient(90deg, #d4af37, #b8941e); border-radius: 4px; }
  .distribution-count { width: 40px; text-align: right; color: #64748b; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  th, td { border: 1px solid #ddd; padding: 10px; text-align: left; vertical-align: top; }
  th { background: #f1f5f9; font-weight: bold; }
  .text-center { text-align: center; }
  .footer { margin-top: 40px; text-align: center; font-size: 8pt; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
</style>
</head>
<body>
<div class="header">
  <div class="logo">Freelance<span>Hub</span></div>
  <div class="title">Rapport des évaluations</div>
  <div class="subtitle">Document généré automatiquement</div>
</div>
<div class="date">Généré le : ${today}</div>

<div class="section">
  <div class="section-title">Synthèse</div>
  <div class="summary-cards">
    <div class="summary-card">
      <div class="summary-value">${data.averageRating.toFixed(1)}/5</div>
      <div class="summary-label">Note moyenne</div>
    </div>
    <div class="summary-card">
      <div class="summary-value">${data.totalReviews}</div>
      <div class="summary-label">Avis reçus</div>
    </div>
    <div class="summary-card">
      <div class="summary-value">${data.reviews.filter(r => r.rating >= 4).length}</div>
      <div class="summary-label">Avis positifs (≥4★)</div>
    </div>
  </div>
</div>

<div class="section">
  <div class="section-title">Distribution des notes</div>
  <div class="distribution">
    ${ratingDistribution.map(d => `
      <div class="distribution-bar">
        <div class="distribution-rating">${d.rating} ★</div>
        <div class="distribution-track"><div class="distribution-fill" style="width: ${d.percentage}%"></div></div>
        <div class="distribution-count">${d.count}</div>
      </div>
    `).join('')}
  </div>
</div>

<div class="section">
  <div class="section-title">Détail des évaluations</div>
  <table>
    <thead><tr><th>Date</th><th>Client</th><th class="text-center">Note</th><th>Commentaire</th><th>Projet</th></tr></thead>
    <tbody>${reviewsHtml || '<tr><td colspan="5" class="text-center">Aucune évaluation</td></tr>'}</tbody>
  </table>
</div>

<div class="footer">
  <p>FreelanceHub – www.freelancehub.com – contact@freelancehub.com</p>
  <p>Document confidentiel généré pour ${firstName}</p>
</div>
</body>
</html>`;

    const blob = new Blob([pdfContent], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `rapport_evaluations_${firstName}_${new Date().toISOString().slice(0, 10)}.html`;
    link.click();
    URL.revokeObjectURL(link.href);
    setExporting(false);
  };

  const distribution = [5, 4, 3, 2, 1].map(r => ({
    rating: r,
    count: data.reviews.filter(rv => rv.rating === r).length,
    percentage: data.totalReviews > 0 ? ((data.reviews.filter(rv => rv.rating === r).length / data.totalReviews) * 100) : 0
  }));

  const filteredReviews = filterRating === 0
    ? data.reviews
    : data.reviews.filter(r => r.rating === filterRating);

  if (loading) {
    return (
      <div className="reviews-loading">
        <Icons.Loading />
        <span>Chargement de vos évaluations...</span>
      </div>
    );
  }

  return (
    <div className="reviews-tab">
      <div className="reviews-header">
        <div>
          <h1 className="reviews-header__title">
            <Icons.Award />
            Mes évaluations
          </h1>
          <p className="reviews-header__sub">Avis laissés par vos clients après chaque projet terminé</p>
        </div>
        <button className="reviews-export-btn" onClick={handleDownloadReport} disabled={exporting}>
          <Icons.Download />
          {exporting ? 'Export...' : 'Exporter le rapport'}
        </button>
      </div>

      {data.totalReviews === 0 ? (
        <div className="reviews-empty">
          <Icons.Inbox />
          <h3>Aucun avis pour le moment</h3>
          <p>Les évaluations de vos clients apparaîtront ici après chaque projet terminé</p>
        </div>
      ) : (
        <div className="reviews-grid-2">
          {/* Sidebar - Statistiques */}
          <div className="reviews-sidebar">
            <div className="reviews-score-card">
              <div className="reviews-score-value">{data.averageRating.toFixed(1)}</div>
              <StarRating rating={Math.round(data.averageRating)} size={24} />
              <div className="reviews-score-label">Basé sur {data.totalReviews} avis</div>
            </div>

            <div className="reviews-distribution">
              <h4>Distribution des notes</h4>
              {distribution.map(d => (
                <div key={d.rating} className="reviews-distribution-bar">
                  <span className="reviews-distribution-rating">{d.rating}</span>
                  <span className="reviews-distribution-star"><Icons.Star filled /></span>
                  <div className="reviews-distribution-track">
                    <div className="reviews-distribution-fill" style={{ width: `${d.percentage}%` }} />
                  </div>
                  <span className="reviews-distribution-count">{d.count}</span>
                </div>
              ))}
            </div>

            <div className="reviews-filters">
              <h4>Filtrer par note</h4>
              <div className="reviews-filter-chips">
                <button
                  className={`reviews-filter-chip ${filterRating === 0 ? 'reviews-filter-chip--active' : ''}`}
                  onClick={() => setFilterRating(0)}
                >
                  <Icons.Sparkles />
                  Tous ({data.totalReviews})
                </button>
                {[5, 4, 3, 2, 1].map(r => (
                  <button
                    key={r}
                    className={`reviews-filter-chip ${filterRating === r ? 'reviews-filter-chip--active' : ''}`}
                    onClick={() => setFilterRating(r)}
                  >
                    {r}★ ({distribution.find(d => d.rating === r)?.count || 0})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Liste des avis */}
          <div className="reviews-list">
            <div className="reviews-list-header">
              <span>{filteredReviews.length} avis affiché(s)</span>
            </div>
            {filteredReviews.length === 0 ? (
              <div className="reviews-list-empty">Aucun avis pour cette note</div>
            ) : (
              filteredReviews.map((review, index) => {
                const isExpanded = expandedId === review.id;
                const avatarColor = getAvatarColor(review.reviewerName);
                const initials = getInitials(review.reviewerName);
                const isTopReview = index === 0 && filterRating === 0;

                return (
                  <div key={review.id} className={`reviews-card ${isTopReview ? 'reviews-card--featured' : ''}`}>
                    <div className="reviews-card__header">
                      <div className="reviews-card__left">
                        <div className="reviews-avatar" style={{ backgroundColor: avatarColor }}>
                          {initials}
                        </div>
                        <div>
                          <div className="reviews-card__name">{review.reviewerName}</div>
                          <div className="reviews-card__meta">
                            <span><Icons.Calendar /> {formatDate(review.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <StarRating rating={review.rating} size={18} />
                    </div>

                    <div className="reviews-card__project">
                      <Icons.User /> {review.projectTitle}
                    </div>

                    {review.comment && (
                      <div className={`reviews-card__comment ${!isExpanded ? 'reviews-card__comment--truncated' : ''}`}>
                        "{review.comment}"
                      </div>
                    )}

                    {review.comment && review.comment.length > 200 && (
                      <button className="reviews-card__expand" onClick={() => setExpandedId(isExpanded ? null : review.id)}>
                        {isExpanded ? <><Icons.ChevronUp /> Voir moins</> : <><Icons.ChevronDown /> Voir plus</>}
                      </button>
                    )}

                    <div className="reviews-card__footer">
                      <span className={`reviews-badge ${review.rating >= 4 ? 'reviews-badge--positive' : review.rating >= 3 ? 'reviews-badge--neutral' : 'reviews-badge--negative'}`}>
                        {review.rating >= 4 ? '👍 Excellent' : review.rating >= 3 ? '👍 Bon' : '👎 À améliorer'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      <style>{`
        .reviews-tab {
          width: 100%;
          animation: reviewsFadeIn 0.4s ease;
        }
        @keyframes reviewsFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .reviews-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 3rem;
          color: #64748b;
        }
        .reviews-loading svg {
          width: 24px;
          height: 24px;
          animation: reviewsSpin 0.8s linear infinite;
        }
        @keyframes reviewsSpin {
          to { transform: rotate(360deg); }
        }

        .reviews-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1.5rem;
          padding: 0 0.5rem;
        }
        .reviews-header__title {
          font-family: 'Inter', sans-serif;
          font-size: 1.6rem;
          font-weight: 800;
          color: #0f172a;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .reviews-header__title svg {
          width: 28px;
          height: 28px;
          color: #d4af37;
        }
        .reviews-header__sub {
          font-size: 0.85rem;
          color: #64748b;
          margin-top: 4px;
        }

        .reviews-export-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: linear-gradient(135deg, #1a56db, #7c3aed);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .reviews-export-btn svg {
          width: 16px;
          height: 16px;
        }
        .reviews-export-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(26,86,219,0.3);
        }
        .reviews-export-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .reviews-empty {
          text-align: center;
          padding: 4rem 2rem;
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
        }
        .reviews-empty svg {
          width: 48px;
          height: 48px;
          color: #94a3b8;
          margin-bottom: 1rem;
        }
        .reviews-empty h3 {
          font-size: 1.1rem;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 0.5rem;
        }
        .reviews-empty p {
          font-size: 0.85rem;
          color: #94a3b8;
        }

        .reviews-grid-2 {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 1.5rem;
          align-items: start;
        }

        .reviews-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          position: sticky;
          top: 80px;
        }

        .reviews-score-card {
          background: linear-gradient(135deg, #0f172a, #1e3a8a);
          border-radius: 16px;
          padding: 1.5rem;
          text-align: center;
          color: white;
        }
        .reviews-score-value {
          font-size: 4rem;
          font-weight: 800;
          color: #f59e0b;
          line-height: 1;
          margin-bottom: 0.5rem;
        }
        .reviews-score-label {
          font-size: 0.8rem;
          color: rgba(255,255,255,0.6);
          margin-top: 0.5rem;
        }

        .reviews-star-rating {
          display: flex;
          justify-content: center;
          gap: 4px;
        }
        .reviews-star {
          display: inline-block;
          width: 24px;
          height: 24px;
          color: #e2e8f0;
        }
        .reviews-star--filled {
          color: #f59e0b;
        }

        .reviews-distribution {
          background: white;
          border-radius: 14px;
          padding: 1rem;
          border: 1px solid #e2e8f0;
        }
        .reviews-distribution h4 {
          font-size: 0.8rem;
          font-weight: 700;
          color: #64748b;
          margin-bottom: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .reviews-distribution-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 6px;
        }
        .reviews-distribution-rating {
          font-size: 0.75rem;
          color: #64748b;
          width: 20px;
        }
        .reviews-distribution-star {
          width: 14px;
          height: 14px;
          color: #f59e0b;
        }
        .reviews-distribution-track {
          flex: 1;
          height: 6px;
          background: #e2e8f0;
          border-radius: 3px;
          overflow: hidden;
        }
        .reviews-distribution-fill {
          height: 100%;
          background: linear-gradient(90deg, #f59e0b, #d97706);
          border-radius: 3px;
          transition: width 0.5s ease;
        }
        .reviews-distribution-count {
          font-size: 0.7rem;
          color: #94a3b8;
          width: 30px;
          text-align: right;
        }

        .reviews-filters {
          background: white;
          border-radius: 14px;
          padding: 1rem;
          border: 1px solid #e2e8f0;
        }
        .reviews-filters h4 {
          font-size: 0.8rem;
          font-weight: 700;
          color: #64748b;
          margin-bottom: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .reviews-filter-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .reviews-filter-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          border: 1.5px solid #e2e8f0;
          border-radius: 100px;
          font-size: 0.75rem;
          font-weight: 500;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
        }
        .reviews-filter-chip svg {
          width: 12px;
          height: 12px;
        }
        .reviews-filter-chip:hover {
          border-color: #1a56db;
          color: #1a56db;
        }
        .reviews-filter-chip--active {
          background: linear-gradient(135deg, #1a56db, #7c3aed);
          border-color: transparent;
          color: white;
        }

        .reviews-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .reviews-list-header {
          font-size: 0.85rem;
          color: #64748b;
          padding-left: 0.25rem;
        }
        .reviews-list-empty {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 14px;
          border: 1px solid #e2e8f0;
          color: #94a3b8;
        }

        .reviews-card {
          background: white;
          border-radius: 14px;
          padding: 1.25rem;
          border: 1px solid #e2e8f0;
          transition: all 0.2s;
        }
        .reviews-card:hover {
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
          border-color: #d4af37;
        }
        .reviews-card--featured {
          background: linear-gradient(135deg, #ffffff, #fef9e6);
          border-left: 4px solid #d4af37;
        }
        .reviews-card__header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.75rem;
        }
        .reviews-card__left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .reviews-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 0.9rem;
          flex-shrink: 0;
        }
        .reviews-card__name {
          font-weight: 700;
          color: #0f172a;
          font-size: 0.9rem;
        }
        .reviews-card__meta {
          display: flex;
          gap: 8px;
          font-size: 0.7rem;
          color: #94a3b8;
          margin-top: 2px;
        }
        .reviews-card__meta svg {
          width: 12px;
          height: 12px;
          margin-right: 4px;
        }
        .reviews-card__project {
          font-size: 0.75rem;
          color: #64748b;
          margin-bottom: 0.75rem;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .reviews-card__project svg {
          width: 12px;
          height: 12px;
        }
        .reviews-card__comment {
          background: #f8fafc;
          padding: 0.85rem;
          border-radius: 10px;
          border-left: 3px solid #d4af37;
          font-size: 0.875rem;
          color: #374151;
          line-height: 1.6;
          font-style: italic;
          margin-bottom: 0.5rem;
        }
        .reviews-card__comment--truncated {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .reviews-card__expand {
          background: none;
          border: none;
          color: #1a56db;
          font-size: 0.7rem;
          cursor: pointer;
          margin-top: 4px;
          padding: 0;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .reviews-card__expand svg {
          width: 12px;
          height: 12px;
        }
        .reviews-card__footer {
          margin-top: 0.75rem;
          padding-top: 0.75rem;
          border-top: 1px solid #e2e8f0;
        }
        .reviews-badge {
          display: inline-flex;
          padding: 3px 12px;
          border-radius: 100px;
          font-size: 0.7rem;
          font-weight: 600;
        }
        .reviews-badge--positive {
          background: #dcfce7;
          color: #16a34a;
        }
        .reviews-badge--neutral {
          background: #fef3c7;
          color: #d97706;
        }
        .reviews-badge--negative {
          background: #fef2f2;
          color: #dc2626;
        }

        @media (max-width: 968px) {
          .reviews-grid-2 {
            grid-template-columns: 1fr;
          }
          .reviews-sidebar {
            position: static;
          }
          .reviews-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .reviews-export-btn {
            width: 100%;
            justify-content: center;
          }
        }
        @media (max-width: 640px) {
          .reviews-card__header {
            flex-direction: column;
            gap: 0.5rem;
          }
          .reviews-card__left {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}