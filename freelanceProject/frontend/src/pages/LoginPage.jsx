import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const update = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    setErrors(e => ({ ...e, [field]: '' }));
    setApiError('');
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email))
      e.email = 'Email invalide';
    if (form.password.length < 6)
      e.password = 'Minimum 6 caractères';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      if (!res.ok) {
        const err = await res.json();
        setApiError(err.message || 'Email ou mot de passe incorrect');
        return;
      }
      const data = await res.json();
      localStorage.setItem('token',     data.token);
      localStorage.setItem('userId',    String(data.userId));
      localStorage.setItem('role',      data.role);
      localStorage.setItem('firstName', data.firstName);
      localStorage.setItem('lastName',  data.lastName);
      localStorage.setItem('email',     data.email);

     // ✅ Sauvegarde photoUrl directement depuis la réponse login
         if (data.photoUrl && data.photoUrl !== '') {
           localStorage.setItem('photoUrl', data.photoUrl);
         } else {
           localStorage.removeItem('photoUrl'); // nettoie si pas de photo
         }

         navigate('/login/success');
       } catch {
         setApiError('Connexion impossible. Vérifiez votre réseau.');
       } finally {
         setLoading(false);
       }
     };


  return (
    <div className="login-page">
      <div className="login-bg-deco login-bg-deco--1" />
      <div className="login-bg-deco login-bg-deco--2" />

      <nav className="login-nav">
        <a href="/" className="login-nav__logo">
          Freelance<span>Pro</span>
        </a>
        <a href="/" className="login-nav__back">← Retour à l'accueil</a>
      </nav>

      <main className="login-main">
        <div className="login-card">
          <div className="login-card__header">
            <span className="login-card__icon">🔐</span>
            <h1 className="login-card__title">Bon retour !</h1>
            <p className="login-card__sub">Connectez-vous à votre compte FreelancePro</p>
          </div>

          {apiError && <div className="login-alert">⚠️ {apiError}</div>}

          <div className="login-form">
            <div className="login-field">
              <label className="login-label">Adresse email</label>
              <input
                type="email"
                className={`login-input${errors.email ? ' login-input--error' : ''}`}
                placeholder="exemple@email.com"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
              {errors.email && <span className="login-error">{errors.email}</span>}
            </div>

            <div className="login-field">
              <div className="login-label-row">
                <label className="login-label">Mot de passe</label>
                <a href="/forgot-password" className="login-forgot">Mot de passe oublié ?</a>
              </div>
              <input
                type="password"
                className={`login-input${errors.password ? ' login-input--error' : ''}`}
                placeholder="••••••••"
                value={form.password}
                onChange={e => update('password', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
              {errors.password && <span className="login-error">{errors.password}</span>}
            </div>

            <button className="login-btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? <><span className="login-spinner" /> Connexion…</> : 'Se connecter →'}
            </button>
          </div>

          <div className="login-divider"><span />Pas encore de compte ?<span /></div>

          <button className="login-btn-secondary" onClick={() => navigate('/register')}>
            Créer un compte gratuitement
          </button>
        </div>
      </main>
    </div>
  );
}