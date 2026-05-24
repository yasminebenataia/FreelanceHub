import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginAdmin.css';

// ── Icons ─────────────────────────────────────────────────────────────────────
const Icons = {
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
      <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite"/>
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
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  Eye: ({ open }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      {open ? (
        <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>
      ) : (
        <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="3" y1="3" x2="21" y2="21" /></>
      )}
    </svg>
  ),
  ArrowRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Alert: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
};

// ── Particles ─────────────────────────────────────────────────────────────────
const ParticleBackground = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 1,
    left: Math.random() * 100,
    duration: Math.random() * 25 + 10,
    delay: Math.random() * 15,
    opacity: Math.random() * 0.5 + 0.2,
  }));
  return (
    <div className="particles">
      {particles.map(p => (
        <div key={p.id} className="particle" style={{
          width: p.size, height: p.size, left: `${p.left}%`,
          animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`, opacity: p.opacity,
        }} />
      ))}
    </div>
  );
};

// ── Component ─────────────────────────────────────────────────────────────────
export default function LoginAdmin() {
  const navigate = useNavigate();

  const [formData, setFormData]     = useState({ email: '', password: '' });
  const [showPassword, setShowPass] = useState(false);
  const [focused, setFocused]       = useState('');
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [scrolled, setScrolled]     = useState(false);
  const [isVisible, setIsVisible]   = useState(false);
  const [mousePos, setMousePos]     = useState({ x: 0, y: 0 });

  useEffect(() => {
    setIsVisible(true);
    const onScroll = () => setScrolled(window.scrollY > 50);
    const onMove   = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('scroll', onScroll);
    window.addEventListener('mousemove', onMove);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('mousemove', onMove); };
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res  = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok) { setError(data.message || 'Email ou mot de passe incorrect'); return; }
      if (data.role !== 'ADMIN') { setError('Accès réservé aux administrateurs.'); return; }

      localStorage.setItem('token',     data.token);
      localStorage.setItem('userId',    data.userId);
      localStorage.setItem('role',      data.role);
      localStorage.setItem('firstName', data.firstName);
      localStorage.setItem('lastName',  data.lastName);
      localStorage.setItem('email',     data.email);

      navigate('/admin');
    } catch {
      setError('Impossible de contacter le serveur.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <ParticleBackground />

      {/* Cursor follower */}
      <div className="cursor-follower" style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }} />

      {/* Background décos */}
      <div className="login-bg-deco login-bg-deco--1"><div className="glow glow--gold" /></div>
      <div className="login-bg-deco login-bg-deco--2"><div className="glow glow--blue" /></div>
      <div className="login-bg-deco login-bg-deco--3" />
      <div className="login-bg-deco login-bg-deco--4" />
      <div className="login-bg-deco login-bg-deco--5" />

      {/* Navbar */}
      <nav className={`login-nav ${scrolled ? 'login-nav--scrolled' : ''}`}>
        <div className="login-nav__container">
          <a href="/" className="login-logo">
            <div className="login-logo__icon"><Icons.Sparkles /></div>
            <span className="login-logo__main">Freelance</span>
            <span className="login-logo__accent">Hub</span>
          </a>
          <div className="login-nav__buttons">
            <button className="login-nav__btn help-btn"><Icons.Message /> Aide</button>
            <button className="login-nav__btn" onClick={() => navigate('/')}>
              <Icons.ArrowLeft /><span>Accueil</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main */}
      <main className="login-main">
        <div className={`login-container ${isVisible ? 'visible' : ''}`}>

          {/* ── LEFT : Hero ── */}
          <div className="login-hero">
            <div className="login-hero__badge">
              <div className="badge-shine" />
              <Icons.Sparkles />
              <span>Espace Administrateur 🛡️</span>
              <div className="badge-pulse" />
            </div>

            <h1 className="login-hero__title">
              Panneau de
              <span className="login-hero__highlight"> contrôle admin</span>
              <div className="title-underline" />
            </h1>

            <p className="login-hero__desc">
              Gérez les utilisateurs, surveillez les activités suspectes et administrez
              la plateforme FreelanceHub depuis un espace centralisé et sécurisé.
            </p>

            {/* Fonctionnalités admin */}
            <div className="login-trust">
              {[
                { icon: Icons.Shield,      label: 'Accès sécurisé' },
                { icon: Icons.CheckCircle, label: 'Gestion utilisateurs' },
                { icon: Icons.Alert,       label: 'Détection fraude' },
                { icon: Icons.Lock,        label: 'Données chiffrées' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="login-trust__item">
                  <Icon /><span>{label}</span>
                </div>
              ))}
            </div>

            {/* Stats admin */}
            <div className="login-stats">
              <div className="login-stat">
                <div className="login-stat__value"><span className="counter">3</span></div>
                <div className="login-stat__label">RÔLES GÉRÉS</div>
              </div>
              <div className="login-stat">
                <div className="login-stat__value"><span className="counter">24/7</span></div>
                <div className="login-stat__label">SURVEILLANCE</div>
              </div>
              <div className="login-stat">
                <div className="login-stat__value"><span className="counter">100%</span></div>
                <div className="login-stat__label">SÉCURISÉ</div>
              </div>
            </div>

            {/* Avertissement sécurité */}
            <div className="admin-security-warning">
              <Icons.Shield />
              <div>
                <strong>Zone restreinte</strong>
                <p>Cet espace est réservé aux administrateurs autorisés. Toutes les connexions sont enregistrées et surveillées.</p>
              </div>
            </div>
          </div>

          {/* ── RIGHT : Login Card ── */}
          <div className="login-card">
            <div className="login-card__gradient-bg" />

            <div className="login-card__header">
              <div className="card-header-icon admin-icon">
                <Icons.Shield />
              </div>
              <h2 className="login-card__title">Connexion Admin</h2>
              <p className="login-card__sub">Accès réservé aux administrateurs FreelanceHub</p>
            </div>

            {/* Notice sécurité */}
            <div className="security-notice">
              <Icons.Shield />
              <span>Connexion sécurisée · Tentatives surveillées · Session chiffrée</span>
            </div>

            {/* Erreur */}
            {error && (
              <div className="login-alert">
                <Icons.Alert />
                <span>{error}</span>
                <button className="alert-close" onClick={() => setError('')}>×</button>
              </div>
            )}

            {/* Formulaire */}
            <form className="login-form" onSubmit={handleSubmit}>

              {/* Email */}
              <div className="login-field">
                <label className="login-label">
                  <Icons.Mail /> Adresse email admin
                </label>
                <div className={`login-input-group ${focused === 'email' ? 'focused' : ''}`}>
                  <input
                    className="login-input"
                    type="email"
                    name="email"
                    placeholder="admin@freelancehub.tn"
                    value={formData.email}
                    onChange={handleChange}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused('')}
                    required
                    autoComplete="username"
                  />
                  {formData.email.includes('@') && (
                    <span className="input-check"><Icons.CheckCircle /></span>
                  )}
                  <div className="input-glow" />
                </div>
              </div>

              {/* Mot de passe */}
              <div className="login-field">
                <label className="login-label">
                  <Icons.Lock /> Mot de passe
                </label>
                <div className={`login-input-group ${focused === 'password' ? 'focused' : ''}`}>
                  <input
                    className="login-input"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="••••••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused('')}
                    required
                    autoComplete="current-password"
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowPass(p => !p)}>
                    <Icons.Eye open={showPassword} />
                  </button>
                  <div className="input-glow" />
                </div>
              </div>

              {/* Bouton */}
              <button type="submit" className="login-btn-primary" disabled={loading}>
                {loading ? (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width:18, height:18, animation:'spin 0.8s linear infinite' }}>
                      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20" />
                    </svg>
                    Vérification en cours…
                  </>
                ) : (
                  <>
                    <Icons.Shield />
                    Accéder au panneau admin
                    <Icons.ArrowRight />
                  </>
                )}
              </button>
            </form>

            {/* Footer card */}
            <div className="login-footer" style={{ marginTop: '1.5rem' }}>
              <p>Pas administrateur ?{' '}
                <button onClick={() => navigate('/login')}>
                  Se connecter <Icons.ArrowRight />
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}