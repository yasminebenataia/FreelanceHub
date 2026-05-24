// components/ElectronicSignature.jsx
import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export default function ElectronicSignature({ contract, userId, userType, onSigned }) {
  const [step, setStep] = useState('idle'); // idle | requesting | otp | signing | success
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isAlreadySigned = userType === 'freelance'
    ? contract.freelanceSignedAt
    : contract.clientSignedAt;

   const requestOtp = async () => {
     setLoading(true);
     setError('');
     try {
       const res = await fetch(`${API_URL}/api/contracts/${contract.id}/request-otp`, {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${localStorage.getItem('token')}`
         },
         body: JSON.stringify({ userId })
       });
       const data = await res.json();

       if (res.ok) {
         setStep('otp');
         // ❌ SUPPRIMÉ : alert(`📱 OTP (mode démo): ${data.message}`);
       } else {
         setError(data.error || 'Erreur');
       }
     } catch (err) {
       setError('Erreur réseau');
     }
     setLoading(false);
   };

  const signContract = async () => {
    if (otp.length !== 6) {
      setError('Le OTP doit faire 6 chiffres');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/contracts/${contract.id}/sign-electronic`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ userId, otp })
      });
      const data = await res.json();

      if (res.ok) {
        setStep('success');
        onSigned?.(data);
      } else {
        setError(data.error || 'Erreur de signature');
        setStep('otp');
      }
    } catch (err) {
      setError('Erreur réseau');
      setStep('otp');
    }
    setLoading(false);
  };

  if (isAlreadySigned) {
    return (
      <div className="signature-status signed">
        <div className="signature-stamp">✅ SIGNÉ ÉLECTRONIQUEMENT</div>
        <div className="signature-details">
          <p>Date: {userType === 'freelance' ? contract.freelanceSignedAt : contract.clientSignedAt}</p>
          <p>IP: {userType === 'freelance' ? contract.freelanceSignIp : contract.clientSignIp}</p>
          <p>Hash: {contract.contractHash?.substring(0, 16)}...</p>
        </div>
        <a
          href={`${API_URL}/api/contracts/${contract.id}/pdf`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-download"
        >
          📄 Télécharger le PDF signé
        </a>
      </div>
    );
  }

  return (
    <div className="electronic-signature">
      {step === 'idle' && (
        <button
          className="btn-sign"
          onClick={requestOtp}
          disabled={loading}
        >
          {loading ? '⏳ Envoi...' : '✍️ Signer électroniquement'}
        </button>
      )}

      {step === 'otp' && (
        <div className="otp-form">
          <p>📱 Entrez le code OTP envoyé à votre téléphone</p>
          <input
            type="text"
            maxLength="6"
            placeholder="000000"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            className="otp-input"
          />
          <div className="otp-actions">
            <button
              className="btn-confirm"
              onClick={signContract}
              disabled={loading || otp.length !== 6}
            >
              {loading ? '⏳ Signature...' : '✅ Confirmer la signature'}
            </button>
            <button
              className="btn-resend"
              onClick={requestOtp}
              disabled={loading}
            >
              🔄 Renvoyer OTP
            </button>
          </div>
        </div>
      )}

      {step === 'success' && (
        <div className="signature-success">
          <div className="success-icon">🎉</div>
          <h3>Contrat signé avec succès !</h3>
          <p>Votre signature électronique a valeur juridique conformément à la Loi 2000-83.</p>
          <a
            href={`${API_URL}/api/contracts/${contract.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-download"
          >
            📄 Voir le PDF signé
          </a>
        </div>
      )}

      {error && <div className="error-message">❌ {error}</div>}

      <div className="legal-info">
        <small>
          🔒 Signature conforme Loi 2000-83 | OTP sécurisé | Horodatage certifié
        </small>
      </div>
    </div>
  );
}