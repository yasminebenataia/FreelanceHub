import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './VerifyEmailPending.css';

const Icons = {
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  AlertCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </circle>
    </svg>
  ),
  Sparkles: ({ animate = true }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
      {animate && <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite" />}
    </svg>
  ),
};

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Vérification en cours...');
  const [alreadyVerified, setAlreadyVerified] = useState(false);

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setMessage('Token de vérification manquant dans l\'URL.');
      return;
    }

    const verify = async () => {
      try {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token })
        });

        const data = await res.json();

        console.log('🔍 Vérification email - Response:', { status: res.status, ok: res.ok, data });

        // ✅ CORRECTION : Vérification robuste du succès
        // Spring Boot retourne Boolean, on vérifie correctement
        let isSuccess = false;

        if (res.ok === true) {
          // Vérifier data.success (peut être boolean, string ou number)
          if (data.success === true || data.success === 'true' || data.success === 1) {
            isSuccess = true;
          }
          // Si l'email est déjà vérifié, on considère aussi comme un succès
          if (data.alreadyVerified === true) {
            isSuccess = true;
            setAlreadyVerified(true);
          }
        }

        if (isSuccess) {
          setStatus('success');
          if (data.alreadyVerified) {
            setMessage('Cet email est déjà vérifié. Vous pouvez vous connecter.');
          } else {
            setMessage(data.message || 'Email vérifié avec succès !');
          }
          // Redirection après 3 secondes
          setTimeout(() => navigate('/login'), 3000);
        } else {
          setStatus('error');
          // Message d'erreur plus clair
          if (data.message && data.message.includes('expiré')) {
            setMessage('Le lien de vérification a expiré. Veuillez renvoyer un nouvel email.');
          } else if (data.message && data.message.includes('déjà utilisé')) {
            setMessage('Ce lien a déjà été utilisé ou votre email est déjà vérifié.');
          } else {
            setMessage(data.message || 'Échec de la vérification. Le lien est invalide ou a expiré.');
          }
        }
      } catch (err) {
        console.error('❌ Erreur lors de la vérification:', err);
        setStatus('error');
        setMessage('Erreur de connexion au serveur. Veuillez réessayer plus tard.');
      }
    };

    verify();
  }, [searchParams, navigate]);

  const handleResendEmail = async () => {
    // Récupérer l'email depuis l'URL ou localStorage
    const email = searchParams.get('email') || localStorage.getItem('pendingEmail');

    if (!email) {
      setMessage('Impossible de renvoyer l\'email : adresse email non trouvée.');
      return;
    }

    setStatus('verifying');
    setMessage('Envoi en cours...');

    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (res.ok) {
        setStatus('verifying');
        setMessage('✅ Un nouvel email de vérification a été envoyé ! Vérifiez votre boîte de réception.');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setStatus('error');
        setMessage(data.message || 'Erreur lors de l\'envoi. Réessayez plus tard.');
      }
    } catch (err) {
      setStatus('error');
      setMessage('Erreur de connexion au serveur.');
    }
  };

  return (
    <div className="verify-pending-page">
      <div className="vp-bg-deco vp-bg-deco--1" />
      <div className="vp-bg-deco vp-bg-deco--2" />
      <div className="vp-bg-deco vp-bg-deco--3" />

      <nav className="vp-nav">
        <div className="vp-nav__container">
          <a href="/" className="vp-logo">
            <div className="vp-logo__icon"><Icons.Sparkles animate={true} /></div>
            <span className="vp-logo__main">Freelance</span>
            <span className="vp-logo__accent">Hub</span>
          </a>
        </div>
      </nav>

      <main className="vp-main">
        <div className="vp-card">
          <div className="vp-card__gradient-bg" />

          <div className="vp-icon-container">
            <div className={`vp-icon-circle ${
              status === 'success' ? 'vp-icon-circle--success' :
              status === 'error' ? 'vp-icon-circle--error' : ''
            }`}>
              {status === 'verifying' && <Icons.Loading />}
              {status === 'success' && <Icons.CheckCircle />}
              {status === 'error' && <Icons.AlertCircle />}
            </div>
          </div>

          <h1 className="vp-title">
            {status === 'verifying' && 'Vérification en cours...'}
            {status === 'success' && 'Email vérifié !'}
            {status === 'error' && 'Échec de la vérification'}
          </h1>

          <p className="vp-subtitle">{message}</p>

          {status === 'success' && (
            <p className="vp-email" style={{ color: '#16a34a' }}>
              Vous allez être redirigé vers la page de connexion...
            </p>
          )}

          {status === 'error' && (
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
              <button
                className="vp-btn-primary"
                onClick={handleResendEmail}
                style={{ marginBottom: '0.75rem' }}
              >
                Renvoyer l'email de vérification
              </button>
              <button
                className="vp-btn-secondary"
                onClick={() => navigate('/register')}
              >
                Créer un nouveau compte
              </button>
            </div>
          )}

          <button
            className="vp-btn-secondary"
            onClick={() => navigate('/login')}
            style={{ marginTop: status === 'error' ? '0.75rem' : '1rem' }}
          >
            ← Retour à la connexion
          </button>

          {status === 'error' && !message.includes('déjà vérifié') && (
            <p className="vp-footer-text" style={{ marginTop: '1rem', fontSize: '0.75rem' }}>
              Pas reçu d'email ? Vérifiez votre dossier spam ou
              <button onClick={handleResendEmail} className="vp-link" style={{ marginLeft: '4px' }}>
                renvoyez-le
              </button>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}