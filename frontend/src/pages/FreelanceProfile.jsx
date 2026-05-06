import React, { useState, useEffect, useRef } from 'react';
import './ClientProfile.css'; // ✅ réutilise le même CSS

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export default function FreelanceProfilePage({ onBack, onPhotoUpdate, onNameUpdate }) {
  const userId = localStorage.getItem('userId');
  const token  = localStorage.getItem('token');

  const [profile,        setProfile]        = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [saving,         setSaving]         = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [success,        setSuccess]        = useState('');
  const [error,          setError]          = useState('');
  const [previewUrl,     setPreviewUrl]     = useState(null);

  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '',
    currentPassword: '', newPassword: '', confirmPassword: '',
  });

  const fileInputRef = useRef();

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

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Image invalide.'); return; }
    if (file.size > 5 * 1024 * 1024)    { setError('Max 5 MB.');        return; }

    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    onPhotoUpdate(localUrl); // ✅ met à jour header immédiatement

    setPhotoUploading(true);
    setError('');
    const fd = new FormData();
    fd.append('file', file);

    try {
      const res  = await fetch(`/api/profile/${userId}/photo`, {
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
      setError(err.message || 'Erreur upload.');
      setPreviewUrl(null);
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSave = async () => {
    setError(''); setSuccess('');
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.'); return;
    }
    if (form.newPassword && !form.currentPassword) {
      setError('Entrez votre mot de passe actuel.'); return;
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
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      localStorage.setItem('firstName', data.firstName);
      localStorage.setItem('lastName',  data.lastName);
      localStorage.setItem('email',     data.email);

      onNameUpdate(data.firstName);
      setProfile(p => ({ ...p, ...data }));
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }));
      setSuccess('Profil mis à jour !');

      setTimeout(() => { setSuccess(''); onBack(); }, 1500);
    } catch (err) {
      setError(err.message || 'Erreur sauvegarde.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="cp-loading">
      <div className="cp-spinner" /><span>Chargement…</span>
    </div>
  );

  const photoSrc  = previewUrl || (profile?.photoUrl ? `${API_URL}${profile.photoUrl}` : null);
  const initials  = `${form.firstName.charAt(0)}${form.lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="cp-page">
      <div className="cp-header">
        <div>
          <h1 className="cp-title">Mon Profil</h1>
          <p className="cp-sub">Gérez vos informations personnelles</p>
        </div>
        <button className="cp-btn-outline" onClick={onBack}>← Retour au Dashboard</button>
      </div>

      {success && <div className="cp-alert cp-alert--success">✅ {success}</div>}
      {error   && <div className="cp-alert cp-alert--error">⚠️ {error}</div>}

      <div className="cp-body">

        {/* Photo card */}
        <div className="cp-card cp-card--photo">
          <div className="cp-photo-section">
            <div className="cp-avatar-wrap">
              {photoSrc ? (
                <img src={photoSrc} alt="Profil" className="cp-avatar-img" />
              ) : (
                <div className="cp-avatar-placeholder">{initials}</div>
              )}
              <button
                className="cp-avatar-edit-btn"
                onClick={() => fileInputRef.current.click()}
                disabled={photoUploading}
              >
                {photoUploading ? '⏳' : '📷'}
              </button>
            </div>
            <input
              ref={fileInputRef} type="file" accept="image/*"
              style={{ display: 'none' }} onChange={handlePhotoChange}
            />
            <div className="cp-photo-info">
              <div className="cp-photo-name">{form.firstName} {form.lastName}</div>
              <div className="cp-photo-role">Freelance</div>
              <div className="cp-photo-email">{form.email}</div>
            </div>
          </div>
          <p className="cp-photo-hint">JPG, PNG, GIF — Max 5 MB</p>
        </div>

        {/* Formulaire */}
        <div className="cp-card cp-card--form">
          <div className="cp-section">
            <h2 className="cp-section-title">
              <span className="cp-section-icon">👤</span>
              Informations personnelles
            </h2>
            <div className="cp-form-grid">
              <div className="cp-field">
                <label className="cp-label">Prénom</label>
                <input className="cp-input" value={form.firstName}
                  onChange={e => setForm(f => ({...f, firstName: e.target.value}))} />
              </div>
              <div className="cp-field">
                <label className="cp-label">Nom</label>
                <input className="cp-input" value={form.lastName}
                  onChange={e => setForm(f => ({...f, lastName: e.target.value}))} />
              </div>
              <div className="cp-field cp-field--full">
                <label className="cp-label">Email</label>
                <input className="cp-input" type="email" value={form.email}
                  onChange={e => setForm(f => ({...f, email: e.target.value}))} />
              </div>
            </div>
          </div>

          <div className="cp-divider" />

          <div className="cp-section">
            <h2 className="cp-section-title">
              <span className="cp-section-icon">🔒</span>
              Changer le mot de passe
              <span className="cp-optional">(optionnel)</span>
            </h2>
            <div className="cp-form-grid">
              <div className="cp-field cp-field--full">
                <label className="cp-label">Mot de passe actuel</label>
                <input className="cp-input" type="password" value={form.currentPassword}
                  onChange={e => setForm(f => ({...f, currentPassword: e.target.value}))}
                  placeholder="••••••••" />
              </div>
              <div className="cp-field">
                <label className="cp-label">Nouveau mot de passe</label>
                <input className="cp-input" type="password" value={form.newPassword}
                  onChange={e => setForm(f => ({...f, newPassword: e.target.value}))}
                  placeholder="••••••••" />
              </div>
              <div className="cp-field">
                <label className="cp-label">Confirmer</label>
                <input className="cp-input" type="password" value={form.confirmPassword}
                  onChange={e => setForm(f => ({...f, confirmPassword: e.target.value}))}
                  placeholder="••••••••" />
              </div>
            </div>
          </div>

          <div className="cp-actions">
            <button className="cp-btn-outline" onClick={onBack}>Annuler</button>
            <button className="cp-btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <><span className="cp-spinner-sm" /> Sauvegarde…</> : '💾 Sauvegarder'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}