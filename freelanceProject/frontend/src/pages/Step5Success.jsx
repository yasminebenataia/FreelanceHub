import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Step5Success({ formData }) {
  const navigate = useNavigate();
  return (
    <div className="step-card" style={{ textAlign: 'center', padding: '3rem 2.5rem' }}>
      <div style={{ fontSize: 64, marginBottom: '1rem' }}>🎉</div>
      <h1 style={{ fontSize: '1.8rem' }}>Inscription réussie !</h1>
      <p className="subtitle" style={{ maxWidth: 380, margin: '0 auto 2rem' }}>
        Bienvenue {formData.firstName} ! Votre profil freelance est créé et en cours de vérification.
      </p>

      <div style={{
        background: '#f5f3ff', border: '1.5px solid #c7d2fe',
        borderRadius: 12, padding: '1.25rem', marginBottom: '2rem', textAlign: 'left'
      }}>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#4338ca' }}>
          ✅ <strong>{formData.skills?.length || 0} compétences</strong> enregistrées<br />
          ✅ <strong>TJM :</strong> {formData.tjm} DT/jour<br />
          ✅ <strong>Domaine :</strong> {formData.mainDomain}
        </p>
      </div>

      <button className="btn-primary" onClick={() => navigate('/dashboard/freelance')}>
        Accéder à mon espace →
      </button>
      <button className="btn-secondary" onClick={() => navigate('/')}>
        Retour à l'accueil
      </button>
    </div>
  );
}