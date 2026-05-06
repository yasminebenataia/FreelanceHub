// LoginPage.jsx - Version Ultra Développée
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

// ==================== SVG ICONS ULTRA DÉVELOPPÉS ====================
const Icons = {
  Sparkles: ({ animate = true }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
      {animate && <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite"/>}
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
  Mail: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 7L2 7" />
    </svg>
  ),
  Lock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Star: () => (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Quote: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 2 0 1 1 1 8zm14 0c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 2 0 1 1 1 8z" />
    </svg>
  ),
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2L3 7v6c0 5.55 9 9 9 9s9-3.45 9-9V7l-9-5z" />
      <path d="M12 8v4" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  Rocket: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 15v5m-5-5H5l3-3m10 3h2l-3-3" />
      <path d="M12 15a6 6 0 0 0 6-6c0-3-2-6-6-9-4 3-6 6-6 9a6 6 0 0 0 6 6z" />
    </svg>
  ),
  Eye: ({ open = true }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      {open ? (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <line x1="3" y1="3" x2="21" y2="21" />
        </>
      )}
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Users: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  ),
  Google: () => (
    <svg viewBox="0 0 24 24" width="20" height="20">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  ),
  Github: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.49.5.09.68-.21.68-.48 0-.24-.01-.88-.01-1.72-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02.8-.22 1.65-.33 2.5-.33.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .27.18.58.69.48C19.13 20.17 22 16.42 22 12c0-5.52-4.48-10-10-10z"/>
    </svg>
  ),
  LinkedIn: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C0.792 0 0 0.774 0 1.729v20.542C0 23.227 0.792 24 1.771 24h20.451c0.979 0 1.771-0.773 1.771-1.729V1.729C24 0.774 23.204 0 22.225 0z"/>
    </svg>
  ),
  Fingerprint: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
      <path d="M12 6v6l4 2" />
      <path d="M7 12c0 2.76 2.24 5 5 5s5-2.24 5-5" />
    </svg>
  ),
  Globe: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  Heart: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Alert: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  )
};

// Composant ParticleBackground amélioré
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
        <div
          key={p.id}
          className="particle"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
};

// Composant TestimonialSlider
const TestimonialSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const testimonials = [
    {
      name: "Sophie Martinez",
      role: "CTO, TechCorp",
      content: "La plateforme qui a transformé notre façon de collaborer avec les freelances",
      rating: 5,
      avatar: "👩‍💼"
    },
    {
      name: "Thomas Dubois",
      role: "Freelance Developer",
      content: "Une expérience exceptionnelle ! J'ai trouvé des missions passionnantes et des clients sérieux.",
      rating: 5,
      avatar: "👨‍💻"
    },
    {
      name: "Marie Lambert",
      role: "CEO, StartUp Innov",
      content: "Le meilleur hub pour freelances et entreprises. Support réactif et plateforme intuitive.",
      rating: 5,
      avatar: "👩‍🎨"
    },
    {
      name: "David Chen",
      role: "Product Manager",
      content: "Je recommande vivement ! La qualité des profils et la sécurité des paiements sont exemplaires.",
      rating: 5,
      avatar: "👨‍🚀"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const t = testimonials[currentIndex];

  return (
    <div className="testimonial-slider">
      <div className="testimonial-card">
        <div className="testimonial-avatar">{t.avatar}</div>
        <div className="testimonial-stars">
          {[...Array(t.rating)].map((_, i) => (
            <Icons.Star key={i} />
          ))}
        </div>
        <p className="testimonial-content">"{t.content}"</p>
        <div className="testimonial-author">
          <span className="testimonial-name">{t.name}</span>
          <span className="testimonial-role">{t.role}</span>
        </div>
      </div>
      <div className="testimonial-dots">
        {testimonials.map((_, idx) => (
          <button
            key={idx}
            className={`dot ${idx === currentIndex ? 'active' : ''}`}
            onClick={() => setCurrentIndex(idx)}
          />
        ))}
      </div>
    </div>
  );
};

// Composant PasswordStrength
const PasswordStrength = ({ password }) => {
  const getStrength = () => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return Math.min(score, 4);
  };

  const strength = getStrength();
  const labels = ['Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
  const colors = ['#ef4444', '#f59e0b', '#eab308', '#10b981', '#059669'];

  if (password.length === 0) return null;

  return (
    <div className="password-strength">
      <div className="strength-bars">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={`strength-bar ${i < strength ? 'active' : ''}`}
            style={{ backgroundColor: i < strength ? colors[strength - 1] : '#e2e8f0' }}
          />
        ))}
      </div>
      <span className="strength-label" style={{ color: colors[strength - 1] }}>
        {labels[strength]}
      </span>
    </div>
  );
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  const cardRef = useRef(null);

  useEffect(() => {
    setIsVisible(true);
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);

    // Load saved email
    const savedEmail = localStorage.getItem('savedEmail');
    if (savedEmail) {
      setForm(f => ({ ...f, email: savedEmail }));
      setRememberMe(true);
    }

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const update = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    setErrors(e => ({ ...e, [field]: '' }));
    setApiError('');

    if (field === 'email') {
      setIsTyping(true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 1000);
    }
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
    if (Object.keys(e).length) {
      setErrors(e);
      setLoginAttempts(prev => prev + 1);
      return;
    }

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
        setLoginAttempts(prev => prev + 1);
        return;
      }
      const data = await res.json();

      // Save auth data
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', String(data.userId));
      localStorage.setItem('role', data.role);
      localStorage.setItem('firstName', data.firstName);
      localStorage.setItem('lastName', data.lastName);
      localStorage.setItem('email', data.email);
      if (rememberMe) {
        localStorage.setItem('savedEmail', form.email);
      }
      if (data.photoUrl && data.photoUrl !== '') {
        localStorage.setItem('photoUrl', data.photoUrl);
      } else {
        localStorage.removeItem('photoUrl');
      }

      setShowSuccessToast(true);
      setTimeout(() => {
        navigate('/login/success');
      }, 1500);
    } catch {
      setApiError('Connexion impossible. Vérifiez votre réseau.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    setSocialLoading(provider);
    setTimeout(() => {
      setSocialLoading(null);
      setShowSuccessToast(true);
      setTimeout(() => navigate('/login/success'), 1500);
    }, 1500);
  };

  return (
    <div className="login-page">
      <ParticleBackground />

      {/* Cursor follower */}
      <div
        className="cursor-follower"
        style={{ transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)` }}
      />

      {/* Décorations background améliorées */}
      <div className="login-bg-deco login-bg-deco--1">
        <div className="glow glow--gold"></div>
      </div>
      <div className="login-bg-deco login-bg-deco--2">
        <div className="glow glow--blue"></div>
      </div>
      <div className="login-bg-deco login-bg-deco--3" />
      <div className="login-bg-deco login-bg-deco--4" />
      <div className="login-bg-deco login-bg-deco--5" />

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="success-toast">
          <Icons.CheckCircle />
          <span>Connexion réussie ! Redirection...</span>
        </div>
      )}

      {/* Navigation */}
      <nav className={`login-nav ${scrolled ? 'login-nav--scrolled' : ''}`}>
        <div className="login-nav__container">
          <a href="/" className="login-logo">
            <div className="login-logo__icon">
              <Icons.Sparkles animate={true} />
            </div>
            <span className="login-logo__main">Freelance</span>
            <span className="login-logo__accent">Hub</span>
          </a>
          <div className="login-nav__buttons">
            <button className="login-nav__btn help-btn">
              <Icons.Message />
              Aide
            </button>
            <button className="login-nav__btn" onClick={() => navigate('/register')}>
              <Icons.Rocket />
              Créer mon compte
              <Icons.ArrowRight />
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className="login-main">
        <div className={`login-container ${isVisible ? 'visible' : ''}`}>

          {/* Left Side */}
          <div className="login-hero">
            <div className="login-hero__badge">
              <div className="badge-shine"></div>
              <Icons.Sparkles animate={true} />
              <span>Plateforme Premium ⭐</span>
              <div className="badge-pulse"></div>
            </div>

            <h1 className="login-hero__title">
              Connectez-vous à
              <span className="login-hero__highlight"> FreelanceHub</span>
              <div className="title-underline"></div>
            </h1>

            <p className="login-hero__desc">
              Accédez à votre espace et gérez vos projets ou missions
              avec notre plateforme de mise en relation sécurisée.
            </p>

            <div className="login-stats">
              <div className="login-stat">
                <div className="login-stat__stars">
                  {[...Array(5)].map((_, i) => (
                    <Icons.Star key={i} />
                  ))}
                </div>
                <div className="login-stat__value">
                  <span className="counter">4.98</span>
                </div>
                <div className="login-stat__label">SATISFACTION</div>
              </div>

              <div className="login-stat">
                <div className="login-stat__icon">
                  <div className="stat-icon-bg">
                    <Icons.Briefcase />
                  </div>
                </div>
                <div className="login-stat__value">
                  <span className="counter">10k+</span>
                </div>
                <div className="login-stat__label">PROJETS</div>
              </div>

              <div className="login-stat">
                <div className="login-stat__icon">
                  <div className="stat-icon-bg">
                    <Icons.Globe />
                  </div>
                </div>
                <div className="login-stat__value">
                  <span className="counter">50+</span>
                </div>
                <div className="login-stat__label">PAYS</div>
              </div>
            </div>

            <div className="login-trust">
              <div className="login-trust__item">
                <Icons.Shield />
                <span>Sécurisé</span>
              </div>
              <div className="login-trust__item">
                <Icons.CheckCircle />
                <span>Certifié</span>
              </div>
              <div className="login-trust__item">
                <Icons.Award />
                <span>Support 24/7</span>
              </div>
              <div className="login-trust__item">
                <Icons.Heart />
                <span>100% Satisfait</span>
              </div>
            </div>

            <TestimonialSlider />
          </div>

          {/* Right Side - Login Card */}
          <div className="login-card" ref={cardRef}>
            <div className="login-card__gradient-bg"></div>
            <div className="login-card__header">
              <div className="card-header-icon">
                <Icons.Fingerprint />
              </div>
              <h2 className="login-card__title">Connexion sécurisée</h2>
              <p className="login-card__sub">Accédez à votre espace de travail</p>
            </div>

            {loginAttempts >= 3 && (
              <div className="security-notice">
                <Icons.Shield />
                <span>Plusieurs tentatives détectées. Vérifiez vos identifiants.</span>
              </div>
            )}

            {apiError && (
              <div className="login-alert">
                <Icons.Alert />
                <span>{apiError}</span>
                <button className="alert-close" onClick={() => setApiError('')}>×</button>
              </div>
            )}

            <div className="login-form">
              <div className="login-field">
                <label className="login-label">
                  <Icons.Mail />
                  Adresse email
                  {isTyping && <span className="typing-indicator">✍️</span>}
                </label>
                <div className={`login-input-group ${errors.email ? 'error' : ''} ${focusedField === 'email' ? 'focused' : ''}`}>
                  <input
                    type="email"
                    className="login-input"
                    placeholder="exemple@email.com"
                    value={form.email}
                    onChange={e => update('email', e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  />
                  <div className="input-glow"></div>
                  {form.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) && (
                    <div className="input-check">
                      <Icons.Check />
                    </div>
                  )}
                </div>
                {errors.email && (
                  <span className="login-error">
                    <span className="error-dot">•</span> {errors.email}
                  </span>
                )}
              </div>

              <div className="login-field">
                <label className="login-label">
                  <Icons.Lock />
                  Mot de passe
                </label>
                <div className={`login-input-group ${errors.password ? 'error' : ''} ${focusedField === 'password' ? 'focused' : ''}`}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="login-input"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => update('password', e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <Icons.Eye open={showPassword} />
                  </button>
                  <div className="input-glow"></div>
                </div>
                {errors.password && (
                  <span className="login-error">
                    <span className="error-dot">•</span> {errors.password}
                  </span>
                )}
                <PasswordStrength password={form.password} />
              </div>

              <div className="login-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="checkbox-custom"></span>
                  <span className="checkbox-text">Se souvenir de moi</span>
                </label>
                <a href="/forgot-password" className="forgot-link">
                  Mot de passe oublié ?
                  <Icons.ArrowRight />
                </a>
              </div>

              <button
                className="login-btn-primary"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Icons.Loading />
                    Connexion en cours...
                  </>
                ) : (
                  <>
                    <Icons.ArrowRight />
                    Se connecter
                  </>
                )}
              </button>
            </div>

            <div className="login-divider">
              <span></span>
              <span className="login-divider__text">
                <Icons.Users />
                Ou connectez-vous avec
              </span>
              <span></span>
            </div>

            <div className="social-login">
              <button
                className="social-btn google"
                onClick={() => handleSocialLogin('google')}
                disabled={socialLoading !== null}
              >
                {socialLoading === 'google' ? <Icons.Loading /> : <Icons.Google />}
                Google
              </button>
              <button
                className="social-btn github"
                onClick={() => handleSocialLogin('github')}
                disabled={socialLoading !== null}
              >
                {socialLoading === 'github' ? <Icons.Loading /> : <Icons.Github />}
                GitHub
              </button>
              <button
                className="social-btn linkedin"
                onClick={() => handleSocialLogin('linkedin')}
                disabled={socialLoading !== null}
              >
                {socialLoading === 'linkedin' ? <Icons.Loading /> : <Icons.LinkedIn />}
                LinkedIn
              </button>
            </div>

            <div className="login-footer">
              <p>
                Pas encore de compte ?
                <button onClick={() => navigate('/register')}>
                  Créer un compte
                  <Icons.ArrowRight />
                </button>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Floating elements */}
      <div className="floating-elements">
        <div className="floating-icon icon-1">
          <Icons.Briefcase />
        </div>
        <div className="floating-icon icon-2">
          <Icons.Users />
        </div>
        <div className="floating-icon icon-3">
          <Icons.Award />
        </div>
        <div className="floating-icon icon-4">
          <Icons.Shield />
        </div>
      </div>
    </div>
  );
}