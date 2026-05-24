import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';
import './RegisterAdmin.css';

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
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  Key: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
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
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Alert: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  ArrowRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
};

// ── Particles ─────────────────────────────────────────────────────────────────
const ParticleBackground = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i, size: Math.random() * 4 + 1, left: Math.random() * 100,
    duration: Math.random() * 25 + 10, delay: Math.random() * 15, opacity: Math.random() * 0.5 + 0.2,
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

// ── Password strength ─────────────────────────────────────────────────────────
const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8)          score++;
  if (/[A-Z]/.test(pwd))        score++;
  if (/[0-9]/.test(pwd))        score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score;
};
const strengthConfig = [
  { label: 'Très faible', color: '#ef4444' },
  { label: 'Faible',      color: '#f97316' },
  { label: 'Moyen',       color: '#eab308' },
  { label: 'Fort',        color: '#22c55e' },
  { label: 'Très fort',   color: '#16a34a' },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function RegisterAdmin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '', secretKey: '',
  });
  const [showPassword, setShowPass]   = useState(false);
  const [showConfirm,  setShowConf]   = useState(false);
  const [showSecret,   setShowSecret] = useState(false);
  const [focused,      setFocused]    = useState('');
  const [error,        setError]      = useState('');
  const [success,      setSuccess]    = useState(false);
  const [loading,      setLoading]    = useState(false);
  const [scrolled,     setScrolled]   = useState(false);
  const [isVisible,    setIsVisible]  = useState(false);
  const [mousePos,     setMousePos]   = useState({ x: 0, y: 0 });

  // Étapes du formulaire
  const [step, setStep] = useState(1); // 1 = identité, 2 = sécurité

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

  const handleStep1 = (e) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Prénom et nom sont obligatoires.'); return;
    }
    if (!formData.email.includes('@')) {
      setError('Email invalide.'); return;
    }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.'); return;
    }
    if (getStrength(formData.password) < 2) {
      setError('Mot de passe trop faible. Minimum 8 caractères avec majuscule et chiffre.'); return;
    }
    if (!formData.secretKey.trim()) {
      setError('La clé secrète d\'administration est obligatoire.'); return;
    }

    setLoading(true);
    try {
      const res  = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName:  formData.lastName,
          email:     formData.email,
          password:  formData.password,
          role:      'ADMIN',
          secretKey: formData.secretKey,
        }),
      });
      const data = await res.json();

      if (!res.ok) { setError(data.message || 'Erreur lors de l\'inscription.'); return; }

      setSuccess(true);
      setTimeout(() => navigate('/admin/login'), 2500);
    } catch {
      setError('Impossible de contacter le serveur.');
    } finally {
      setLoading(false);
    }
  };

  const pwdStrength = getStrength(formData.password);
  const sc = strengthConfig[pwdStrength] || strengthConfig[0];

  const stepLabels = ['Identité', 'Sécurité'];
  const progressPct = ((step - 1) / (stepLabels.length - 1)) * 100;

  return (
    <div className="admin-register-page">
      <ParticleBackground />
      <div className="cursor-follower" style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }} />

      <div className="login-bg-deco login-bg-deco--1"><div className="glow glow--gold" /></div>
      <div className="login-bg-deco login-bg-deco--2"><div className="glow glow--blue" /></div>
      <div className="login-bg-deco login-bg-deco--3" />
      <div className="login-bg-deco login-bg-deco--4" />
      <div className="login-bg-deco login-bg-deco--5" />

      {/* Toast succès */}
      {success && (
        <div className="success-toast">
          <Icons.CheckCircle />
          <span>Compte administrateur créé ! Redirection vers la connexion…</span>
        </div>
      )}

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
            <button className="login-nav__btn" onClick={() => step === 2 ? setStep(1) : navigate('/admin/login')}>
              <Icons.ArrowLeft /><span>{step === 2 ? 'Étape précédente' : 'Déjà admin ?'}</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="login-main">
        <div className={`login-container ${isVisible ? 'visible' : ''}`}>

          {/* ── LEFT ── */}
          <div className="login-hero">
            <div className="login-hero__badge">
              <div className="badge-shine" />
              <Icons.Sparkles />
              <span>Création compte Admin 🛡️</span>
              <div className="badge-pulse" />
            </div>

            <h1 className="login-hero__title">
              Devenez
              <span className="login-hero__highlight"> administrateur</span>
              <div className="title-underline" />
            </h1>

            <p className="login-hero__desc">
              Créez votre compte administrateur FreelanceHub pour accéder au panneau de contrôle,
              gérer les utilisateurs et surveiller les activités de la plateforme.
            </p>

            <div className="login-trust">
              {[
                { icon: Icons.Shield,      label: 'Accès sécurisé' },
                { icon: Icons.CheckCircle, label: 'Gestion totale' },
                { icon: Icons.Alert,       label: 'Détection fraude' },
                { icon: Icons.Key,         label: 'Clé secrète requise' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="login-trust__item">
                  <Icon /><span>{label}</span>
                </div>
              ))}
            </div>

            <div className="login-stats">
              <div className="login-stat">
                <div className="login-stat__value"><span className="counter">2</span></div>
                <div className="login-stat__label">ÉTAPES</div>
              </div>
              <div className="login-stat">
                <div className="login-stat__value"><span className="counter">100%</span></div>
                <div className="login-stat__label">SÉCURISÉ</div>
              </div>
              <div className="login-stat">
                <div className="login-stat__value"><span className="counter">24/7</span></div>
                <div className="login-stat__label">ACCÈS</div>
              </div>
            </div>

            {/* Checklist des privilèges admin */}
            <div className="admin-privileges">
              <div className="admin-privileges__title">Privilèges administrateur</div>
              {[
                'Gérer tous les utilisateurs (freelances, clients)',
                'Bannir et réactiver des comptes',
                'Consulter les alertes de fraude',
                'Accéder aux statistiques globales',
                'Supprimer des comptes suspects',
              ].map((item) => (
                <div key={item} className="admin-privilege-item">
                  <Icons.Check /><span>{item}</span>
                </div>
              ))}
            </div>

            {/* Warning */}
            <div className="admin-security-warning">
              <Icons.Shield />
              <div>
                <strong>Accès restreint</strong>
                <p>La création d'un compte admin nécessite une clé secrète. Contactez le super-administrateur pour l'obtenir.</p>
              </div>
            </div>
          </div>

          {/* ── RIGHT : Card ── */}
          <div className="login-card">
            <div className="login-card__gradient-bg" />

            <div className="login-card__header">
              <div className="card-header-icon admin-icon">
                <Icons.Shield />
              </div>
              <h2 className="login-card__title">Inscription Admin</h2>
              <p className="login-card__sub">Créez votre compte en 2 étapes sécurisées</p>
            </div>

            {/* Progress bar */}
            <div className="ar-progress">
              <div className="ar-progress__bar">
                <div className="ar-progress__fill" style={{ width: `${progressPct}%` }} />
              </div>
              <div className="ar-progress__steps">
                {stepLabels.map((label, i) => (
                  <div key={i} className={`ar-step ${step > i + 1 ? 'done' : ''} ${step === i + 1 ? 'active' : ''}`}>
                    <div className="ar-step__dot">
                      {step > i + 1 ? <Icons.Check /> : i + 1}
                    </div>
                    <span className="ar-step__label">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notice */}
            <div className="security-notice">
              <Icons.Shield />
              <span>Inscription sécurisée · Clé secrète obligatoire · Session chiffrée</span>
            </div>

            {/* Erreur */}
            {error && (
              <div className="login-alert">
                <Icons.Alert /><span>{error}</span>
                <button className="alert-close" onClick={() => setError('')}>×</button>
              </div>
            )}

            {/* ── ÉTAPE 1 : Identité ── */}
            {step === 1 && (
              <form className="login-form" onSubmit={handleStep1}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
                  {/* Prénom */}
                  <div className="login-field">
                    <label className="login-label"><Icons.User /> Prénom</label>
                    <div className={`login-input-group ${focused === 'firstName' ? 'focused' : ''}`}>
                      <input className="login-input" type="text" name="firstName"
                        placeholder="Ahmed" value={formData.firstName} onChange={handleChange}
                        onFocus={() => setFocused('firstName')} onBlur={() => setFocused('')} required />
                      {formData.firstName.length > 1 && <span className="input-check"><Icons.CheckCircle /></span>}
                      <div className="input-glow" />
                    </div>
                  </div>
                  {/* Nom */}
                  <div className="login-field">
                    <label className="login-label"><Icons.User /> Nom</label>
                    <div className={`login-input-group ${focused === 'lastName' ? 'focused' : ''}`}>
                      <input className="login-input" type="text" name="lastName"
                        placeholder="Ben Ali" value={formData.lastName} onChange={handleChange}
                        onFocus={() => setFocused('lastName')} onBlur={() => setFocused('')} required />
                      {formData.lastName.length > 1 && <span className="input-check"><Icons.CheckCircle /></span>}
                      <div className="input-glow" />
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="login-field">
                  <label className="login-label"><Icons.Mail /> Email administrateur</label>
                  <div className={`login-input-group ${focused === 'email' ? 'focused' : ''}`}>
                    <input className="login-input" type="email" name="email"
                      placeholder="admin@freelancehub.tn" value={formData.email} onChange={handleChange}
                      onFocus={() => setFocused('email')} onBlur={() => setFocused('')} required />
                    {formData.email.includes('@') && <span className="input-check"><Icons.CheckCircle /></span>}
                    <div className="input-glow" />
                  </div>
                </div>

                <button type="submit" className="login-btn-primary">
                  Étape suivante <Icons.ArrowRight />
                </button>
              </form>
            )}

            {/* ── ÉTAPE 2 : Sécurité ── */}
            {step === 2 && (
              <form className="login-form" onSubmit={handleSubmit}>

                {/* Mot de passe */}
                <div className="login-field">
                  <label className="login-label"><Icons.Lock /> Mot de passe</label>
                  <div className={`login-input-group ${focused === 'password' ? 'focused' : ''}`}>
                    <input className="login-input" type={showPassword ? 'text' : 'password'} name="password"
                      placeholder="••••••••••••" value={formData.password} onChange={handleChange}
                      onFocus={() => setFocused('password')} onBlur={() => setFocused('')} required />
                    <button type="button" className="password-toggle" onClick={() => setShowPass(p => !p)}>
                      <Icons.Eye open={showPassword} />
                    </button>
                    <div className="input-glow" />
                  </div>
                  {formData.password && (
                    <div className="password-strength">
                      <div className="strength-bars">
                        {[0,1,2,3].map(i => (
                          <div key={i} className="strength-bar" style={{
                            background: i < pwdStrength ? sc.color : '#e2e8f0'
                          }} />
                        ))}
                      </div>
                      <span className="strength-label" style={{ color: sc.color }}>{sc.label}</span>
                    </div>
                  )}
                </div>

                {/* Confirmer mot de passe */}
                <div className="login-field">
                  <label className="login-label"><Icons.Lock /> Confirmer le mot de passe</label>
                  <div className={`login-input-group ${focused === 'confirm' ? 'focused' : ''} ${formData.confirmPassword && formData.confirmPassword !== formData.password ? 'error' : ''}`}>
                    <input className="login-input" type={showConfirm ? 'text' : 'password'} name="confirmPassword"
                      placeholder="••••••••••••" value={formData.confirmPassword} onChange={handleChange}
                      onFocus={() => setFocused('confirm')} onBlur={() => setFocused('')} required />
                    <button type="button" className="password-toggle" onClick={() => setShowConf(p => !p)}>
                      <Icons.Eye open={showConfirm} />
                    </button>
                    {formData.confirmPassword && formData.confirmPassword === formData.password && (
                      <span className="input-check"><Icons.CheckCircle /></span>
                    )}
                    <div className="input-glow" />
                  </div>
                  {formData.confirmPassword && formData.confirmPassword !== formData.password && (
                    <div className="login-error"><span className="error-dot">•</span> Les mots de passe ne correspondent pas</div>
                  )}
                </div>

                {/* Clé secrète */}
                <div className="login-field">
                  <label className="login-label"><Icons.Key /> Clé secrète d'administration</label>
                  <div className={`login-input-group ${focused === 'secret' ? 'focused' : ''}`}>
                    <input className="login-input" type={showSecret ? 'text' : 'password'} name="secretKey"
                      placeholder="Clé fournie par le super-admin" value={formData.secretKey} onChange={handleChange}
                      onFocus={() => setFocused('secret')} onBlur={() => setFocused('')} required />
                    <button type="button" className="password-toggle" onClick={() => setShowSecret(p => !p)}>
                      <Icons.Eye open={showSecret} />
                    </button>
                    <div className="input-glow" />
                  </div>
                  <div style={{ fontSize:'0.72rem', color:'#94a3b8', marginTop:4 }}>
                    🔑 Contactez le super-administrateur pour obtenir cette clé.
                  </div>
                </div>

                <button type="submit" className="login-btn-primary" disabled={loading}>
                  {loading ? (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                           style={{ width:18, height:18, animation:'spin 0.8s linear infinite' }}>
                        <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20" />
                      </svg>
                      Création en cours…
                    </>
                  ) : (
                    <><Icons.Shield /> Créer le compte admin <Icons.ArrowRight /></>
                  )}
                </button>
              </form>
            )}

            <div className="login-footer" style={{ marginTop:'1.5rem' }}>
              <p>Déjà administrateur ?{' '}
                <button onClick={() => navigate('/admin/login')}>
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