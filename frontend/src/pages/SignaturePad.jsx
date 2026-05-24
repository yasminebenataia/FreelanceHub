import React, { useRef, useState, useEffect } from 'react';
import './SignaturePad.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export default function SignaturePad({ contractId, userId, userType, onSigned }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Fond blanc
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Configuration du style "peinture"
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0a2540';

    // Effet de pression
    ctx.shadowBlur = 2;
    ctx.shadowColor = 'rgba(10, 37, 64, 0.3)';
  }, []);

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const draw = (e) => {
    e.preventDefault();
    if (!isDrawing) return;

    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current.getContext('2d');

    // Variation de la pression pour effet peinture
    const pressure = Math.random() * 2 + 2;
    ctx.lineWidth = pressure;

    ctx.lineTo(x, y);
    ctx.stroke();

    // Effet de traînée
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    setError('');
  };

  const saveSignature = async () => {
    if (!hasSignature) {
      setError('Veuillez signer avant de valider');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const canvas = canvasRef.current;

      // ✅ Vérifier que le canvas n'est pas vide
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const hasPixels = imageData.data.some(pixel => pixel !== 255);

      if (!hasPixels) {
        setError('La signature est vide. Veuillez signer à nouveau.');
        setLoading(false);
        return;
      }

      // ✅ Compresser l'image pour réduire la taille
      const signatureData = canvas.toDataURL('image/png', 0.7);

      // ✅ Vérifier la taille
      if (signatureData.length > 500000) {
        setError('La signature est trop volumineuse. Veuillez recommencer.');
        setLoading(false);
        return;
      }

      const endpoint = userType === 'freelance'
        ? `/api/contracts/${contractId}/sign-manual-freelance`
        : `/api/contracts/${contractId}/sign-manual-client`;

      console.log('Envoi de la signature...', { endpoint, signatureLength: signatureData.length });

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          signatureData,
          userId: Number(userId)
        })
      });

      const data = await res.json();
      console.log('Réponse serveur:', { status: res.status, data });

      if (res.ok) {
        setSuccess(true);
        setError('');
        onSigned?.(data);
      } else {
        setError(data.error || data.message || 'Erreur lors de la signature');
      }
    } catch (err) {
      console.error('Erreur signature:', err);
      setError('Erreur réseau: ' + (err.message || 'Vérifiez votre connexion'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="signature-success">
        <div className="success-icon">✅</div>
        <h3>Contrat signé avec succès !</h3>
        <p>Votre signature manuscrite a été enregistrée.</p>
      </div>
    );
  }

  return (
    <div className="signature-pad-container">
      <h3>✍️ Signez le contrat</h3>
      <p className="signature-instructions">
        Utilisez votre souris ou doigt pour signer dans la zone ci-dessous
      </p>

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          width={600}
          height={200}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="signature-canvas"
        />
        {!hasSignature && (
          <div className="placeholder-text">Signez ici...</div>
        )}
      </div>

      <div className="signature-actions">
        <button
          className="btn-clear"
          onClick={clearSignature}
          disabled={loading}
        >
          🗑️ Effacer
        </button>
        <button
          className="btn-save"
          onClick={saveSignature}
          disabled={loading || !hasSignature}
        >
          {loading ? '⏳ Enregistrement...' : '✅ Valider la signature'}
        </button>
      </div>

      {error && <div className="error-message">❌ {error}</div>}

      <div className="legal-notice">
        <small>
          🔒 Votre signature est cryptée et stockée de manière sécurisée.
          Conforme à la Loi 2000-83 sur la signature électronique.
        </small>
      </div>
    </div>
  );
}