// FreelanceProfile.jsx - Version avec SVG uniquement
import React, { useState, useEffect, useRef } from 'react';
import './FreelanceProfile.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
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
  Lock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Camera: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  ),
  Save: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Close: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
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
  ),
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  AlertCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
};

export default function FreelanceProfilePage({ onBack, onPhotoUpdate, onNameUpdate }) {
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(null);

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const fileInputRef = useRef();

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_URL}/api/profile/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setProfile(data);
        setForm(f => ({
          ...f,
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
        }));
      } catch {
        setError('Impossible de charger le profil.');
      } finally {
        setLoading(false);
      }
    })();
  }, [userId, token]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Veuillez sélectionner une image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image trop lourde (max 5 MB).');
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    onPhotoUpdate(localUrl);

    setPhotoUploading(true);
    setError('');
    const fd = new FormData();
    fd.append('file', file);

    try {
      const res = await fetch(`${API_URL}/api/profile/${userId}/photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      localStorage.setItem('photoUrl', data.photoUrl);
      setProfile(p => ({ ...p, photoUrl: data.photoUrl }));
      setSuccess('Photo mise à jour !');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Erreur upload photo.');
      setPreviewUrl(null);
      onPhotoUpdate('');
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');

    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    if (form.newPassword && form.newPassword.length < 6) {
      setError('Le nouveau mot de passe doit faire au moins 6 caractères.');
      return;
    }
    if (form.newPassword && !form.currentPassword) {
      setError('Entrez votre mot de passe actuel pour le modifier.');
      return;
    }

    setSaving(true);
    try {
      const body = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
      };
      if (form.newPassword) {
        body.currentPassword = form.currentPassword;
        body.newPassword = form.newPassword;
      }

      const res = await fetch(`${API_URL}/api/profile/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      localStorage.setItem('firstName', data.firstName);
      localStorage.setItem('lastName', data.lastName);
      localStorage.setItem('email', data.email);
      onNameUpdate(data.firstName);
      setProfile(p => ({ ...p, ...data }));
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }));
      setSuccess('Profil mis à jour avec succès !');

      setTimeout(() => {
        setSuccess('');
        onBack();
      }, 1500);
    } catch (e) {
      setError(e.message || 'Erreur lors de la sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="fp-loading">
      <Icons.Loading />
      <span>Chargement du profil...</span>
    </div>
  );

  const photoSrc = previewUrl || (profile?.photoUrl ? `${API_URL}${profile.photoUrl}` : null);
  const initials = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="fp-page">
      {/* Header */}
      <div className="fp-header">
        <div>
          <h1 className="fp-header__title">
            <Icons.User />
            Mon Profil
          </h1>
          <p className="fp-header__sub">Gérez vos informations personnelles</p>
        </div>
        <button className="fp-btn-outline" onClick={onBack}>
          <Icons.ArrowBack />
          Retour au Dashboard
        </button>
      </div>

      {/* Alerts */}
      {success && (
        <div className="fp-alert fp-alert--success">
          <Icons.CheckCircle />
          {success}
        </div>
      )}
      {error && (
        <div className="fp-alert fp-alert--error">
          <Icons.AlertCircle />
          {error}
        </div>
      )}

      <div className="fp-body">
        {/* Photo Card */}
        <div className="fp-card fp-card--photo">
          <div className="fp-photo-section">
            <div className="fp-avatar-wrap">
              {photoSrc ? (
                <img src={photoSrc} alt="Profil" className="fp-avatar-img" />
              ) : (
                <div className="fp-avatar-placeholder">{initials}</div>
              )}
              <button
                className="fp-avatar-edit"
                onClick={() => fileInputRef.current.click()}
                disabled={photoUploading}
                title="Changer la photo"
              >
                <Icons.Camera />
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
            <div className="fp-photo-info">
              <div className="fp-photo-name">{form.firstName} {form.lastName}</div>
              <div className="fp-photo-role">
                <Icons.Briefcase />
                Freelance
              </div>
              <div className="fp-photo-email">
                <Icons.Mail />
                {form.email}
              </div>
            </div>
          </div>
          <p className="fp-photo-hint">
            Formats acceptés : JPG, PNG, GIF — Max 5 MB
          </p>
        </div>

        {/* Form Card */}
        <div className="fp-card fp-card--form">
          {/* Personal Information */}
          <div className="fp-section">
            <h2 className="fp-section__title">
              <Icons.User />
              Informations personnelles
            </h2>
            <div className="fp-form-grid">
              <div className="fp-field">
                <label className="fp-label">Prénom</label>
                <input
                  className="fp-input"
                  value={form.firstName}
                  onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                  placeholder="Votre prénom"
                />
              </div>
              <div className="fp-field">
                <label className="fp-label">Nom</label>
                <input
                  className="fp-input"
                  value={form.lastName}
                  onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                  placeholder="Votre nom"
                />
              </div>
              <div className="fp-field fp-field--full">
                <label className="fp-label">
                  <Icons.Mail />
                  Adresse email
                </label>
                <input
                  className="fp-input"
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="exemple@email.com"
                />
              </div>
            </div>
          </div>

          <div className="fp-divider" />

          {/* Change Password */}
          <div className="fp-section">
            <h2 className="fp-section__title">
              <Icons.Lock />
              Changer le mot de passe
              <span className="fp-optional">(optionnel)</span>
            </h2>
            <div className="fp-form-grid">
              <div className="fp-field fp-field--full">
                <label className="fp-label">Mot de passe actuel</label>
                <input
                  className="fp-input"
                  type="password"
                  value={form.currentPassword}
                  onChange={e => setForm(f => ({ ...f, currentPassword: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
              <div className="fp-field">
                <label className="fp-label">Nouveau mot de passe</label>
                <input
                  className="fp-input"
                  type="password"
                  value={form.newPassword}
                  onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
              <div className="fp-field">
                <label className="fp-label">Confirmer le mot de passe</label>
                <input
                  className="fp-input"
                  type="password"
                  value={form.confirmPassword}
                  onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="fp-actions">
            <button className="fp-btn-outline" onClick={onBack}>
              Annuler
            </button>
            <button className="fp-btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Icons.Loading />
                  Sauvegarde...
                </>
              ) : (
                <>
                  <Icons.Save />
                  Sauvegarder les modifications
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}