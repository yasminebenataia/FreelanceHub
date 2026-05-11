// src/pages/components/ReviewsTab.jsx
import React, { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Star: ({ filled }) => (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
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
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
};

export default function ReviewsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [completedContracts, setCompletedContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContract, setSelectedContract] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [submittedReviews, setSubmittedReviews] = useState({});

  const fetchCompletedContracts = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/contracts/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const contracts = await res.json();
      const completed = contracts.filter(c => c.status === 'COMPLETED');
      setCompletedContracts(completed);

      // Vérifier quels contrats ont déjà une review
      const reviewed = {};
      for (const contract of completed) {
        const reviewRes = await fetch(`${API_URL}/api/reviews/contract/${contract.id}/exists`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await reviewRes.json();
        reviewed[contract.id] = data.exists;
      }
      setSubmittedReviews(reviewed);
    } catch (err) {
      console.error('Erreur chargement contrats:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchCompletedContracts();
  }, [fetchCompletedContracts]);

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('Veuillez sélectionner une note');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          contractId: selectedContract.id,
          reviewerId: Number(userId),
          freelanceId: selectedContract.freelanceId,
          rating,
          comment,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Erreur lors de l\'envoi');
      }

      setSuccessMsg(`✅ Évaluation envoyée pour "${selectedContract.projectTitle}"`);
      setSubmittedReviews(prev => ({ ...prev, [selectedContract.id]: true }));
      setSelectedContract(null);
      setRating(0);
      setComment('');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="reviews-loading">
        <Icons.Loading />
        <span>Chargement des projets terminés...</span>
      </div>
    );
  }

  const notReviewedContracts = completedContracts.filter(c => !submittedReviews[c.id]);

  return (
    <div className="reviews-tab">
      {successMsg && (
        <div className="reviews-toast">
          <Icons.Check />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="reviews-header">
        <div>
          <h1 className="reviews-header__title">
            <span className="reviews-header__icon">⭐</span>
            Évaluations des freelances
          </h1>
          <p className="reviews-header__sub">
            Notez les freelances après chaque projet terminé
          </p>
        </div>
      </div>

      {notReviewedContracts.length === 0 ? (
        <div className="reviews-empty">
          <div className="reviews-empty__icon"><Icons.Inbox /></div>
          <h3>Aucun projet à évaluer</h3>
          <p>Les projets terminés apparaîtront ici pour que vous puissiez noter les freelances</p>
        </div>
      ) : (
        <div className="reviews-grid">
          {notReviewedContracts.map(contract => (
            <div key={contract.id} className="reviews-card">
              <div className="reviews-card__header">
                <span className="reviews-card__status">✅ Projet terminé</span>
                <span className="reviews-card__price">{contract.price} DT</span>
              </div>
              <h3 className="reviews-card__title">{contract.projectTitle}</h3>
              <div className="reviews-card__freelance">
                <div className="reviews-card__freelance-avatar">
                  {contract.freelanceName?.charAt(0) || 'F'}
                </div>
                <div className="reviews-card__freelance-info">
                  <div className="reviews-card__freelance-name">{contract.freelanceName}</div>
                  <div className="reviews-card__freelance-category">{contract.projectCategory}</div>
                </div>
              </div>
              <button
                className="reviews-btn"
                onClick={() => setSelectedContract(contract)}
              >
                ⭐ Évaluer ce freelance
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal d'évaluation */}
      {selectedContract && (
        <div className="reviews-modal-overlay" onClick={() => setSelectedContract(null)}>
          <div className="reviews-modal" onClick={e => e.stopPropagation()}>
            <div className="reviews-modal__header">
              <h2>Évaluer {selectedContract.freelanceName}</h2>
              <button className="reviews-modal__close" onClick={() => setSelectedContract(null)}>✕</button>
            </div>

            <div className="reviews-modal__project">
              <span className="reviews-modal__project-title">{selectedContract.projectTitle}</span>
            </div>

            <div className="reviews-rating-section">
              <label className="reviews-label">Note /5</label>
              <div className="reviews-stars">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    className="reviews-star-btn"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    <span className="reviews-star">
                      <Icons.Star filled={star <= (hoverRating || rating)} />
                    </span>
                  </button>
                ))}
                <span className="reviews-rating-value">{rating}/5</span>
              </div>
            </div>

            <div className="reviews-comment-section">
              <label className="reviews-label">Commentaire (optionnel)</label>
              <textarea
                className="reviews-textarea"
                rows={4}
                placeholder="Partagez votre expérience avec ce freelance..."
                value={comment}
                onChange={e => setComment(e.target.value)}
              />
              <p className="reviews-hint">{comment.length}/500 caractères</p>
            </div>

            <div className="reviews-modal__actions">
              <button className="reviews-btn-outline" onClick={() => setSelectedContract(null)}>
                Annuler
              </button>
              <button
                className="reviews-btn-submit"
                onClick={handleSubmit}
                disabled={submitting || rating === 0}
              >
                {submitting ? <Icons.Loading /> : '✅ Envoyer l\'évaluation'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .reviews-tab { width: 100%; animation: reviewsFadeIn 0.4s ease; }
        @keyframes reviewsFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .reviews-loading { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 3rem; color: #64748b; }
        .reviews-loading svg { width: 24px; height: 24px; animation: reviewsSpin 0.8s linear infinite; }
        @keyframes reviewsSpin { to { transform: rotate(360deg); } }
        .reviews-toast { position: fixed; top: 80px; right: 20px; z-index: 1000; background: #16a34a; color: white; padding: 12px 20px; border-radius: 12px; display: flex; align-items: center; gap: 10px; animation: reviewsSlideIn 0.3s ease; }
        @keyframes reviewsSlideIn { from { opacity: 0; transform: translateX(100%); } to { opacity: 1; transform: translateX(0); } }
        .reviews-header { margin-bottom: 1.5rem; }
        .reviews-header__title { font-size: 1.6rem; font-weight: 800; color: #0f172a; display: flex; align-items: center; gap: 10px; margin-bottom: 0.25rem; }
        .reviews-header__icon { font-size: 1.6rem; }
        .reviews-header__sub { font-size: 0.85rem; color: #64748b; }
        .reviews-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 1rem; }
        .reviews-card { background: white; border-radius: 16px; padding: 1.25rem; border: 1px solid #e2e8f0; transition: all 0.3s; }
        .reviews-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); border-color: #d4af37; }
        .reviews-card__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
        .reviews-card__status { background: #dcfce7; color: #16a34a; padding: 4px 10px; border-radius: 100px; font-size: 0.7rem; font-weight: 600; }
        .reviews-card__price { font-weight: 700; color: #d4af37; font-size: 0.9rem; }
        .reviews-card__title { font-size: 1rem; font-weight: 700; color: #0f172a; margin-bottom: 0.75rem; }
        .reviews-card__freelance { display: flex; align-items: center; gap: 12px; padding: 0.75rem; background: #f8fafc; border-radius: 12px; margin-bottom: 1rem; }
        .reviews-card__freelance-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #1a56db, #7c3aed); display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 0.9rem; }
        .reviews-card__freelance-name { font-weight: 600; color: #0f172a; font-size: 0.85rem; }
        .reviews-card__freelance-category { font-size: 0.7rem; color: #64748b; }
        .reviews-btn { width: 100%; padding: 0.7rem; background: linear-gradient(135deg, #1a56db, #7c3aed); color: white; border: none; border-radius: 10px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .reviews-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(26,86,219,0.3); }
        .reviews-empty { text-align: center; padding: 3rem; background: white; border-radius: 16px; border: 1px solid #e2e8f0; }
        .reviews-empty__icon svg { width: 48px; height: 48px; color: #94a3b8; margin-bottom: 1rem; }
        .reviews-empty h3 { font-size: 1.1rem; font-weight: 700; color: #0f172a; margin-bottom: 0.5rem; }
        .reviews-empty p { font-size: 0.85rem; color: #94a3b8; }
        .reviews-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; }
        .reviews-modal { background: white; border-radius: 20px; width: 100%; max-width: 500px; padding: 1.5rem; box-shadow: 0 20px 60px rgba(0,0,0,0.2); }
        .reviews-modal__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .reviews-modal__header h2 { font-size: 1.2rem; font-weight: 700; color: #0f172a; }
        .reviews-modal__close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: #64748b; }
        .reviews-modal__project { background: #f8fafc; padding: 0.75rem; border-radius: 10px; margin-bottom: 1.5rem; text-align: center; font-weight: 600; color: #1a56db; }
        .reviews-rating-section { margin-bottom: 1.5rem; }
        .reviews-label { font-size: 0.8rem; font-weight: 600; color: #64748b; display: block; margin-bottom: 0.5rem; }
        .reviews-stars { display: flex; align-items: center; gap: 0.5rem; }
        .reviews-star-btn { background: none; border: none; cursor: pointer; padding: 0; }
        .reviews-star { width: 32px; height: 32px; display: inline-block; color: #f59e0b; transition: transform 0.1s; }
        .reviews-star-btn:hover .reviews-star { transform: scale(1.1); }
        .reviews-rating-value { font-size: 0.85rem; color: #64748b; margin-left: 0.5rem; }
        .reviews-comment-section { margin-bottom: 1.5rem; }
        .reviews-textarea { width: 100%; padding: 0.75rem; border: 1.5px solid #e2e8f0; border-radius: 10px; font-family: inherit; font-size: 0.85rem; resize: vertical; outline: none; }
        .reviews-textarea:focus { border-color: #1a56db; }
        .reviews-hint { font-size: 0.65rem; color: #94a3b8; margin-top: 4px; text-align: right; }
        .reviews-modal__actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
        .reviews-btn-outline { padding: 0.65rem 1.25rem; background: transparent; border: 1.5px solid #e2e8f0; border-radius: 8px; color: #64748b; cursor: pointer; }
        .reviews-btn-submit { padding: 0.65rem 1.4rem; background: linear-gradient(135deg, #1a56db, #7c3aed); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; }
        .reviews-btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .reviews-btn-submit svg { width: 18px; height: 18px; animation: reviewsSpin 0.8s linear infinite; }
      `}</style>
    </div>
  );
}