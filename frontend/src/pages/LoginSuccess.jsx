// LoginSuccess.jsx - Version Ultra Développée
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginSuccess.css';

// ==================== SVG ICONS ====================
const Icons = {
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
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
  Logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Home: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2h-5v-7H9v7H5a2 2 0 0 1-2-2z" />
    </svg>
  ),
  Dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Users: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Star: () => (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Rocket: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2L15 5H9L12 2Z" />
      <path d="M12 8V2" />
      <path d="M4 22L8 18" />
      <path d="M20 22L16 18" />
      <path d="M12 22V16" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  ),
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Sparkles: ({ animate = true }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
      {animate && <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite"/>}
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
};

// Composant ParticleBackground
const ParticleBackground = () => {
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 1,
    left: Math.random() * 100,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 10,
    opacity: Math.random() * 0.4 + 0.1,
  }));

  return (
    <div className="ls-particles">
      {particles.map(p => (
        <div
          key={p.id}
          className="ls-particle"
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

// Composant InfoCard
const InfoCard = ({ icon: Icon, title, subtitle, delay }) => (
  <div className="ls-info-card" data-animate="slide-up" style={{ animationDelay: `${delay}s` }}>
    <div className="ls-info-card__icon">
      <Icon />
    </div>
    <div className="ls-info-card__content">
      <h3 className="ls-info-card__title">{title}</h3>
      <p className="ls-info-card__sub">{subtitle}</p>
    </div>
    <div className="ls-info-card__glow"></div>
  </div>
);

export default function LoginSuccess() {
  const navigate = useNavigate();
  const firstName = localStorage.getItem('firstName') || 'Utilisateur';
  const lastName = localStorage.getItem('lastName') || '';
  const role = localStorage.getItem('role') || 'FREELANCE';
  const email = localStorage.getItem('email') || '';
  const photoUrl = localStorage.getItem('photoUrl') || null;

  const [visible, setVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showConfetti, setShowConfetti] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Redirection si non connecté
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    setTimeout(() => setVisible(true), 100);

    // Masquer le confetti après 3 secondes
    setTimeout(() => setShowConfetti(false), 3000);

    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [navigate]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleDashboard = () => {
    setLoading(true);
    setTimeout(() => {
      if (role === 'CLIENT') {
        navigate('/dashboard/client');
      } else {
        navigate('/dashboard/freelance');
      }
    }, 500);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const isClient = role === 'CLIENT';
  const fullName = `${firstName} ${lastName}`.trim();

  // Info cards data
  const infoCards = isClient ? [
    { icon: Icons.Users, title: 'Accès aux talents', subtitle: 'Parcourez plus de 10 000 freelances qualifiés' },
    { icon: Icons.Briefcase, title: 'Gestion de projets', subtitle: 'Suivez vos projets en temps réel' },
    { icon: Icons.Shield, title: 'Paiement sécurisé', subtitle: 'Transactions protégées et garanties' },
  ] : [
    { icon: Icons.Briefcase, title: 'Missions disponibles', subtitle: 'Découvrez les projets qui vous correspondent' },
    { icon: Icons.Users, title: 'Réseau d\'experts', subtitle: 'Connectez-vous avec les meilleures entreprises' },
    { icon: Icons.Rocket, title: 'Croissance rapide', subtitle: 'Développez votre carrière et votre TJM' },
  ];

  return (
    <div className="ls-page">
      <ParticleBackground />

      {/* Cursor follower */}
      <div
        className="ls-cursor-follower"
        style={{ transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)` }}
      />

      {/* Confetti effect */}
      {showConfetti && (
        <div className="ls-confetti">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="confetti-piece"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
                width: `${Math.random() * 8 + 4}px`,
                height: `${Math.random() * 8 + 4}px`,
              }}
            />
          ))}
        </div>
      )}

      {/* Décorations bg */}
      <div className="ls-deco ls-deco--1">
        <div className="glow glow--blue"></div>
      </div>
      <div className="ls-deco ls-deco--2">
        <div className="glow glow--green"></div>
      </div>
      <div className="ls-deco ls-deco--3" />
      <div className="ls-deco ls-deco--4" />
      <div className="ls-deco ls-deco--5" />

      {/* Navbar */}
      <nav className={`ls-nav ${visible ? 'ls-nav--visible' : ''}`}>
        <div className="ls-nav__container">
          <a href="/" className="ls-logo">
            <div className="ls-logo__icon">
              <Icons.Sparkles animate={true} />
            </div>
            <span className="ls-logo__main">Freelance</span>
            <span className="ls-logo__accent">Hub</span>
          </a>
          <div className="ls-nav__right">
            {photoUrl ? (
              <img src={photoUrl} alt={firstName} className="ls-nav__avatar" />
            ) : (
              <div className="ls-nav__avatar-placeholder">
                <span>{firstName.charAt(0)}{lastName.charAt(0)}</span>
              </div>
            )}
            <div className="ls-nav__user-info">
              <span className="ls-nav__name">{fullName}</span>
              <span className="ls-nav__email">{email}</span>
            </div>
            <button className="ls-nav__logout" onClick={handleLogout}>
              <Icons.Logout />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className={`ls-main ${visible ? 'ls-main--visible' : ''}`}>

        {/* Card principale */}
        <div className="ls-card" data-animate="scale-in">
          <div className="ls-card__gradient-bg"></div>

          {/* Icône succès */}
          <div className={`ls-success-icon ${isClient ? 'ls-success-icon--green' : ''}`}>
            <div className="success-icon-inner">
              <Icons.CheckCircle />
            </div>
            <div className="success-icon-pulse"></div>
          </div>

          {/* Texte */}
          <h1 className="ls-title">
            Connexion réussie !
          </h1>
          <p className="ls-sub">
            Bonjour <strong>{firstName}</strong>, vous êtes connecté en tant que{' '}
            <span className={`ls-role-badge ${isClient ? 'ls-role-badge--green' : ''}`}>
              {isClient ? '🏢 Client' : '💼 Freelance'}
            </span>
          </p>

          {/* Stats personnelles */}
          <div className="ls-personal-stats">
            <div className="ls-personal-stat">
              <div className="ls-personal-stat__value">
                {isClient ? '48h' : '24h'}
              </div>
              <div className="ls-personal-stat__label">
                {isClient ? 'Délai de mise en relation' : 'Réponse moyenne'}
              </div>
            </div>
            <div className="ls-personal-stat">
              <div className="ls-personal-stat__value">
                {isClient ? '98%' : '4.98'}
              </div>
              <div className="ls-personal-stat__label">
                {isClient ? 'Taux de satisfaction' : 'Note moyenne'}
              </div>
            </div>
            <div className="ls-personal-stat">
              <div className="ls-personal-stat__value">
                {isClient ? '500+' : '150+'}
              </div>
              <div className="ls-personal-stat__label">
                {isClient ? 'Projets actifs' : 'Missions complétées'}
              </div>
            </div>
          </div>

          {/* Bouton Dashboard */}
          <button
            className={`ls-btn-dashboard ${isClient ? 'ls-btn-dashboard--green' : ''}`}
            onClick={handleDashboard}
            disabled={loading}
          >
            {loading ? (
              <>
                <Icons.Loading />
                Chargement...
              </>
            ) : (
              <>
                <Icons.Dashboard />
                Accéder à mon Dashboard
                <Icons.ArrowRight />
              </>
            )}
          </button>

          {/* Actions secondaires */}
          <div className="ls-actions">
            <button className="ls-btn-outline" onClick={() => navigate('/')}>
              <Icons.Home />
              Retour à l'accueil
            </button>
            <button className="ls-btn-outline ls-btn-outline--red" onClick={handleLogout}>
              <Icons.Logout />
              Déconnexion
            </button>
          </div>
        </div>

        {/* Info cards */}
        <div className="ls-info-grid">
          {infoCards.map((card, index) => (
            <InfoCard
              key={index}
              icon={card.icon}
              title={card.title}
              subtitle={card.subtitle}
              delay={0.2 + index * 0.1}
            />
          ))}
        </div>

        {/* Message de bienvenue */}
        <div className="ls-welcome-message" data-animate="fade-up">
          <Icons.Message />
          <p>
            {isClient
              ? "Publiez votre premier projet dès maintenant et recevez des candidatures sous 24h !"
              : "Complétez votre profil pour être mis en avant et recevoir plus de missions !"}
          </p>
        </div>

      </main>

      {/* Floating elements */}
      <div className="ls-floating-elements">
        <div className="ls-floating-icon icon-1">
          <Icons.Briefcase />
        </div>
        <div className="ls-floating-icon icon-2">
          <Icons.Users />
        </div>
        <div className="ls-floating-icon icon-3">
          <Icons.Rocket />
        </div>
        <div className="ls-floating-icon icon-4">
          <Icons.Shield />
        </div>
      </div>
    </div>
  );
}