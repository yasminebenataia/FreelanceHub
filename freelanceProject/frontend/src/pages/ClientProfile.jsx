import React, { useState, useEffect, useRef } from 'react';
import './ClientProfile.css';

// ⭐ Ajout de onPhotoUpdate dans les props
export default function ClientProfilePage({ onBack, onPhotoUpdate, onNameUpdate }) {
  const userId = localStorage.getItem('userId');
  const token  = localStorage.getItem('token');

  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [success,  setSuccess]  = useState('');
  const [error,    setError]    = useState('');

  const [form, setForm] = useState({
    firstName:       '',
    lastName:        '',
    email:           '',
    currentPassword: '',
    newPassword:     '',
    confirmPassword: '',
  });

  const [previewUrl, setPreviewUrl] = useState(null);

  const fileInputRef = useRef();

  // ── Charger le profil ──
  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch(`/api/profile/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setProfile(data);
        setForm(f => ({
          ...f,
          firstName: data.firstName || '',
          lastName:  data.lastName  || '',
          email:     data.email     || '',
        }));
      } catch {
        setError('Impossible de charger le profil.');
      } finally {
        setLoading(false);
      }
    })();
  }, [userId, token]);

  // ── Upload photo ──
  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];

    console.log('1 - fichier sélectionné:', file); // ← vois-tu ça ?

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

    console.log('2 - preview créé:', localUrl); // ← vois-tu ça ?

    // ✅ Met à jour le header IMMÉDIATEMENT avec le blob local
    onPhotoUpdate(localUrl);

    setPhotoUploading(true);
    setError('');
    const fd = new FormData();
    fd.append('file', file);

    console.log('3 - avant fetch upload'); // ← vois-tu ça ?

    try {
      const res  = await fetch(`/api/profile/${userId}/photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      console.log('4 - réponse status:', res.status); // ← vois-tu ça ?

      const data = await res.json();

      console.log('5 - réponse data:', data); // ← vois-tu ça ?

      if (!res.ok) throw new Error(data.message);

      // Sauvegarder l'URL serveur dans localStorage pour après refresh
      setProfile(p => ({ ...p, photoUrl: data.photoUrl }));
      localStorage.setItem('photoUrl', data.photoUrl);
      // ✅ onPhotoUpdate déjà appelé avec le blob, pas besoin de rappeler

      setSuccess('Photo mise à jour !');
      setTimeout(() => setSuccess(''), 3000);

    } catch (err) {
      console.log('❌ ERREUR:', err); // ← vois-tu ça ?
      setError(err.message || 'Erreur upload photo.');
      setPreviewUrl(null);
      onPhotoUpdate(''); // annule si erreur
    } finally {
      setPhotoUploading(false);
    }
  };

  // ── Sauvegarder le profil ──
  const handleSave = async () => {
    setError('');
    setSuccess('');

    // Validation mot de passe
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
        lastName:  form.lastName,
        email:     form.email,
      };
      if (form.newPassword) {
        body.currentPassword = form.currentPassword;
        body.newPassword     = form.newPassword;
      }

      const res  = await fetch(`/api/profile/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Mettre à jour localStorage
      localStorage.setItem('firstName', data.firstName);
      localStorage.setItem('lastName',  data.lastName);
      localStorage.setItem('email',     data.email);
      onNameUpdate(data.firstName);
      setProfile(p => ({ ...p, ...data }));
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }));
      setSuccess('Profil mis à jour avec succès !');

      // Retour au dashboard après 1.5s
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
    <div className="cp-loading">
      <div className="cp-spinner" />
      <span>Chargement du profil…</span>
    </div>
  );

  const photoSrc = profile?.photoUrl
    ? `http://localhost:8081${profile.photoUrl}`
    : null;

  const initials = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="cp-page">
      {/* ── Header ── */}
      <div className="cp-header">
        <div>
          <h1 className="cp-title">Mon Profil</h1>
          <p className="cp-sub">Gérez vos informations personnelles</p>
        </div>
        <button className="cp-btn-outline" onClick={onBack}>
          ← Retour au Dashboard
        </button>
      </div>

      {/* ── Alerts ── */}
      {success && <div className="cp-alert cp-alert--success">✅ {success}</div>}
      {error   && <div className="cp-alert cp-alert--error">⚠️ {error}</div>}

      <div className="cp-body">

        {/* ════ CARTE PHOTO ════ */}
        <div className="cp-card cp-card--photo">
          <div className="cp-photo-section">
            <div className="cp-avatar-wrap">
              {previewUrl || photoSrc ? (
                <img
                  src={previewUrl || photoSrc}
                  alt="Profil"
                  className="cp-avatar-img"
                />
              ) : (
                <div className="cp-avatar-placeholder">{initials}</div>
              )}
              <button
                className="cp-avatar-edit-btn"
                onClick={() => fileInputRef.current.click()}
                disabled={photoUploading}
                title="Changer la photo"
              >
                {photoUploading ? '⏳' : '📷'}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
            <div className="cp-photo-info">
              <div className="cp-photo-name">{form.firstName} {form.lastName}</div>
              <div className="cp-photo-role">{profile?.role || 'Client'}</div>
              <div className="cp-photo-email">{form.email}</div>
            </div>
          </div>
          <p className="cp-photo-hint">
            Formats acceptés : JPG, PNG, GIF — Max 5 MB
          </p>
        </div>

        {/* ════ FORMULAIRE ════ */}
        <div className="cp-card cp-card--form">

          {/* Informations personnelles */}
          <div className="cp-section">
            <h2 className="cp-section-title">
              <span className="cp-section-icon">👤</span>
              Informations personnelles
            </h2>
            <div className="cp-form-grid">
              <div className="cp-field">
                <label className="cp-label">Prénom</label>
                <input
                  className="cp-input"
                  value={form.firstName}
                  onChange={e => setForm(f => ({...f, firstName: e.target.value}))}
                  placeholder="Votre prénom"
                />
              </div>
              <div className="cp-field">
                <label className="cp-label">Nom</label>
                <input
                  className="cp-input"
                  value={form.lastName}
                  onChange={e => setForm(f => ({...f, lastName: e.target.value}))}
                  placeholder="Votre nom"
                />
              </div>
              <div className="cp-field cp-field--full">
                <label className="cp-label">Adresse email</label>
                <input
                  className="cp-input"
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({...f, email: e.target.value}))}
                  placeholder="exemple@email.com"
                />
              </div>
            </div>
          </div>

          <div className="cp-divider" />

          {/* Changer mot de passe */}
          <div className="cp-section">
            <h2 className="cp-section-title">
              <span className="cp-section-icon">🔒</span>
              Changer le mot de passe
              <span className="cp-optional">(optionnel)</span>
            </h2>
            <div className="cp-form-grid">
              <div className="cp-field cp-field--full">
                <label className="cp-label">Mot de passe actuel</label>
                <input
                  className="cp-input"
                  type="password"
                  value={form.currentPassword}
                  onChange={e => setForm(f => ({...f, currentPassword: e.target.value}))}
                  placeholder="••••••••"
                />
              </div>
              <div className="cp-field">
                <label className="cp-label">Nouveau mot de passe</label>
                <input
                  className="cp-input"
                  type="password"
                  value={form.newPassword}
                  onChange={e => setForm(f => ({...f, newPassword: e.target.value}))}
                  placeholder="••••••••"
                />
              </div>
              <div className="cp-field">
                <label className="cp-label">Confirmer le mot de passe</label>
                <input
                  className="cp-input"
                  type="password"
                  value={form.confirmPassword}
                  onChange={e => setForm(f => ({...f, confirmPassword: e.target.value}))}
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="cp-actions">
            <button className="cp-btn-outline" onClick={onBack}>Annuler</button>
            <button className="cp-btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <><span className="cp-spinner-sm" /> Sauvegarde…</> : '💾 Sauvegarder les modifications'}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}