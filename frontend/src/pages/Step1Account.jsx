import React, { useState } from 'react';
import axios from 'axios';

export default function Step1Account({ formData, updateData, onNext }) {
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!formData.firstName.trim()) e.firstName = 'Requis';
    if (!formData.lastName.trim())  e.lastName  = 'Requis';
    if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Email invalide';
    if (formData.password.length < 6) e.password = 'Min. 6 caractères';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/register', {
        firstName: formData.firstName,
        lastName:  formData.lastName,
        email:     formData.email,
        password:  formData.password,
        role:      'FREELANCE',
      });

      // ✅ FIX : res.data.userId (pas res.data.id)
      const userId = res.data.userId;
      const token  = res.data.token;

      // Sauvegarder dans localStorage ET dans formData
      localStorage.setItem('userId', userId);
      localStorage.setItem('token',  token);

      updateData({ userId, token });
      onNext();

    } catch (err) {
      setErrors({ email: err.response?.data?.message || 'Email déjà utilisé' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step-card">
      <h1>Créez votre compte 🔐</h1>
      <p className="subtitle">Ces informations vous serviront à vous connecter</p>

      <div className="field-group">
        <div className="field">
          <label>Prénom *</label>
          <input
            placeholder="Votre prénom"
            value={formData.firstName}
            onChange={(e) => updateData({ firstName: e.target.value })}
          />
          {errors.firstName && <span className="error-msg">{errors.firstName}</span>}
        </div>
        <div className="field">
          <label>Nom *</label>
          <input
            placeholder="Votre nom"
            value={formData.lastName}
            onChange={(e) => updateData({ lastName: e.target.value })}
          />
          {errors.lastName && <span className="error-msg">{errors.lastName}</span>}
        </div>
      </div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>Adresse email *</label>
        <input
          type="email"
          placeholder="vous@exemple.com"
          value={formData.email}
          onChange={(e) => updateData({ email: e.target.value })}
        />
        {errors.email && <span className="error-msg">{errors.email}</span>}
      </div>

      <div className="field">
        <label>Mot de passe * (min. 6 caractères)</label>
        <input
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(e) => updateData({ password: e.target.value })}
        />
        {errors.password && <span className="error-msg">{errors.password}</span>}
      </div>

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? 'Création...' : 'Continuer →'}
      </button>

      <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: '#6b7280' }}>
        Déjà un compte ?{' '}
        <a href="/login" style={{ color: '#6366f1', fontWeight: 600 }}>Se connecter</a>
      </p>
    </div>
  );
}