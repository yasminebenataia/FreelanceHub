import React, { useEffect } from 'react';

export default function StepSuccessClient({ data, navigate }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="success-card">
      {/* Icône animée */}
      <div className="success-icon">✓</div>

      <h2 className="success-title">Inscription réussie ! 🎉</h2>
      <p className="success-sub">
        Bienvenue sur FreelancePro, <strong>{data.firstName}</strong> !<br />
        Votre compte client est activé. Vous pouvez dès maintenant
        publier votre premier projet et trouver le talent idéal.
      </p>

      {/* Récap */}
      <div className="success-details">
        {data.companyName && (
          <div className="success-detail-row">
            <span>Entreprise</span>
            <span>{data.companyName}</span>
          </div>
        )}
        {data.companyType && (
          <div className="success-detail-row">
            <span>Type</span>
            <span>{data.companyType}</span>
          </div>
        )}
        {data.talentType && (
          <div className="success-detail-row">
            <span>Talent recherché</span>
            <span>{data.talentType}</span>
          </div>
        )}
        {data.budget && (
          <div className="success-detail-row">
            <span>Budget</span>
            <span>{data.budget}</span>
          </div>
        )}
        <div className="success-detail-row">
          <span>Email</span>
          <span>{data.email}</span>
        </div>
      </div>

      {/* Actions */}
      <button
        className="btn-primary green"
        style={{ marginBottom: '0.75rem' }}
        onClick={() => navigate('/dashboard/client')}
      >
        📋 Accéder à mon dashbord
      </button>



      <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: '#94a3b8' }}>
        Un email de confirmation a été envoyé à <strong>{data.email}</strong>
      </p>
    </div>
  );
}