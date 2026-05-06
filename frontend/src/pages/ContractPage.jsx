// ContractPage.jsx - Version avec SVG uniquement
import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// Icônes SVG
const Icons = {
  Document: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  Building: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      <line x1="9" y1="22" x2="9" y2="18" />
      <line x1="15" y1="22" x2="15" y2="18" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Mail: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 7L2 7" />
    </svg>
  ),
  Price: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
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
  Print: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 9V3h12v6" />
      <rect x="4" y="10" width="16" height="8" rx="2" />
      <path d="M18 18h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2" />
      <path d="M8 18v2h8v-2" />
    </svg>
  ),
  ArrowBack: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  )
};

export default function ContractPage({ proposalId, onBack }) {
  const token = localStorage.getItem('token');
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/api/contracts/proposal/${proposalId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        if (data.id) setContract(data);
        else setError('Contrat introuvable.');
      })
      .catch(() => setError('Erreur chargement contrat.'))
      .finally(() => setLoading(false));
  }, [proposalId, token]);

  if (loading) return (
    <div className="cp-loading">
      <Icons.Loading />
      <span>Chargement du contrat…</span>
    </div>
  );

  if (error) return (
    <div className="cp-error">
      <div className="cp-error__icon">⚠️</div>
      <p>{error}</p>
      <button onClick={onBack} className="cp-error__btn">← Retour</button>
    </div>
  );

  if (!contract) return null;

  const statusConfig = {
    ACTIVE: { bg: '#dcfce7', color: '#16a34a', label: 'Actif', icon: <Icons.Active /> },
    COMPLETED: { bg: '#dbeafe', color: '#1a56db', label: 'Terminé', icon: <Icons.Completed /> },
    CANCELLED: { bg: '#fef2f2', color: '#dc2626', label: 'Annulé', icon: <Icons.Cancelled /> },
  };
  const sc = statusConfig[contract.status] || statusConfig['ACTIVE'];

  const contractNumber = `FP-${String(contract.id).padStart(4, '0')}-${new Date(contract.createdAt).getFullYear()}`;

  return (
    <div className="cp-container">
      {/* Back button */}
      <div className="cp-back">
        <button onClick={onBack} className="cp-back__btn">
          <Icons.ArrowBack />
          Retour à mes contrats
        </button>
      </div>

      {/* Contract */}
      <div className="cp-contract">
        {/* Header */}
        <div className="cp-contract__header">
          <div className="cp-header__deco cp-header__deco--1" />
          <div className="cp-header__deco cp-header__deco--2" />

          <div className="cp-header__content">
            <div className="cp-header__top">
              <div className="cp-header__logo">
                <div className="cp-header__logo-icon">
                  <Icons.Document />
                </div>
                <div>
                  <div className="cp-header__logo-label">Contrat de prestation</div>
                  <div className="cp-header__logo-title">FreelancePro</div>
                </div>
              </div>
              <div className="cp-header__status">
                <span className="cp-status-badge" style={{ background: sc.bg, color: sc.color }}>
                  {sc.icon}
                  {sc.label}
                </span>
                <div className="cp-header__date">
                  Signé le {new Date(contract.createdAt).toLocaleDateString('fr-FR', {
                    day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </div>
              </div>
            </div>
            <div className="cp-header__number">N° {contractNumber}</div>

            {/* Project title block */}
            <div className="cp-header__project">
              <div className="cp-header__project-label">Projet</div>
              <div className="cp-header__project-title">{contract.projectTitle}</div>
              <div className="cp-header__project-category">{contract.projectCategory}</div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="cp-contract__body">
          {/* Parties */}
          <div className="cp-parties">
            {/* Client */}
            <div className="cp-party cp-party--client">
              <div className="cp-party__header">
                <div className="cp-party__icon cp-party__icon--client">
                  <Icons.Building />
                </div>
                <div className="cp-party__label">Le Client</div>
              </div>
              <div className="cp-party__name">{contract.clientName}</div>
              <div className="cp-party__email">
                <Icons.Mail />
                {contract.clientEmail}
              </div>
            </div>

            {/* Freelance */}
            <div className="cp-party cp-party--freelance">
              <div className="cp-party__header">
                <div className="cp-party__icon cp-party__icon--freelance">
                  <Icons.User />
                </div>
                <div className="cp-party__label">Le Freelance</div>
              </div>
              <div className="cp-party__name">{contract.freelanceName}</div>
              <div className="cp-party__email">
                <Icons.Mail />
                {contract.freelanceEmail}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="cp-details">
            <div className="cp-detail cp-detail--price">
              <div className="cp-detail__icon">💰</div>
              <div className="cp-detail__value">{Number(contract.price).toLocaleString('fr-FR')} DT</div>
              <div className="cp-detail__label">Montant total</div>
            </div>
            <div className="cp-detail cp-detail--duration">
              <div className="cp-detail__icon">⏱️</div>
              <div className="cp-detail__value">{contract.duration || 'Non précisé'}</div>
              <div className="cp-detail__label">Durée estimée</div>
            </div>
            <div className="cp-detail cp-detail--dates">
              <div className="cp-detail__icon">📅</div>
              <div className="cp-detail__value">
                {contract.startDate ? new Date(contract.startDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—'}
                {contract.endDate && (
                  <> → {new Date(contract.endDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</>
                )}
              </div>
              <div className="cp-detail__label">Période de mission</div>
            </div>
          </div>

          {/* Description */}
          {contract.projectDescription && (
            <div className="cp-section">
              <h3 className="cp-section__title">📋 Description du projet</h3>
              <div className="cp-section__content cp-section__content--description">
                {contract.projectDescription}
              </div>
            </div>
          )}

          {/* Terms */}
          {contract.terms && (
            <div className="cp-section">
              <h3 className="cp-section__title">⚖️ Conditions du contrat</h3>
              <div className="cp-section__content cp-section__content--terms">
                {contract.terms}
              </div>
            </div>
          )}

          {/* Commitments */}
          <div className="cp-section">
            <h3 className="cp-section__title">🤝 Engagements mutuels</h3>
            <div className="cp-commitments">
              <div className="cp-commitment cp-commitment--client">
                <div className="cp-commitment__title">🏢 Engagements du client</div>
                <ul>
                  <li>✅ Payer le montant convenu à la livraison</li>
                  <li>✅ Fournir les ressources nécessaires</li>
                  <li>✅ Valider les livrables dans les délais</li>
                  <li>✅ Respecter les droits du freelance</li>
                </ul>
              </div>
              <div className="cp-commitment cp-commitment--freelance">
                <div className="cp-commitment__title">👨‍💻 Engagements du freelance</div>
                <ul>
                  <li>✅ Livrer le projet dans les délais</li>
                  <li>✅ Respecter les spécifications</li>
                  <li>✅ Assurer un suivi régulier</li>
                  <li>✅ Garantir la confidentialité</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="cp-signatures">
            <h3 className="cp-signatures__title">✍️ Signatures électroniques</h3>
            <div className="cp-signatures__grid">
              <div className="cp-signature">
                <div className="cp-signature__card">
                  <div className="cp-signature__name">{contract.clientName}</div>
                </div>
                <div className="cp-signature__role">Client · Signé électroniquement</div>
                <div className="cp-signature__date">
                  {new Date(contract.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
              <div className="cp-signature">
                <div className="cp-signature__card cp-signature__card--freelance">
                  <div className="cp-signature__name">{contract.freelanceName}</div>
                </div>
                <div className="cp-signature__role">Freelance · Signé électroniquement</div>
                <div className="cp-signature__date">
                  {new Date(contract.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="cp-footer">
            <div className="cp-footer__ref">
              Contrat généré automatiquement par FreelancePro · N° {contractNumber}
            </div>
            <div className="cp-footer__actions">
              <button onClick={() => window.print()} className="cp-footer__btn cp-footer__btn--print">
                <Icons.Print />
                Imprimer le contrat
              </button>
              <button onClick={onBack} className="cp-footer__btn cp-footer__btn--back">
                ← Retour
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .cp-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 4rem;
          color: #64748b;
        }
        .cp-loading svg {
          width: 24px;
          height: 24px;
          animation: cpSpin 0.8s linear infinite;
        }
        @keyframes cpSpin {
          to { transform: rotate(360deg); }
        }
        .cp-error {
          text-align: center;
          padding: 4rem;
          color: #dc2626;
        }
        .cp-error__icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }
        .cp-error__btn {
          margin-top: 1rem;
          padding: 0.65rem 1.4rem;
          background: #1a56db;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }
        .cp-container {
          max-width: 860px;
          margin: 0 auto;
          animation: cpFadeIn 0.35s ease both;
        }
        @keyframes cpFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .cp-back {
          margin-bottom: 1.5rem;
        }
        .cp-back__btn {
          background: none;
          border: none;
          color: #1a56db;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cp-back__btn svg {
          width: 16px;
          height: 16px;
        }
        .cp-contract {
          background: white;
          border-radius: 20px;
          box-shadow: 0 8px 40px rgba(26, 86, 219, 0.12);
          overflow: hidden;
          border: 1px solid #e2e8f0;
        }
        .cp-contract__header {
          background: linear-gradient(135deg, #1e3a8a 0%, #1a56db 50%, #3b82f6 100%);
          padding: 2rem;
          position: relative;
          overflow: hidden;
        }
        .cp-header__deco {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
        }
        .cp-header__deco--1 {
          top: -40px;
          right: -40px;
          width: 200px;
          height: 200px;
        }
        .cp-header__deco--2 {
          bottom: -60px;
          left: -20px;
          width: 150px;
          height: 150px;
        }
        .cp-header__content {
          position: relative;
          z-index: 1;
        }
        .cp-header__top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .cp-header__logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .cp-header__logo-icon {
          background: rgba(255, 255, 255, 0.15);
          border-radius: 12px;
          padding: 10px 14px;
        }
        .cp-header__logo-icon svg {
          width: 24px;
          height: 24px;
          color: white;
        }
        .cp-header__logo-label {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
        .cp-header__logo-title {
          color: white;
          font-weight: 800;
          font-size: 1.2rem;
          margin-top: 2px;
        }
        .cp-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 16px;
          border-radius: 100px;
          font-size: 0.8rem;
          font-weight: 700;
        }
        .cp-status-badge svg {
          width: 14px;
          height: 14px;
        }
        .cp-header__date {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.75rem;
          margin-top: 8px;
          text-align: right;
        }
        .cp-header__number {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.8rem;
          margin-bottom: 1.5rem;
        }
        .cp-header__project {
          margin-top: 1.5rem;
          padding: 1rem 1.25rem;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          border-left: 4px solid rgba(255, 255, 255, 0.4);
        }
        .cp-header__project-label {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.7rem;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .cp-header__project-title {
          color: white;
          font-weight: 700;
          font-size: 1rem;
        }
        .cp-header__project-category {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.8rem;
          margin-top: 3px;
        }
        .cp-contract__body {
          padding: 2rem;
        }
        .cp-parties {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.25rem;
          margin-bottom: 2rem;
        }
        .cp-party {
          border-radius: 14px;
          padding: 1.25rem;
          border: 1px solid #e2e8f0;
        }
        .cp-party--client {
          background: #f8fafc;
        }
        .cp-party--freelance {
          background: #f0fdf4;
        }
        .cp-party__header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 0.85rem;
        }
        .cp-party__icon {
          border-radius: 8px;
          padding: 6px 8px;
        }
        .cp-party__icon--client {
          background: #1a56db;
        }
        .cp-party__icon--freelance {
          background: #16a34a;
        }
        .cp-party__icon svg {
          width: 16px;
          height: 16px;
          color: white;
        }
        .cp-party__label {
          font-weight: 700;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .cp-party--client .cp-party__label {
          color: #64748b;
        }
        .cp-party--freelance .cp-party__label {
          color: #16a34a;
        }
        .cp-party__name {
          font-weight: 800;
          font-size: 1rem;
          color: #0f172a;
          margin-bottom: 4px;
        }
        .cp-party__email {
          font-size: 0.8rem;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cp-party__email svg {
          width: 14px;
          height: 14px;
        }
        .cp-details {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .cp-detail {
          border-radius: 14px;
          padding: 1.25rem;
          text-align: center;
        }
        .cp-detail--price {
          background: linear-gradient(135deg, #eff6ff, #dbeafe);
          border: 1px solid #bfdbfe;
        }
        .cp-detail--duration {
          background: linear-gradient(135deg, #faf5ff, #ede9fe);
          border: 1px solid #ddd6fe;
        }
        .cp-detail--dates {
          background: linear-gradient(135deg, #f0fdf4, #dcfce7);
          border: 1px solid #bbf7d0;
        }
        .cp-detail__icon {
          font-size: 1.5rem;
          margin-bottom: 6px;
        }
        .cp-detail__value {
          font-weight: 800;
          font-size: 1.2rem;
        }
        .cp-detail--price .cp-detail__value {
          color: #1a56db;
        }
        .cp-detail--duration .cp-detail__value {
          color: #7c3aed;
          font-size: 1rem;
        }
        .cp-detail--dates .cp-detail__value {
          color: #16a34a;
          font-size: 0.9rem;
        }
        .cp-detail__label {
          font-size: 0.75rem;
          color: #64748b;
          font-weight: 600;
          margin-top: 4px;
        }
        .cp-section {
          margin-bottom: 2rem;
        }
        .cp-section__title {
          font-weight: 700;
          font-size: 0.9rem;
          color: #0f172a;
          margin-bottom: 0.85rem;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cp-section__content {
          border-radius: 12px;
          padding: 1.25rem;
          font-size: 0.85rem;
          line-height: 1.7;
        }
        .cp-section__content--description {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          color: #374151;
        }
        .cp-section__content--terms {
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-left: 4px solid #f59e0b;
        }
        .cp-commitments {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .cp-commitment {
          border-radius: 12px;
          padding: 1.25rem;
          border: 1px solid #e2e8f0;
        }
        .cp-commitment--client {
          background: #f8fafc;
        }
        .cp-commitment--freelance {
          background: #f0fdf4;
        }
        .cp-commitment__title {
          font-weight: 700;
          font-size: 0.85rem;
          margin-bottom: 0.75rem;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .cp-commitment--client .cp-commitment__title {
          color: #1a56db;
        }
        .cp-commitment--freelance .cp-commitment__title {
          color: #16a34a;
        }
        .cp-commitment ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        .cp-commitment li {
          font-size: 0.8rem;
          color: #374151;
          padding: 0.35rem 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .cp-commitment li:last-child {
          border-bottom: none;
        }
        .cp-signatures {
          background: linear-gradient(135deg, #f8fafc, #eff6ff);
          border-radius: 16px;
          padding: 1.5rem;
          border: 1px solid #dbeafe;
          margin-bottom: 1.5rem;
        }
        .cp-signatures__title {
          font-weight: 700;
          font-size: 0.9rem;
          color: #0f172a;
          margin-bottom: 1rem;
          text-align: center;
        }
        .cp-signatures__grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }
        .cp-signature {
          text-align: center;
        }
        .cp-signature__card {
          border-radius: 10px;
          padding: 1rem;
          border: 1px dashed #1a56db40;
          margin-bottom: 0.5rem;
          background: #eff6ff;
        }
        .cp-signature__card--freelance {
          border-color: #16a34a40;
          background: #f0fdf4;
        }
        .cp-signature__name {
          font-weight: 700;
          font-size: 1rem;
          font-style: italic;
          letter-spacing: 0.05em;
        }
        .cp-signature__card .cp-signature__name {
          color: #1a56db;
        }
        .cp-signature__card--freelance .cp-signature__name {
          color: #16a34a;
        }
        .cp-signature__role {
          font-size: 0.75rem;
          color: #64748b;
        }
        .cp-signature__date {
          font-size: 0.7rem;
          color: #94a3b8;
          margin-top: 2px;
        }
        .cp-footer {
          text-align: center;
          padding: 1rem;
          border-top: 1px solid #e2e8f0;
        }
        .cp-footer__ref {
          font-size: 0.7rem;
          color: #94a3b8;
          margin-bottom: 1rem;
        }
        .cp-footer__actions {
          display: flex;
          gap: 0.75rem;
          justify-content: center;
          flex-wrap: wrap;
        }
        .cp-footer__btn {
          padding: 0.65rem 1.4rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.85rem;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .cp-footer__btn svg {
          width: 16px;
          height: 16px;
        }
        .cp-footer__btn--print {
          background: #1a56db;
          color: white;
        }
        .cp-footer__btn--back {
          background: transparent;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }
        @media (max-width: 768px) {
          .cp-parties, .cp-details, .cp-commitments, .cp-signatures__grid {
            grid-template-columns: 1fr;
          }
          .cp-contract__header {
            padding: 1.5rem;
          }
          .cp-contract__body {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}