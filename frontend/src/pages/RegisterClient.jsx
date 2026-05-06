// RegisterClient.jsx - Version Ultra Développée
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Step1AccountClient from './Step1AccountClient';
import Step2ProfileClient from './Step2ProfileClient';
import StepSuccessClient from './StepSuccessClient';
import './RegisterClient.css';

// ==================== SVG ICONS ULTRA DÉVELOPPÉS ====================
const Icons = {
  Sparkles: ({ animate = true }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
      {animate && <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite"/>}
    </svg>
  ),
  ArrowLeft: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  ArrowRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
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
  Building: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      <line x1="9" y1="22" x2="9" y2="18" />
      <line x1="15" y1="22" x2="15" y2="18" />
      <rect x="8" y="6" width="8" height="4" rx="1" />
      <rect x="8" y="12" width="4" height="2" />
      <rect x="14" y="12" width="2" height="2" />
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
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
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

// Composant ParticleBackground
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
      content: "La plateforme nous a permis de trouver un développeur expert en moins de 48h",
      rating: 5,
      avatar: "👩‍💼"
    },
    {
      name: "Marc Dubois",
      role: "CEO, StartUpHub",
      content: "Une qualité de freelances exceptionnelle ! Notre meilleure décision de l'année.",
      rating: 5,
      avatar: "👨‍💼"
    },
    {
      name: "Julie Lambert",
      role: "Product Owner, InnovTech",
      content: "Le matching IA est impressionnant. Des candidats parfaitement adaptés à nos besoins.",
      rating: 5,
      avatar: "👩‍🎨"
    },
    {
      name: "David Chen",
      role: "Directeur Technique, WebSolutions",
      content: "Service client réactif et freelances de qualité. Je recommande vivement !",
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

export default function RegisterClient() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    companyType: '',
    teamSize: '',
    talentType: '',
    budget: '',
    urgency: '',
    description: '',
    userId: null,
    token: null,
  });
  const [isVisible, setIsVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [loading, setLoading] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);

    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const updateData = (newData) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  const handleComplete = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setShowSuccessToast(true);
      setTimeout(() => {
        setStep(3);
      }, 1500);
    }, 2000);
  };

  const steps = [Step1AccountClient, Step2ProfileClient, StepSuccessClient];
  const CurrentStep = steps[step - 1];

  const stepLabels = ['Compte', 'Entreprise', 'Confirmation'];
  const progressPct = ((step - 1) / (steps.length - 1)) * 100;

  return (
    <div className="rc-page">
      <ParticleBackground />

      {/* Cursor follower */}
      <div
        className="cursor-follower"
        style={{ transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)` }}
      />

      {/* Décorations background */}
      <div className="rc-bg-deco rc-bg-deco--1">
        <div className="glow glow--gold"></div>
      </div>
      <div className="rc-bg-deco rc-bg-deco--2">
        <div className="glow glow--blue"></div>
      </div>
      <div className="rc-bg-deco rc-bg-deco--3" />
      <div className="rc-bg-deco rc-bg-deco--4" />
      <div className="rc-bg-deco rc-bg-deco--5" />

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="success-toast">
          <Icons.CheckCircle />
          <span>Inscription réussie ! Création de votre compte...</span>
        </div>
      )}

      {/* Navigation */}
      <nav className={`rc-nav ${scrolled ? 'rc-nav--scrolled' : ''}`}>
        <div className="rc-nav__container">
          <a href="/" className="rc-logo">
            <div className="rc-logo__icon">
              <Icons.Sparkles animate={true} />
            </div>
            <span className="rc-logo__main">Freelance</span>
            <span className="rc-logo__accent">Hub</span>
          </a>
          <div className="rc-nav__buttons">
            <button className="rc-nav__btn help-btn">
              <Icons.Message />
              Aide
            </button>
            <button className="rc-nav__btn" onClick={() => {
              if (step === 1) navigate('/register');
              else setStep(step - 1);
            }}>
              <Icons.ArrowLeft />
              <span>Retour</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className="rc-main">
        <div className={`rc-container ${isVisible ? 'visible' : ''}`}>

          {/* Left Side - Hero Section */}
          <div className="rc-hero">
            <div className="rc-hero__badge">
              <div className="badge-shine"></div>
              <Icons.Sparkles animate={true} />
              <span>Plateforme Premium ⭐</span>
              <div className="badge-pulse"></div>
            </div>

            <h1 className="rc-hero__title">
              Trouvez le
              <span className="rc-hero__highlight"> talent parfait</span>
              <div className="title-underline"></div>
            </h1>

            <p className="rc-hero__desc">
              Connectez-vous avec les meilleurs freelances et développez votre entreprise
              grâce à notre technologie de matching alimentée par l'IA.
            </p>

            <div className="rc-stats">
              <div className="rc-stat">
                <div className="rc-stat__stars">
                  {[...Array(5)].map((_, i) => (
                    <Icons.Star key={i} />
                  ))}
                </div>
                <div className="rc-stat__value">
                  <span className="counter">4.98</span>
                </div>
                <div className="rc-stat__label">NOTE CLIENT</div>
              </div>

              <div className="rc-stat">
                <div className="rc-stat__icon">
                  <div className="stat-icon-bg">
                    <Icons.Briefcase />
                  </div>
                </div>
                <div className="rc-stat__value">
                  <span className="counter">5k+</span>
                </div>
                <div className="rc-stat__label">PROJETS</div>
              </div>

              <div className="rc-stat">
                <div className="rc-stat__icon">
                  <div className="stat-icon-bg">
                    <Icons.Globe />
                  </div>
                </div>
                <div className="rc-stat__value">
                  <span className="counter">50+</span>
                </div>
                <div className="rc-stat__label">PAYS</div>
              </div>
            </div>

            <div className="rc-trust">
              <div className="rc-trust__item">
                <Icons.Shield />
                <span>Freelances Vérifiés</span>
              </div>
              <div className="rc-trust__item">
                <Icons.CheckCircle />
                <span>Paiement Sécurisé</span>
              </div>
              <div className="rc-trust__item">
                <Icons.Award />
                <span>Support 24/7</span>
              </div>
              <div className="rc-trust__item">
                <Icons.Heart />
                <span>Satisfait ou remboursé</span>
              </div>
            </div>

            <div className="benefits-list">
              <div className="benefit-item">
                <Icons.CheckCircle />
                <span>Accès à plus de 10 000 freelances qualifiés</span>
              </div>
              <div className="benefit-item">
                <Icons.CheckCircle />
                <span>Matching IA ultra-précis</span>
              </div>
              <div className="benefit-item">
                <Icons.CheckCircle />
                <span>Paiement sécurisé séquentiel</span>
              </div>
              <div className="benefit-item">
                <Icons.CheckCircle />
                <span>Garantie de satisfaction</span>
              </div>
            </div>

            <TestimonialSlider />
          </div>

          {/* Right Side - Registration Card */}
          <div className="rc-card">
            <div className="rc-card__gradient-bg"></div>
            <div className="rc-card__header">
              <div className="card-header-icon">
                <Icons.Rocket />
              </div>
              <h2 className="rc-card__title">Inscription Client</h2>
              <p className="rc-card__sub">Créez votre compte en quelques étapes</p>
            </div>

            {step < 3 && (
              <div className="rc-progress">
                <div className="rc-progress__bar">
                  <div className="rc-progress__fill" style={{ width: `${progressPct}%` }} />
                </div>
                <div className="rc-progress__steps">
                  {stepLabels.map((label, i) => (
                    <div
                      key={i}
                      className={`rc-progress-step ${step > i + 1 ? 'done' : ''} ${step === i + 1 ? 'active' : ''}`}
                    >
                      <div className="rc-progress-step__dot">
                        {step > i + 1 ? <Icons.Check /> : i + 1}
                        <div className="dot-pulse"></div>
                      </div>
                      <span className="rc-progress-step__label">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rc-card__body">
              <CurrentStep
                data={formData}
                update={updateData}
                onNext={() => step < 3 ? setStep((s) => s + 1) : handleComplete()}
                onBack={() => setStep((s) => s - 1)}
                navigate={navigate}
                loading={loading}
              />
            </div>

            <div className="rc-card__footer">
              <p className="legal-text">
                En créant un compte, vous acceptez nos
                <a href="/terms"> Conditions d'utilisation</a> et notre
                <a href="/privacy"> Politique de confidentialité</a>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Floating elements */}
      <div className="floating-elements">
        <div className="floating-icon icon-1">
          <Icons.Building />
        </div>
        <div className="floating-icon icon-2">
          <Icons.Users />
        </div>
        <div className="floating-icon icon-3">
          <Icons.Award />
        </div>
        <div className="floating-icon icon-4">
          <Icons.Rocket />
        </div>
      </div>
    </div>
  );
}