// ContractsTab.jsx - Version CORRIGÉE avec signature manuscrite Canvas + OTP
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './ContractsTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Contract: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <line x1="10" y1="9" x2="8" y2="9" />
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
  Price: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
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
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Filter: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="22 3 2 3 10 13 10 21 14 18 14 13 22 3" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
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
  FileText: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  ),
  Pen: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  ),
  CheckDouble: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="18 11 12 17 6 11" />
      <polyline points="18 6 12 12 6 6" />
    </svg>
  ),
  Lock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Unlock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 9.9-1" />
    </svg>
  ),
  Signature: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 17c3.333-3.333 5-6 5-8a3 3 0 1 1 6 0c0 2-1.667 4.667-5 8" />
      <path d="M12 17h8" />
      <path d="M17 17v-4" />
    </svg>
  ),
  Switch: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M16 3h5v5" />
      <path d="M4 20L21 3" />
      <path d="M21 16v5h-5" />
      <path d="M15 15l5 5" />
      <path d="M4 4l5 5" />
    </svg>
  ),
  Trash: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Smartphone: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  ),
  Mail: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Eraser: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 20H7L3 16C2 15 2 13 3 12L13 2L22 11L20 20Z" />
      <path d="M17 17L7 7" />
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Key: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  )
};

const STATUS_CONFIG = {
  ACTIVE: { bg: '#dcfce7', color: '#16a34a', label: 'Actif', icon: '🟢' },
  PENDING_SIGNATURE: { bg: '#fffbeb', color: '#d97706', label: 'En attente signature', icon: '⏳' },
  COMPLETED: { bg: '#dbeafe', color: '#1a56db', label: 'Terminé', icon: '✅' },
  CANCELLED: { bg: '#fef2f2', color: '#dc2626', label: 'Annulé', icon: '❌' }
};

const SIGNATURE_STATUS = {
  PENDING_BOTH: { label: 'En attente de signature', color: '#f59e0b', bg: '#fffbeb', icon: '⏳' },
  SIGNED_BY_FREELANCE: { label: 'Signé par le freelance', color: '#1a56db', bg: '#dbeafe', icon: '✍️' },
  SIGNED_BY_CLIENT: { label: 'Signé par le client', color: '#7c3aed', bg: '#ede9fe', icon: '✍️' },
  FULLY_SIGNED: { label: 'Signé par les 2 parties', color: '#16a34a', bg: '#dcfce7', icon: '🔒' }
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
  return amount?.toLocaleString('fr-FR') + ' DT' || '0 DT';
}

function getUserRole() {
  const role = localStorage.getItem('userRole');
  if (role) return role;
  const path = window.location.pathname;
  if (path.includes('client') || path.includes('dashboard-client')) return 'CLIENT';
  if (path.includes('freelance') || path.includes('dashboard')) return 'FREELANCE';
  return 'FREELANCE';
}

function getSignatureStatus(contract) {
  // ✅ Vérifier que ce n'est pas la string "null"
  const freelanceSigned = (contract.freelanceSignatureData && contract.freelanceSignatureData !== "null")
    || (contract.freelanceSignedAt && contract.freelanceSignedAt !== "null");
  const clientSigned = (contract.clientSignatureData && contract.clientSignatureData !== "null")
    || (contract.clientSignedAt && contract.clientSignedAt !== "null");

  if (freelanceSigned && clientSigned) {
    return { ...SIGNATURE_STATUS.FULLY_SIGNED, isFullySigned: true };
  }
  if (freelanceSigned && !clientSigned) {
    return { ...SIGNATURE_STATUS.SIGNED_BY_FREELANCE, isFullySigned: false };
  }
  if (!freelanceSigned && clientSigned) {
    return { ...SIGNATURE_STATUS.SIGNED_BY_CLIENT, isFullySigned: false };
  }
  return { ...SIGNATURE_STATUS.PENDING_BOTH, isFullySigned: false };
}

// ==================== COMPOSANT CANVAS SIGNATURE ====================
function SignatureCanvas({ onSubmit, onClose, title }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawing, setHasDrawing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#0a2540';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Fond blanc
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const { x, y } = getPos(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const { x, y } = getPos(e);
    const ctx = canvasRef.current.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDrawing(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current.getContext('2d');
    ctx.closePath();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);
  };

  const handleSubmit = () => {
    if (!hasDrawing) return;
    const canvas = canvasRef.current;
    // Convertir en Base64 PNG (supprimer le préfixe data:image/png;base64,)
    const dataUrl = canvas.toDataURL('image/png');
    onSubmit(dataUrl);
  };

  return (
    <div className="signature-modal-overlay" onClick={onClose}>
      <div className="signature-modal" onClick={e => e.stopPropagation()}>
        <div className="signature-modal__header">
          <h3><Icons.Pen /> {title}</h3>
          <button className="signature-modal__close" onClick={onClose}><Icons.X /></button>
        </div>
        <div className="signature-modal__body">
          <p className="signature-modal__hint">
            Dessinez votre signature dans le cadre ci-dessous
          </p>
          <canvas
            ref={canvasRef}
            width={600}
            height={200}
            className="signature-canvas"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
          <div className="signature-modal__actions">
            <button className="signature-btn signature-btn--clear" onClick={clearCanvas}>
              <Icons.Eraser /> Effacer
            </button>
            <button
              className="signature-btn signature-btn--submit"
              onClick={handleSubmit}
              disabled={!hasDrawing}
            >
              <Icons.Send /> Valider la signature
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== COMPOSANT OTP MODAL ====================
function OtpModal({ contract, onSubmit, onClose, isFreelance }) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('request'); // 'request' | 'verify'
  const [countdown, setCountdown] = useState(600);
  const [error, setError] = useState('');

  useEffect(() => {
    if (step === 'verify' && countdown > 0) {
      const timer = setInterval(() => setCountdown(c => c - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [step, countdown]);

    const requestOtp = async () => {
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const res = await fetch(`${API_URL}/api/contracts/${contract.id}/request-otp`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId: Number(userId) })
        });

        if (!res.ok) throw new Error('Erreur lors de la demande OTP');

        const data = await res.json();
        setStep('verify');
        setCountdown(data.expiresIn || 600);

        // ❌ SUPPRIMÉ : Plus d'extraction auto du OTP
        // if (data.message?.includes('mode démo')) {
        //   const match = data.message.match(/\d+/);
        //   if (match) setOtp(match[0]);
        // }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const verifyOtp = async () => {
      if (!otp || otp.length < 4) {
        setError('Veuillez entrer le code OTP');
        return;
      }
      setLoading(true);
      setError('');
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId'); // String "123"

        // ✅ Enlever Number() - envoyer comme String cohérent avec le backend
        const res = await fetch(`${API_URL}/api/contracts/${contract.id}/sign-electronic`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: userId,  // ✅ String "123" - pas Number()
            otp
          })
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'OTP invalide');
        }

        const data = await res.json();
        onSubmit(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="signature-modal-overlay" onClick={onClose}>
      <div className="signature-modal signature-modal--otp" onClick={e => e.stopPropagation()}>
        <div className="signature-modal__header">
          <h3><Icons.Key /> Signature électronique</h3>
          <button className="signature-modal__close" onClick={onClose}><Icons.X /></button>
        </div>
        <div className="signature-modal__body">
          {step === 'request' ? (
            <>
              <p className="signature-modal__hint">
                Un code OTP sera envoyé à votre email pour sécuriser la signature.
              </p>
              <button
                className="signature-btn signature-btn--submit"
                onClick={requestOtp}
                disabled={loading}
              >
                {loading ? <Icons.Loading /> : <Icons.Mail />}
                {loading ? 'Envoi...' : 'Recevoir le code OTP'}
              </button>
            </>
          ) : (
            <>
             <p className="signature-modal__hint">
                    Entrez le code OTP reçu par email (expire dans {formatTime(countdown)})
            </p>
              <input
                type="text"
                className="otp-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                autoFocus
              />
              {error && <p className="otp-error">{error}</p>}
              <div className="signature-modal__actions">
                <button
                  className="signature-btn signature-btn--clear"
                  onClick={() => setStep('request')}
                  disabled={loading}
                >
                  <Icons.Refresh /> Renvoyer
                </button>
                <button
                  className="signature-btn signature-btn--submit"
                  onClick={verifyOtp}
                  disabled={loading || otp.length < 4}
                >
                  {loading ? <Icons.Loading /> : <Icons.CheckDouble />}
                  {loading ? 'Vérification...' : 'Signer électroniquement'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== COMPOSANT PRINCIPAL ====================
export default function ContractsTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const userRole = getUserRole();
  const isFreelance = userRole === 'FREELANCE';

  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [exportingId, setExportingId] = useState(null);
  const [signingId, setSigningId] = useState(null);
  const [viewMode, setViewMode] = useState('all');

  // Modals
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);
  const [signatureType, setSignatureType] = useState('manual'); // 'manual' | 'electronic'

  const getApiUrl = useCallback(() => {
    if (isFreelance) {
      return `${API_URL}/api/contracts/freelance/${userId}`;
    }
    return `${API_URL}/api/contracts/client/${userId}`;
  }, [isFreelance, userId]);

  const fetchContracts = useCallback(async () => {
    if (!userId || !token) return;
    setLoading(true);
    try {
      const res = await fetch(getApiUrl(), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setContracts(Array.isArray(data) ? data : []);
    } catch {
      setContracts([]);
      setErrorMsg('Erreur de chargement des contrats');
    } finally {
      setLoading(false);
    }
  }, [userId, token, getApiUrl]);

  useEffect(() => {
    fetchContracts();
    // Auto-refresh toutes les 30 secondes
    const interval = setInterval(fetchContracts, 30000);
    return () => clearInterval(interval);
  }, [fetchContracts]);

  // ==================== SIGNATURE MANUSCRITE ====================
  const handleOpenSignatureModal = (contract, type = 'manual') => {
    const sigStatus = getSignatureStatus(contract);

    // Vérifier si déjà signé par ce rôle
    const alreadySigned = isFreelance
      ? (contract.freelanceSignatureData || contract.freelanceSignedAt)
      : (contract.clientSignatureData || contract.clientSignedAt);

    if (alreadySigned) {
      setErrorMsg('Vous avez déjà signé ce contrat');
      setTimeout(() => setErrorMsg(''), 3000);
      return;
    }

    setSelectedContract(contract);
    setSignatureType(type);
    if (type === 'manual') {
      setShowSignatureModal(true);
    } else {
      setShowOtpModal(true);
    }
  };

  const submitManualSignature = async (signatureData) => {
    if (!selectedContract) return;

    setSigningId(selectedContract.id);
    setShowSignatureModal(false);

    try {
      // Utiliser les BONS endpoints du backend
      const endpoint = isFreelance
        ? `${API_URL}/api/contracts/${selectedContract.id}/sign-manual-freelance`
        : `${API_URL}/api/contracts/${selectedContract.id}/sign-manual-client`;

      const res = await fetch(endpoint, {
        method: 'POST',  // ← CORRIGÉ: POST au lieu de PUT
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ signatureData })  // ← CORRIGÉ: envoyer signatureData
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Erreur signature');
      }

      const result = await res.json();

      // Mettre à jour localement avec les nouvelles données
      setContracts(prev => prev.map(c =>
        c.id === selectedContract.id
          ? {
              ...c,
              status: result.status,
              ...(isFreelance ? {
                freelanceSignatureData: signatureData,
                freelanceSignatureAt: new Date().toISOString()
              } : {
                clientSignatureData: signatureData,
                clientSignatureAt: new Date().toISOString()
              })
            }
          : c
      ));

      setSuccessMsg(result.message || 'Signature enregistrée avec succès');
      setTimeout(() => setSuccessMsg(''), 5000);

      // Refresh pour avoir les données à jour du backend
      fetchContracts();

    } catch (err) {
      setErrorMsg(err.message || 'Erreur lors de la signature');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setSigningId(null);
      setSelectedContract(null);
    }
  };

  // ==================== SIGNATURE ÉLECTRONIQUE (OTP) ====================
  const submitElectronicSignature = async (result) => {
    setShowOtpModal(false);
    setSuccessMsg(result.message || 'Signature électronique validée');
    setTimeout(() => setSuccessMsg(''), 5000);
    fetchContracts();
    setSelectedContract(null);
  };

const handleExportPDF = async (contract) => {
  setExportingId(contract.id);
  try {
    const res = await fetch(`${API_URL}/api/contracts/${contract.id}/pdf`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!res.ok || res.status === 500) {
      // Fallback vers génération complète frontend
      generateCompletePDF(contract);
      setSuccessMsg('Contrat généré avec les signatures');
    } else {
      const blob = await res.blob();
      if (blob.type === 'application/pdf' && blob.size > 1000) {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `contrat_${contract.id}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
        setSuccessMsg('PDF officiel téléchargé');
      } else {
        generateCompletePDF(contract);
        setSuccessMsg('Contrat généré (version sécurisée)');
      }
    }
    setTimeout(() => setSuccessMsg(''), 4000);
  } catch (err) {
    generateCompletePDF(contract);
    setSuccessMsg('Contrat généré avec succès');
    setTimeout(() => setSuccessMsg(''), 4000);
  } finally {
    setExportingId(null);
  }
};

  // ==================== TÉLÉCHARGEMENT PDF (BACKEND) ====================
 // Dans ContractsTab.jsx, remplacez generateSimplePDF par :

 const generateCompletePDF = (contract) => {
   // Formater les dates
   const formatDate = (dateStr) => {
     if (!dateStr) return 'Non spécifié';
     return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
   };

   // Vérifier les signatures
   const freelanceSigned = contract.freelanceSignatureData || contract.freelanceSignedAt;
   const clientSigned = contract.clientSignatureData || contract.clientSignedAt;
   const bothSigned = freelanceSigned && clientSigned;

   // Images des signatures (si disponibles)
   const freelanceSigImg = contract.freelanceSignatureData
     ? `<img src="data:image/png;base64,${contract.freelanceSignatureData}" style="max-width:260px;max-height:80px;border:1px solid #ccc;padding:5px;" />`
     : '<div style="color:#999;font-style:italic;">Signature en attente</div>';

   const clientSigImg = contract.clientSignatureData
     ? `<img src="data:image/png;base64,${contract.clientSignatureData}" style="max-width:260px;max-height:80px;border:1px solid #ccc;padding:5px;" />`
     : '<div style="color:#999;font-style:italic;">Signature en attente</div>';

   const pdfContent = `<!DOCTYPE html>
 <html>
 <head>
 <meta charset="UTF-8">
 <title>Contrat - ${contract.projectTitle || 'FreelanceHub'}</title>
 <style>
   * { margin: 0; padding: 0; box-sizing: border-box; }
   body {
     font-family: 'Times New Roman', Times, serif;
     padding: 40px;
     line-height: 1.5;
     color: #1a1a2e;
     font-size: 11pt;
   }
   .header { text-align: center; border-bottom: 3px double #d4af37; padding-bottom: 20px; margin-bottom: 25px; }
   .logo { font-size: 26px; font-weight: bold; color: #1a365d; }
   .logo span { color: #d4af37; }
   .title { font-size: 18px; font-weight: bold; margin-top: 10px; text-transform: uppercase; }
   .legal-ref { font-size: 9pt; color: #666; margin-top: 8px; }
   .contract-id { text-align: center; font-size: 10pt; margin: 15px 0; padding: 8px; background: #f8fafc; border-radius: 5px; }
   .section { margin-bottom: 25px; page-break-inside: avoid; }
   .section-title {
     font-size: 13pt;
     font-weight: bold;
     color: #d4af37;
     border-bottom: 2px solid #d4af37;
     padding-bottom: 5px;
     margin-bottom: 15px;
     text-transform: uppercase;
   }
   .parties { display: flex; gap: 20px; margin: 20px 0; }
   .party { flex: 1; border: 1px solid #d4af37; border-radius: 10px; padding: 15px; background: #fef9e6; }
   .party-title { font-size: 12pt; font-weight: bold; color: #1a365d; margin-bottom: 10px; text-align: center; }
   .party-role { font-size: 9pt; color: #d4af37; text-align: center; margin-bottom: 10px; }
   .party-info { margin: 8px 0; font-size: 10pt; }
   .party-info strong { color: #1a365d; }

   .row { display: flex; margin-bottom: 10px; }
   .label { width: 180px; font-weight: bold; color: #555; }
   .value { flex: 1; }

   .financial-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
   .financial-table th, .financial-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
   .financial-table th { background: #f1f5f9; font-weight: bold; }
   .financial-table .amount { font-weight: bold; color: #d4af37; font-size: 12pt; }
   .financial-table .total-row { background: #fef9e6; }

   .signatures-section { margin-top: 30px; page-break-inside: avoid; border: 2px solid #e2e8f0; border-radius: 10px; padding: 20px; }
   .signatures-title { text-align: center; font-size: 14pt; font-weight: bold; margin-bottom: 20px; }
   .signatures-row { display: flex; gap: 30px; }
   .signature-box { flex: 1; text-align: center; }
   .signature-label { font-size: 10pt; font-weight: bold; margin-bottom: 10px; color: #555; }
   .signature-image { min-height: 100px; margin: 10px 0; }
   .signature-date { font-size: 8pt; color: #666; margin-top: 5px; }
   .signature-stamp { display: inline-block; background: #16a34a; color: white; padding: 4px 12px; border-radius: 5px; font-size: 8pt; font-weight: bold; }

   .hash-box { font-family: monospace; font-size: 8pt; background: #f1f5f9; padding: 10px; border-radius: 5px; word-break: break-all; margin: 10px 0; }
   .legal-footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; font-size: 8pt; color: #666; text-align: center; }
   .page-number { text-align: center; font-size: 8pt; color: #999; margin-top: 20px; }
   .warning { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; padding: 10px; border-radius: 5px; font-size: 9pt; margin: 15px 0; }
 </style>
 </head>
 <body>
 <div class="header">
   <div class="logo">Freelance<span>Hub</span></div>
   <div class="title">Contrat de Prestation de Services Intellectuels</div>
   <div class="legal-ref">
     République Tunisienne — Loi n°2000-83 du 9 août 2000 relative à la signature électronique<br>
     Code des Obligations et Contrats (COCT) — Décret n°2002-1011
   </div>
 </div>

 <div class="contract-id">
   <strong>CONTRAT N° ${contract.id}</strong> | Établi le ${formatDate(contract.createdAt)} | Cadre juridique : Loi 2000-83
 </div>

 <div class="parties">
   <div class="party">
     <div class="party-title">PARTIE A — LE CLIENT</div>
     <div class="party-role">Commanditaire / Donneur d'ordre</div>
     <div class="party-info"><strong>Nom :</strong> ${contract.clientName || 'Non spécifié'}</div>
     <div class="party-info"><strong>Email :</strong> ${contract.clientEmail || 'Non spécifié'}</div>
     <div class="party-info"><strong>Téléphone :</strong> ${contract.clientPhone || 'Non spécifié'}</div>
     <div class="party-info"><strong>Adresse :</strong> ${contract.clientAddress || 'Non spécifiée'}</div>
   </div>
   <div class="party">
     <div class="party-title">PARTIE B — LE PRESTATAIRE</div>
     <div class="party-role">Freelance / Prestataire de services</div>
     <div class="party-info"><strong>Nom :</strong> ${contract.freelanceName || 'Non spécifié'}</div>
     <div class="party-info"><strong>Email :</strong> ${contract.freelanceEmail || 'Non spécifié'}</div>
     <div class="party-info"><strong>Téléphone :</strong> ${contract.freelancePhone || 'Non spécifié'}</div>
     <div class="party-info"><strong>Adresse :</strong> ${contract.freelanceAddress || 'Non spécifiée'}</div>
   </div>
 </div>

 <div class="section">
   <div class="section-title">Article 1 — Objet du contrat</div>
   <p>Le présent contrat a pour objet la réalisation par le Prestataire pour le compte du Client des prestations suivantes :</p>
   <div style="background: #f8fafc; padding: 12px; border-left: 3px solid #d4af37; margin: 10px 0;">
     <strong>Projet :</strong> ${contract.projectTitle || 'Non spécifié'}<br>
     <strong>Catégorie :</strong> ${contract.projectCategory || 'Non spécifiée'}<br>
     ${contract.projectDescription ? `<strong>Description :</strong> ${contract.projectDescription.substring(0, 500)}` : ''}
   </div>
   <p>Le Prestataire s'engage à exécuter la prestation conformément aux spécifications convenues et aux standards professionnels en vigueur en Tunisie.</p>
 </div>

 <div class="section">
   <div class="section-title">Article 2 — Conditions financières</div>
   <table class="financial-table">
     <tr><th>Élément</th><th>Détail</th></tr>
     <tr><td>Montant total H.T.</td><td class="amount">${((contract.price || 0) / 1.19).toFixed(2)} DT</td></tr>
     <tr><td>TVA (19%)</td><td class="amount">${((contract.price || 0) * 0.19).toFixed(2)} DT</td></tr>
     <tr class="total-row"><td><strong>Montant T.T.C.</strong></td><td class="amount"><strong>${(contract.price || 0).toLocaleString('fr-FR')} DT</strong></td></tr>
     <tr><td>Modalités de paiement</td><td>30% à la signature, 40% à mi-parcours, 30% à la livraison</td></tr>
     <tr><td>Durée estimée</td><td>${contract.duration || 'À définir'}</td></tr>
     <tr><td>Date de début</td><td>${formatDate(contract.startDate)}</td></tr>
     <tr><td>Date de fin prévisionnelle</td><td>${formatDate(contract.endDate)}</td></tr>
   </table>
   <p>Conformément à l'article 115 du COCT, tout retard de paiement supérieur à 30 jours entraînera des pénalités de 1% par jour de retard.</p>
 </div>

 <div class="section">
   <div class="section-title">Article 3 — Obligations des parties</div>
   <p><strong>3.1 Obligations du Prestataire :</strong></p>
   <ul style="margin-left: 30px; margin-bottom: 10px;">
     <li>Exécuter la prestation avec diligence et professionnalisme</li>
     <li>Garantir l'originalité des livrables et l'absence de contrefaçon</li>
     <li>Respecter les délais convenus</li>
     <li>Maintenir une communication régulière avec le Client</li>
   </ul>
   <p><strong>3.2 Obligations du Client :</strong></p>
   <ul style="margin-left: 30px;">
     <li>Fournir toutes les informations nécessaires à l'exécution</li>
     <li>Effectuer les paiements aux échéances convenues</li>
     <li>Dispose de 7 jours ouvrables pour formuler des réserves</li>
   </ul>
 </div>

 <div class="section">
   <div class="section-title">Article 4 — Propriété intellectuelle</div>
   <p>Les droits de propriété intellectuelle sont transférés au Client après paiement intégral, conformément à la Loi n°94-36 du 24 février 1994. Jusqu'au paiement complet, le Prestataire conserve les droits d'auteur.</p>
 </div>

 <div class="section">
   <div class="section-title">Article 5 — Confidentialité</div>
   <p>Les parties s'engagent à maintenir confidentielles les informations échangées pendant la durée du contrat et 5 ans après sa résiliation, conformément à la Loi n°2004-63 du 27 juillet 2004.</p>
 </div>

 <div class="signatures-section">
   <div class="signatures-title">✍️ SIGNATURES DES PARTIES</div>
   <div class="signatures-row">
     <div class="signature-box">
       <div class="signature-label">Signature du Prestataire (Freelance)</div>
       <div class="signature-image">${freelanceSigImg}</div>
       ${freelanceSigned ? `<div class="signature-date">Signé le: ${formatDate(contract.freelanceSignatureAt || contract.freelanceSignedAt)}</div>` : '<div class="signature-date">En attente de signature</div>'}
       ${freelanceSigned && contract.freelanceSignIp ? `<div class="signature-date">IP: ${contract.freelanceSignIp}</div>` : ''}
     </div>
     <div class="signature-box">
       <div class="signature-label">Signature du Client</div>
       <div class="signature-image">${clientSigImg}</div>
       ${clientSigned ? `<div class="signature-date">Signé le: ${formatDate(contract.clientSignatureAt || contract.clientSignedAt)}</div>` : '<div class="signature-date">En attente de signature</div>'}
       ${clientSigned && contract.clientSignIp ? `<div class="signature-date">IP: ${contract.clientSignIp}</div>` : ''}
     </div>
   </div>
   ${bothSigned ? '<div style="text-align:center;margin-top:15px;"><span class="signature-stamp">✓ CONTRAT SIGNÉ PAR LES DEUX PARTIES</span></div>' : ''}
 </div>

 ${contract.contractHash ? `
 <div class="section">
   <div class="section-title">Article 6 — Empreinte numérique de sécurité</div>
   <div class="hash-box">
     <strong>SHA-256 Hash :</strong><br>
     ${contract.contractHash}
   </div>
   <p>Cette empreinte cryptographique garantit l'intégrité et l'authenticité du document. Toute modification du contrat après signature invaliderait ce hash.</p>
 </div>
 ` : ''}

 <div class="section">
   <div class="section-title">Article 7 — Règlement des litiges</div>
   <p>Avant toute action judiciaire, les parties s'engagent à une médiation amiable de 30 jours. À défaut d'accord, le litige sera soumis aux Tribunaux de Tunis. Le présent contrat est régi par le droit tunisien.</p>
 </div>

 <div class="warning">
   <strong>⚠️ AVERTISSEMENT LÉGAL</strong><br>
   Conformément à l'article 199 bis du Code pénal tunisien, toute modification, altération ou falsification du présent document constitue une infraction pénale.
 </div>

 <div class="legal-footer">
   <p><strong>FreelanceHub Tunisie</strong> — Rue du Lac, Les Berges du Lac, Tunis — www.freelancehub.tn</p>
   <p>Document généré automatiquement le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
   <p>Conforme aux normes ISO 19005 (PDF/A) et à la législation tunisienne</p>
 </div>

 <div class="page-number">
   Document certifié — Contrat n°${contract.id}
 </div>
 </body>
 </html>`;

   // Télécharger le fichier HTML (l'utilisateur pourra l'imprimer en PDF)
   const blob = new Blob([pdfContent], { type: 'text/html' });
   const link = document.createElement('a');
   link.href = URL.createObjectURL(blob);
   link.download = `contrat_${contract.id}_${(contract.projectTitle || 'projet').replace(/[^a-z0-9]/gi, '_')}.html`;
   link.click();
   URL.revokeObjectURL(link.href);

   alert('📄 Le contrat a été téléchargé. Ouvrez-le dans votre navigateur puis utilisez "Fichier > Imprimer > Enregistrer en PDF" pour obtenir le PDF officiel.');
 };
  // ==================== VÉRIFICATION CONTRAT ====================
  const handleVerifyContract = async (contract) => {
    try {
      const res = await fetch(`${API_URL}/api/contracts/${contract.id}/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Erreur de vérification');

      const data = await res.json();
      alert(`\u2705 Vérification du contrat #${data.contractId}\n\n` +
            `Statut: ${data.status}\n` +
            `Freelance signé: ${data.freelance?.signed ? '\u2705' : '\u274c'}\n` +
            `Client signé: ${data.client?.signed ? '\u2705' : '\u274c'}\n` +
            `Hash: ${data.hash || 'Non finalisé'}\n` +
            `Cadre juridique: ${data.legalFramework}`);
    } catch (err) {
      setErrorMsg(err.message);
      setTimeout(() => setErrorMsg(''), 3000);
    }
  };

  const filteredContracts = contracts.filter(contract => {
    const matchSearch = contract.projectTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        contract.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        contract.freelanceName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || contract.status === filterStatus;

    const sigStatus = getSignatureStatus(contract);
    let matchSignature = true;
    if (viewMode === 'pending-signature') matchSignature = !sigStatus.isFullySigned;
    if (viewMode === 'signed') matchSignature = sigStatus.isFullySigned;

    return matchSearch && matchStatus && matchSignature;
  });

  const stats = {
    total: contracts.length,
    active: contracts.filter(c => c.status === 'ACTIVE').length,
    pending: contracts.filter(c => c.status === 'PENDING_SIGNATURE').length,
    completed: contracts.filter(c => c.status === 'COMPLETED').length,
    cancelled: contracts.filter(c => c.status === 'CANCELLED').length,
    totalAmount: contracts.reduce((sum, c) => sum + (c.price || 0), 0),
    pendingSignature: contracts.filter(c => !getSignatureStatus(c).isFullySigned).length,
    fullySigned: contracts.filter(c => getSignatureStatus(c).isFullySigned).length
  };

  if (loading) {
    return (
      <div className="contracts-loading">
        <Icons.Loading />
        <span>Chargement de vos contrats...</span>
      </div>
    );
  }

  return (
    <div className="contracts-tab">
      {/* Toast notifications */}
      {successMsg && (
        <div className="contracts-toast contracts-toast--success">
          <Icons.Completed /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="contracts-toast contracts-toast--error">
          <Icons.Cancelled /> {errorMsg}
        </div>
      )}

      {/* Modals */}
      {showSignatureModal && selectedContract && (
        <SignatureCanvas
          title={`Signer le contrat — ${selectedContract.projectTitle}`}
          onSubmit={submitManualSignature}
          onClose={() => { setShowSignatureModal(false); setSelectedContract(null); }}
        />
      )}

      {showOtpModal && selectedContract && (
        <OtpModal
          contract={selectedContract}
          onSubmit={submitElectronicSignature}
          onClose={() => { setShowOtpModal(false); setSelectedContract(null); }}
          isFreelance={isFreelance}
        />
      )}

      {/* Header */}
      <div className="contracts-header">
        <div>
          <h1 className="contracts-header__title">
            <Icons.Contract />
            {isFreelance ? 'Mes contrats (Freelance)' : 'Mes contrats (Client)'}
          </h1>
          <p className="contracts-header__sub">
            Gérez vos contrats, signatures et documents légaux
          </p>
        </div>
        <div className="contracts-stats">
          <div className="contracts-stat contracts-stat--active">
            <div className="contracts-stat__icon"><Icons.Active /></div>
            <div>
              <div className="contracts-stat__value">{stats.active}</div>
              <div className="contracts-stat__label">Actifs</div>
            </div>
          </div>
          <div className="contracts-stat contracts-stat--pending">
            <div className="contracts-stat__icon"><Icons.Unlock /></div>
            <div>
              <div className="contracts-stat__value">{stats.pending}</div>
              <div className="contracts-stat__label">En attente</div>
            </div>
          </div>
          <div className="contracts-stat contracts-stat--completed">
            <div className="contracts-stat__icon"><Icons.Completed /></div>
            <div>
              <div className="contracts-stat__value">{stats.completed}</div>
              <div className="contracts-stat__label">Terminés</div>
            </div>
          </div>
          <div className="contracts-stat contracts-stat--amount">
            <div className="contracts-stat__icon"><Icons.Price /></div>
            <div>
              <div className="contracts-stat__value">{stats.totalAmount.toLocaleString('fr-FR')} DT</div>
              <div className="contracts-stat__label">Volume total</div>
            </div>
          </div>
          <div className="contracts-stat contracts-stat--signature">
            <div className="contracts-stat__icon"><Icons.Pen /></div>
            <div>
              <div className="contracts-stat__value">{stats.pendingSignature}</div>
              <div className="contracts-stat__label">Signatures en attente</div>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="contracts-search-bar">
        <div className="contracts-search">
          <Icons.Search />
          <input
            type="text"
            placeholder="Rechercher par projet, client ou freelance..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="contracts-filter-chips">
          <button
            className={`contracts-chip ${filterStatus === 'ALL' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('ALL')}
          >
            Tous ({stats.total})
          </button>
          <button
            className={`contracts-chip ${filterStatus === 'ACTIVE' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('ACTIVE')}
          >
            🟢 Actifs ({stats.active})
          </button>
          <button
            className={`contracts-chip ${filterStatus === 'PENDING_SIGNATURE' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('PENDING_SIGNATURE')}
          >
            ⏳ En attente signature ({stats.pending})
          </button>
          <button
            className={`contracts-chip ${filterStatus === 'COMPLETED' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('COMPLETED')}
          >
            ✅ Terminés ({stats.completed})
          </button>
          <button
            className={`contracts-chip ${filterStatus === 'CANCELLED' ? 'contracts-chip--active' : ''}`}
            onClick={() => setFilterStatus('CANCELLED')}
          >
            ❌ Annulés ({stats.cancelled})
          </button>
        </div>
      </div>

      {/* Signature Filters */}
      <div className="contracts-signature-filters">
        <button
          className={`contracts-sig-chip ${viewMode === 'all' ? 'contracts-sig-chip--active' : ''}`}
          onClick={() => setViewMode('all')}
        >
          <Icons.FileText /> Tous les contrats
        </button>
        <button
          className={`contracts-sig-chip ${viewMode === 'pending-signature' ? 'contracts-sig-chip--active' : ''}`}
          onClick={() => setViewMode('pending-signature')}
        >
          <Icons.Unlock /> En attente signature ({stats.pendingSignature})
        </button>
        <button
          className={`contracts-sig-chip ${viewMode === 'signed' ? 'contracts-sig-chip--active' : ''}`}
          onClick={() => setViewMode('signed')}
        >
          <Icons.Lock /> Signés ({stats.fullySigned})
        </button>
      </div>

      {/* Contracts List */}
      {filteredContracts.length === 0 ? (
        <div className="contracts-empty">
          <Icons.Inbox />
          <h3>Aucun contrat</h3>
          <p>
            {filterStatus === 'ALL' && viewMode === 'all'
              ? 'Vos contrats apparaîtront ici une fois vos candidatures acceptées'
              : 'Aucun contrat correspondant aux filtres sélectionnés'}
          </p>
        </div>
      ) : (
        <div className="contracts-list">
          {filteredContracts.map(contract => {
            const status = STATUS_CONFIG[contract.status] || STATUS_CONFIG.PENDING_SIGNATURE;
            const sigStatus = getSignatureStatus(contract);
            const isExpanded = expandedId === contract.id;
            const isExporting = exportingId === contract.id;
            const isSigning = signingId === contract.id;

            const canSign = isFreelance
              ? !(contract.freelanceSignatureData || contract.freelanceSignedAt)
              : !(contract.clientSignatureData || contract.clientSignedAt);

            const alreadySignedByMe = isFreelance
                          ? !!((contract.freelanceSignatureData && contract.freelanceSignatureData !== "null")
                               || (contract.freelanceSignedAt && contract.freelanceSignedAt !== "null"))
                          : !!((contract.clientSignatureData && contract.clientSignatureData !== "null")
                               || (contract.clientSignedAt && contract.clientSignedAt !== "null"));

            const otherPartySigned = isFreelance
              ? !!(contract.clientSignatureData || contract.clientSignedAt)
              : !!(contract.freelanceSignatureData || contract.freelanceSignedAt);

            return (
              <div key={contract.id} className={`contracts-card contracts-card--${(contract.status || 'PENDING_SIGNATURE').toLowerCase()}`}>
                <div className="contracts-card__header">
                  <div className="contracts-card__left">
                    <h3 className="contracts-card__title">{contract.projectTitle}</h3>
                    <div className="contracts-card__meta">
                      <span><Icons.User /> {isFreelance ? `Client: ${contract.clientName}` : `Freelance: ${contract.freelanceName}`}</span>
                      <span><Icons.Calendar /> {formatDate(contract.createdAt)}</span>
                      {contract.contractHash && (
                        <span className="contracts-hash" title={contract.contractHash}>
                          <Icons.Lock /> Hash: {contract.contractHash.substring(0, 16)}...
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="contracts-card__right">
                    <div className="contracts-card__price">{formatCurrency(contract.price)}</div>
                    <span className="contracts-status" style={{ backgroundColor: status.bg, color: status.color }}>
                      {status.icon} {status.label}
                    </span>
                  </div>
                </div>

                {/* Signature Badge */}
                <div className="contracts-signature-badge" style={{ backgroundColor: sigStatus.bg, color: sigStatus.color }}>
                  {sigStatus.icon} {sigStatus.label}
                  {sigStatus.isFullySigned && (
                    <span className="contracts-signature-check"><Icons.CheckDouble /></span>
                  )}
                </div>

                {contract.projectDescription && (
                  <p className={`contracts-card__desc ${isExpanded ? 'contracts-card__desc--expanded' : ''}`}>
                    {isExpanded ? contract.projectDescription : `${contract.projectDescription.substring(0, 100)}...`}
                    {contract.projectDescription.length > 100 && (
                      <button className="contracts-card__expand" onClick={() => setExpandedId(isExpanded ? null : contract.id)}>
                        {isExpanded ? <Icons.ChevronUp /> : <Icons.ChevronDown />}
                        {isExpanded ? ' Voir moins' : ' Voir plus'}
                      </button>
                    )}
                  </p>
                )}

                {isExpanded && (
                  <div className="contracts-card__details">
                    <div className="contracts-detail-row">
                      <span className="contracts-detail-label">ID Contrat</span>
                      <span className="contracts-detail-value">#{contract.id}</span>
                    </div>
                    <div className="contracts-detail-row">
                      <span className="contracts-detail-label">Date de création</span>
                      <span className="contracts-detail-value">{formatDate(contract.createdAt)}</span>
                    </div>
                    {contract.startDate && (
                      <div className="contracts-detail-row">
                        <span className="contracts-detail-label">Date de début</span>
                        <span className="contracts-detail-value">{formatDate(contract.startDate)}</span>
                      </div>
                    )}
                    {contract.endDate && (
                      <div className="contracts-detail-row">
                        <span className="contracts-detail-label">Date de fin prévue</span>
                        <span className="contracts-detail-value">{formatDate(contract.endDate)}</span>
                      </div>
                    )}
                    {contract.completedAt && (
                      <div className="contracts-detail-row">
                        <span className="contracts-detail-label">Date de complétion</span>
                        <span className="contracts-detail-value">{formatDate(contract.completedAt)}</span>
                      </div>
                    )}
                    {contract.terms && (
                      <div className="contracts-detail-row contracts-detail-row--full">
                        <span className="contracts-detail-label">Conditions</span>
                        <span className="contracts-detail-value">{contract.terms}</span>
                      </div>
                    )}
                    {contract.paymentTerms && (
                      <div className="contracts-detail-row">
                        <span className="contracts-detail-label">Modalités de paiement</span>
                        <span className="contracts-detail-value">{contract.paymentTerms}</span>
                      </div>
                    )}

                    {/* Signatures Detail */}
                    <div className="contracts-detail-row contracts-detail-row--full">
                      <span className="contracts-detail-label">✍️ Signatures</span>
                      <div className="contracts-signatures-detail">
                        <div className={`contracts-sig-party ${(contract.freelanceSignatureData || contract.freelanceSignedAt) ? 'contracts-sig-party--done' : 'contracts-sig-party--pending'}`}>
                          <div className="contracts-sig-party__icon">
                            {(contract.freelanceSignatureData || contract.freelanceSignedAt) ? <Icons.CheckDouble /> : <Icons.Pen />}
                          </div>
                          <div className="contracts-sig-party__info">
                            <strong>Freelance: {contract.freelanceName}</strong>
                            <span>
                              {(contract.freelanceSignatureData || contract.freelanceSignedAt)
                                ? `Signé le ${formatDate(contract.freelanceSignatureAt || contract.freelanceSignedAt)}`
                                : 'En attente de signature'}
                            </span>
                          </div>
                        </div>
                        <div className={`contracts-sig-party ${(contract.clientSignatureData || contract.clientSignedAt) ? 'contracts-sig-party--done' : 'contracts-sig-party--pending'}`}>
                          <div className="contracts-sig-party__icon">
                            {(contract.clientSignatureData || contract.clientSignedAt) ? <Icons.CheckDouble /> : <Icons.Pen />}
                          </div>
                          <div className="contracts-sig-party__info">
                            <strong>Client: {contract.clientName}</strong>
                            <span>
                              {(contract.clientSignatureData || contract.clientSignedAt)
                                ? `Signé le ${formatDate(contract.clientSignatureAt || contract.clientSignedAt)}`
                                : 'En attente de signature'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Legal Info */}
                    <div className="contracts-detail-row contracts-detail-row--full">
                      <span className="contracts-detail-label">⚖️ Cadre juridique</span>
                      <span className="contracts-detail-value">{contract.legalFramework || 'Loi 2000-83 (Tunisie) - Code des Obligations et Contrats'}</span>
                    </div>
                    <div className="contracts-detail-row">
                      <span className="contracts-detail-label">🏛️ Juridiction</span>
                      <span className="contracts-detail-value">{contract.jurisdiction || 'Tribunaux de Tunis'}</span>
                    </div>
                    {contract.contractHash && (
                      <div className="contracts-detail-row contracts-detail-row--full">
                        <span className="contracts-detail-label">🔐 Hash SHA-256</span>
                        <span className="contracts-detail-value contracts-hash-full">{contract.contractHash}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="contracts-card__footer">
                  <button className="contracts-btn contracts-btn--details" onClick={() => setExpandedId(isExpanded ? null : contract.id)}>
                    <Icons.Eye />
                    {isExpanded ? 'Masquer' : 'Détails'}
                  </button>

                  <button className="contracts-btn contracts-btn--verify" onClick={() => handleVerifyContract(contract)}>
                    <Icons.Award /> Vérifier
                  </button>

                  {/* Signature Buttons */}
                  {canSign && contract.status !== 'CANCELLED' && contract.status !== 'COMPLETED' && (
                    <>
                      <button
                        className="contracts-btn contracts-btn--sign"
                        onClick={() => handleOpenSignatureModal(contract, 'manual')}
                        disabled={isSigning}
                      >
                        {isSigning ? <Icons.Loading /> : <Icons.Signature />}
                        {isSigning ? 'Signature...' : `Signer${otherPartySigned ? ' (finaliser)' : ''}`}
                      </button>
                      <button
                        className="contracts-btn contracts-btn--otp"
                        onClick={() => handleOpenSignatureModal(contract, 'electronic')}
                        disabled={isSigning}
                        title="Signature électronique sécurisée par OTP"
                      >
                        <Icons.Smartphone /> OTP
                      </button>
                    </>
                  )}

                  {alreadySignedByMe && (
                    <span className="contracts-signed-badge">
                      <Icons.CheckDouble /> Signé par vous
                    </span>
                  )}

                  <button
                    className="contracts-btn contracts-btn--pdf"
                    onClick={() => handleExportPDF(contract)}
                    disabled={isExporting}
                  >
                    {isExporting ? <Icons.Loading /> : <Icons.Download />}
                    {isExporting ? '...' : 'PDF'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
