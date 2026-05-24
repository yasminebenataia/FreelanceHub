// ReviewsTab.jsx - Avis reçus par le freelance
import React, { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Star: ({ filled }) => (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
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
};

function StarRating({ rating, size = 16 }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ width: size, height: size, color: i <= rating ? '#f59e0b' : '#e2e8f0' }}>
          <Icons.Star filled={i <= rating} />
        </span>
      ))}
    </div>
  );
}

function RatingBar({ rating, count, total }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: '0.75rem', color: '#64748b', width: 10, textAlign: 'right' }}>{rating}</span>
      <span style={{ width: 12, height: 12, color: '#f59e0b' }}><Icons.Star filled /></span>
      <div style={{ flex: 1, height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: 'linear-gradient(90deg, #f59e0b, #d97706)', borderRadius: 3, transition: 'width 0.8s ease' }} />
      </div>
      <span style={{ fontSize: '0.7rem', color: '#94a3b8', width: 24, textAlign: 'right' }}>{count}</span>
    </div>
  );
}

export default function ReviewsTab() {
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  const [data, setData] = useState({ reviews: [], averageRating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState(0); // 0 = tous

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/reviews/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      setData({
        reviews: Array.isArray(result.reviews) ? result.reviews : [],
        averageRating: result.averageRating || 0,
        totalReviews: result.totalReviews || 0,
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

  // Calcul distribution des notes
  const distribution = [5, 4, 3, 2, 1].map(r => ({
    rating: r,
    count: data.reviews.filter(rv => rv.rating === r).length,
  }));

  const filtered = filterRating === 0
    ? data.reviews
    : data.reviews.filter(r => r.rating === filterRating);

  const avatarColors = ['#1a56db', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
  const getColor = (name) => avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];
  const getInitials = (name) => (name || 'C').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '3rem', color: '#64748b' }}>
        <div style={{ width: 24, height: 24 }}><Icons.Loading /></div>
        <span>Chargement de vos avis...</span>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem', padding: '0 0.5rem' }}>
        <h1 style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.25rem' }}>
          <span style={{ width: 28, height: 28, color: '#d4af37' }}><Icons.Award /></span>
          Mes évaluations
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Avis laissés par vos clients après chaque projet terminé</p>
      </div>

      {data.totalReviews === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'white', borderRadius: 16, border: '1px solid #e2e8f0' }}>
          <div style={{ width: 48, height: 48, margin: '0 auto 1rem', color: '#94a3b8' }}><Icons.Inbox /></div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>Aucun avis pour le moment</h3>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Les évaluations de vos clients apparaîtront ici après chaque projet terminé</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.25rem', alignItems: 'start' }}>

          {/* Sidebar — Résumé */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Score global */}
            <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a8a)', borderRadius: 16, padding: '1.5rem', textAlign: 'center', color: 'white' }}>
              <div style={{ fontSize: '4rem', fontWeight: 800, color: '#f59e0b', lineHeight: 1 }}>
                {data.averageRating.toFixed(1)}
              </div>
              <StarRating rating={Math.round(data.averageRating)} size={20} />
              <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
                Basé sur {data.totalReviews} avis
              </div>
            </div>

            {/* Distribution */}
            <div style={{ background: 'white', borderRadius: 14, padding: '1.25rem', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Distribution
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {distribution.map(d => (
                  <RatingBar key={d.rating} rating={d.rating} count={d.count} total={data.totalReviews} />
                ))}
              </div>
            </div>

            {/* Filtrer par note */}
            <div style={{ background: 'white', borderRadius: 14, padding: '1.25rem', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Filtrer
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <button
                  onClick={() => setFilterRating(0)}
                  style={{ padding: '6px 12px', borderRadius: 8, border: '1.5px solid', borderColor: filterRating === 0 ? '#1a56db' : '#e2e8f0', background: filterRating === 0 ? '#eff6ff' : 'white', color: filterRating === 0 ? '#1a56db' : '#64748b', fontWeight: filterRating === 0 ? 600 : 400, cursor: 'pointer', fontSize: '0.8rem', textAlign: 'left' }}
                >
                  Tous les avis ({data.totalReviews})
                </button>
                {[5, 4, 3, 2, 1].map(r => (
                  <button
                    key={r}
                    onClick={() => setFilterRating(r)}
                    style={{ padding: '6px 12px', borderRadius: 8, border: '1.5px solid', borderColor: filterRating === r ? '#f59e0b' : '#e2e8f0', background: filterRating === r ? '#fffbeb' : 'white', color: filterRating === r ? '#d97706' : '#64748b', fontWeight: filterRating === r ? 600 : 400, cursor: 'pointer', fontSize: '0.8rem', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <span style={{ color: '#f59e0b' }}>{'★'.repeat(r)}</span>
                    ({distribution.find(d => d.rating === r)?.count || 0})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Liste des avis */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ fontSize: '0.85rem', color: '#64748b', paddingLeft: '0.25rem' }}>
              {filtered.length} avis affiché(s)
            </div>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', background: 'white', borderRadius: 14, border: '1px solid #e2e8f0', color: '#94a3b8' }}>
                Aucun avis pour cette note
              </div>
            ) : (
              filtered.map((review) => (
                <div
                  key={review.id}
                  style={{ background: 'white', borderRadius: 14, padding: '1.25rem', border: '1px solid #e2e8f0', transition: 'all 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.borderColor = '#d4af37'; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: getColor(review.reviewerName), display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.85rem' }}>
                        {getInitials(review.reviewerName)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.875rem' }}>{review.reviewerName}</div>
                        <div style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ width: 12, height: 12 }}><Icons.Calendar /></span>
                          {new Date(review.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <StarRating rating={review.rating} />
                  </div>

                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                    📋 <span style={{ fontStyle: 'italic' }}>{review.projectTitle}</span>
                  </div>

                  {review.comment && (
                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: 8, borderLeft: '3px solid #d4af37' }}>
                      <p style={{ fontSize: '0.875rem', color: '#374151', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>
                        "{review.comment}"
                      </p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}