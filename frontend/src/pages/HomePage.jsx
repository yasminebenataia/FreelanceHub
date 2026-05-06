// HomePage.jsx - Version Ultra Développée
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

// ==================== SVG ICONS ULTRA DÉVELOPPÉS ====================
const Icons = {
  Code: ({ animate = false }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
      {animate && <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite"/>}
    </svg>
  ),
  Design: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  Data: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c1.66 0 3-4 3-9s-1.34-9-3-9m0 18c-1.66 0-3-4-3-9s1.34-9 3-9" />
    </svg>
  ),
  Marketing: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9m9 9H3m9 9a9 9 0 0 1-9-9m9 9c1.66 0 3-4 3-9s-1.34-9-3-9m0 18c-1.66 0-3-4-3-9s1.34-9 3-9" />
    </svg>
  ),
  Rocket: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L15 5H9L12 2Z" />
      <path d="M12 8V2" />
      <path d="M4 22L8 18" />
      <path d="M20 22L16 18" />
      <path d="M12 22V16" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  ),
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  Chat: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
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
  Star: () => (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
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
  Target: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  Medal: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  ),
  Quote: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 11h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2z" />
      <path d="M20 11h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2z" />
    </svg>
  ),
  Sparkles: ({ animate = true }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
      {animate && <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite"/>}
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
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
  Play: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polygon points="10 8 16 12 10 16 10 8" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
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
  )
};

// Composant ParticleBackground
const ParticleBackground = () => {
  const particles = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 1,
    left: Math.random() * 100,
    duration: Math.random() * 25 + 10,
    delay: Math.random() * 15,
    opacity: Math.random() * 0.5 + 0.2,
  }));

  return (
    <div className="hp-particles">
      {particles.map(p => (
        <div
          key={p.id}
          className="hp-particle"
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

// Composant CounterAnimation
const CounterAnimation = ({ end, duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime;
    let animationFrame;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const currentCount = Math.floor(progress * end);
      setCount(currentCount);
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [isVisible, end, duration]);

  // Format numbers (1k, 10k, etc.)
  const formatNumber = (num) => {
    if (num >= 10000) return `${(num / 1000).toFixed(0)}k+`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  return <span ref={elementRef} className="counter-value">{formatNumber(count)}</span>;
};

// Données
const SLIDES = [
  {
    label: 'Artificial Intelligence',
    tagline: 'L\'intelligence artificielle au service de votre croissance',
    image: 'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  {
    label: 'Machine Learning',
    tagline: 'Des algorithmes intelligents qui s\'adaptent et évoluent',
    image: 'https://images.pexels.com/photos/3862634/pexels-photo-3862634.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  {
    label: 'Deep Learning',
    tagline: 'Plongez dans les profondeurs de l\'apprentissage profond',
    image: 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  {
    label: 'Neural Network',
    tagline: 'Des réseaux de neurones qui repoussent les limites',
    image: 'https://images.pexels.com/photos/8721342/pexels-photo-8721342.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
];

const CATEGORIES = [
  { icon: Icons.Code, name: 'Développement Web', count: '2 840 freelances', color: '#1a365d' },
  { icon: Icons.Design, name: 'Design UI/UX', count: '1 620 freelances', color: '#2b4c7c' },
  { icon: Icons.Data, name: 'Data & IA', count: '980 freelances', color: '#0a2540' },
  { icon: Icons.Marketing, name: 'Marketing Digital', count: '740 freelances', color: '#d4af37' },
];

const STEPS = [
  { number: '01', title: 'Publiez votre projet', description: 'Décrivez votre besoin en quelques minutes. Notre plateforme analyse et structure votre demande automatiquement.' },
  { number: '02', title: 'Recevez des candidatures', description: 'Les meilleurs freelances postulent à votre projet en moins de 24h. L\'IA vous propose les profils les plus pertinents.' },
  { number: '03', title: 'Collaborez en sécurité', description: 'Paiement sécurisé, suivi de projet intégré et support dédié tout au long de la mission.' },
];

const FEATURES = [
  { icon: Icons.Shield, title: 'Paiement sécurisé', desc: 'Transactions protégées et séquestre intégré pour 0 risque' },
  { icon: Icons.Chat, title: 'Support dédié', desc: 'Assistance 7j/7 par chat, email et téléphone' },
  { icon: Icons.Rocket, title: 'Mise en relation rapide', desc: 'Candidatures reçues en moyenne en moins de 24h' },
  { icon: Icons.Users, title: 'Communauté active', desc: 'Rejoignez 10 000+ freelances et 4 800+ entreprises' },
  { icon: Icons.Target, title: 'Matching IA', desc: 'Algorithme intelligent pour trouver les meilleurs profils' },
  { icon: Icons.Medal, title: 'Qualité premium', desc: 'Freelances vérifiés et notés par nos soins' },
];

const TIMELINE = [
  {
    year: '2021',
    title: 'La genèse',
    desc: 'Fondation de FreelanceHub par Ahmed Ben Slimane, expert en transformation digitale. L\'aventure commence avec une vision claire : révolutionner le marché du freelance.',
    icon: '🚀',
    details: 'Premier bureau à Paris, équipe de 3 personnes'
  },
  {
    year: '2022',
    title: 'Première levée de fonds',
    desc: 'Levée de 2,5M€ auprès de business angels pour développer notre IA de matching et notre solution de portage salarial.',
    icon: '💰',
    details: 'Équipe : 12 personnes · 500 premiers freelances'
  },
  {
    year: '2023',
    title: 'Croissance accélérée',
    desc: 'Franchissement du cap des 10 000 freelances et 4 800 projets réalisés. Lancement de notre solution de paiement sécurisé.',
    icon: '📈',
    details: 'Équipe : 35 personnes · Expansion à Lyon'
  },
  {
    year: '2024',
    title: 'Leader du marché',
    desc: 'Expansion internationale et lancement de notre solution de portage salarial. Reconnaissance comme leader français du marché freelance B2B.',
    icon: '🏆',
    details: 'Équipe : 60 personnes · Prix de l\'innovation'
  },
  {
    year: '2025',
    title: 'Nouveaux horizons',
    desc: 'Lancement de FreelanceHub Academy pour former la nouvelle génération de freelances et ouverture de bureaux à l\'international.',
    icon: '🌍',
    details: 'Objectif : 50 000 freelances · 100M€ de missions'
  },
];

const TESTIMONIALS = [
  {
    name: 'Sophie Martinez',
    role: 'CTO, TechCorp',
    text: "La plateforme nous a permis de trouver un développeur expert en moins de 48h. L'IA de matching est bluffante !",
    rating: 5,
    avatar: 'S',
    company: 'TechCorp'
  },
  {
    name: 'Thomas Bernard',
    role: 'Freelance Full-Stack',
    text: "Grâce à FreelanceHub, j'ai doublé mon TJM et je travaille uniquement avec des clients sérieux.",
    rating: 5,
    avatar: 'T',
    company: 'Freelance'
  },
  {
    name: 'Julie Lambert',
    role: 'DRH, Groupe Retail',
    text: "La gestion des contrats et des paiements est parfaitement sécurisée. Notre équipe adore !",
    rating: 5,
    avatar: 'J',
    company: 'Groupe Retail'
  },
  {
    name: 'David Chen',
    role: 'Product Manager, InnovTech',
    text: "Le matching IA est impressionnant. Des candidats parfaitement adaptés à nos besoins.",
    rating: 5,
    avatar: 'D',
    company: 'InnovTech'
  },
];

const FAQ = [
  { q: 'Comment publier un projet ?', a: 'Créez un compte client, cliquez sur "Poster un projet", remplissez le formulaire et votre projet sera visible par tous nos freelances en quelques minutes.' },
  { q: 'Les freelances sont-ils vérifiés ?', a: 'Oui, tous les freelances passent par un processus de vérification (CV, entretien, références) avant d\'être acceptés sur la plateforme.' },
  { q: 'Comment se passe le paiement ?', a: 'Les paiements sont sécurisés via notre système de séquestre. Les fonds sont libérés à la validation des livrables.' },
  { q: 'Puis-je contacter directement un freelance ?', a: 'Oui, notre messagerie intégrée permet d\'échanger directement avec les freelances avant de valider une mission.' },
  { q: 'Quels sont les frais de commission ?', a: 'Notre commission est de 10% sur le montant de la mission, sans frais cachés ni abonnement mensuel.' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((s) => (s + 1) % SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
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

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="hp-home">
      <ParticleBackground />

      {/* Cursor follower */}
      <div
        className="hp-cursor-follower"
        style={{ transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)` }}
      />

      {/* ==================== NAVBAR ==================== */}
      <nav className={`hp-nav ${scrolled ? 'hp-nav--scrolled' : ''}`}>
        <div className="hp-nav__container">
          <a href="/" className="hp-logo">
            <div className="hp-logo__icon">
              <Icons.Sparkles animate={true} />
            </div>
            <span className="hp-logo__main">Freelance</span>
            <span className="hp-logo__accent">Hub</span>
          </a>
          <div className="hp-nav__links">
            <a href="#how-it-works">Fonctionnement</a>
            <a href="#categories">Compétences</a>
            <a href="#features">Avantages</a>
            <a href="#testimonials">Avis</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="hp-nav__buttons">
            <button className="hp-btn hp-btn--outline" onClick={() => navigate('/login')}>
              Connexion
            </button>
            <button className="hp-btn hp-btn--gold-glow" onClick={() => navigate('/register')}>
              <Icons.Sparkles />
              Créer mon compte
              <Icons.ArrowRight />
            </button>
          </div>
        </div>
      </nav>

      {/* ==================== HERO ==================== */}
      <section className="hp-hero">
        <div className="hp-hero__slider">
          {SLIDES.map((slide, i) => (
            <div
              key={i}
              className={`hp-hero__slide ${currentSlide === i ? 'active' : ''}`}
              style={{ backgroundImage: `url(${slide.image})` }}
            />
          ))}
          <div className="hp-hero__overlay" />
        </div>

        <div className="hp-hero__content">
          <div className="hp-hero__text" data-animate="fade-up">
            <div className="hp-badge">
              <div className="hp-badge__icon">
                <Icons.Sparkles animate={true} />
              </div>
              <div className="hp-badge__content">
                <span className="hp-badge__category">{SLIDES[currentSlide].label}</span>
                <span className="hp-badge__separator">✦</span>
                <span className="hp-badge__premium">Premium</span>
              </div>
              <div className="hp-badge__shine"></div>
              <div className="hp-badge__pulse"></div>
            </div>

            <h1 className="hp-hero__title">
              La plateforme qui connecte
              <span className="hp-hero__highlight"> les talents d'exception</span>
              aux entreprises ambitieuses
              <div className="title-underline"></div>
            </h1>

            <p className="hp-hero__subtitle">
              {SLIDES[currentSlide].tagline} Découvrez une nouvelle façon de collaborer avec des
              professionnels rigoureusement sélectionnés.
            </p>

            <div className="hp-hero__buttons">
              <button className="hp-btn hp-btn--gold-glow hp-btn--large" onClick={() => navigate('/register')}>
                <Icons.Sparkles />
                Commencer maintenant
                <Icons.ArrowRight />
              </button>
              <button className="hp-btn hp-btn--outline-light hp-btn--large" onClick={() => navigate('/login')}>
                Se connecter
              </button>
            </div>

            <div className="hp-stats-hero">
              <div className="hp-stat-hero">
                <div className="hp-stat-hero__value"><CounterAnimation end={10000} duration={2000} /></div>
                <div className="hp-stat-hero__label">Talents vérifiés</div>
              </div>
              <div className="hp-stat-hero">
                <div className="hp-stat-hero__value"><CounterAnimation end={4800} duration={2000} /></div>
                <div className="hp-stat-hero__label">Projets livrés</div>
              </div>
              <div className="hp-stat-hero">
                <div className="hp-stat-hero__value"><CounterAnimation end={98} duration={1500} />%</div>
                <div className="hp-stat-hero__label">Satisfaction</div>
              </div>
            </div>
          </div>
        </div>

        <div className="hp-hero__dots">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              className={`hp-hero__dot ${currentSlide === i ? 'active' : ''}`}
              onClick={() => setCurrentSlide(i)}
            />
          ))}
        </div>
      </section>

      {/* ==================== HOW IT WORKS ==================== */}
      <section className="hp-section" id="how-it-works">
        <div className="hp-container">
          <div className="hp-section__header" data-animate="fade-up">
            <div className="hp-section__badge-container">
              <div className="hp-section__badge-icon">
                <Icons.Rocket />
              </div>
              <p className="hp-section__badge">Processus simplifié</p>
            </div>
            <h2 className="hp-section__title">Comment <span className="hp-gold">ça marche</span></h2>
            <p className="hp-section__subtitle">3 étapes pour trouver le talent idéal</p>
          </div>
          <div className="hp-steps">
            {STEPS.map((step, index) => (
              <div key={index} className="hp-step" data-animate="zoom-in" style={{ animationDelay: `${index * 0.15}s` }}>
                <div className="hp-step__number">
                  <span>{step.number}</span>
                  <div className="step-number-glow"></div>
                </div>
                <h3 className="hp-step__title">{step.title}</h3>
                <p className="hp-step__description">{step.description}</p>
                <div className="hp-step__connector"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CATEGORIES ==================== */}
      <section className="hp-section hp-section--dark" id="categories">
        <div className="hp-container">
          <div className="hp-section__header" data-animate="fade-up">
            <div className="hp-section__badge-container">
              <div className="hp-section__badge-icon">
                <Icons.Code />
              </div>
              <p className="hp-section__badge hp-section__badge--light">Expertises disponibles</p>
            </div>
            <h2 className="hp-section__title hp-section__title--light">Toutes les <span className="hp-gold">compétences</span></h2>
          </div>
          <div className="hp-categories">
            {CATEGORIES.map((cat, index) => (
              <div
                key={index}
                className="hp-category"
                onClick={() => navigate('/register')}
                data-animate="slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="hp-category__icon">
                  <cat.icon animate={true} />
                </div>
                <h3 className="hp-category__name">{cat.name}</h3>
                <p className="hp-category__count">{cat.count}</p>
                <div className="hp-category__glow"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== NOTRE HISTOIRE ==================== */}
      <section className="hp-section" id="our-story">
        <div className="hp-container">
          <div className="hp-section__header" data-animate="fade-up">
            <div className="hp-section__badge-container">
              <div className="hp-section__badge-icon">
                <Icons.Award />
              </div>
              <p className="hp-section__badge">Notre histoire</p>
            </div>
            <h2 className="hp-section__title">Une aventure <span className="hp-gold">humaine</span></h2>
            <p className="hp-section__subtitle">Découvrez les grandes étapes qui ont façonné FreelanceHub</p>
          </div>

          <div className="hp-timeline">
            {TIMELINE.map((item, index) => (
              <div
                key={index}
                className={`hp-timeline__item hp-timeline__item--${index % 2 === 0 ? 'left' : 'right'}`}
                data-animate="fade-up"
                style={{ transitionDelay: `${index * 0.15}s` }}
              >
                <div className="hp-timeline__year">
                  <span>{item.year}</span>
                </div>
                <div className="hp-timeline__connector">
                  <div className="hp-timeline__dot">
                    <span>{item.icon}</span>
                    <div className="dot-pulse"></div>
                  </div>
                  <div className="hp-timeline__line"></div>
                </div>
                <div className="hp-timeline__card">
                  <h3 className="hp-timeline__title">{item.title}</h3>
                  <p className="hp-timeline__desc">{item.desc}</p>
                  <div className="hp-timeline__card-footer">
                    <span className="hp-timeline__detail">{item.details}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hp-story-stats">
            <div className="hp-story-stat" data-animate="fade-up">
              <div className="hp-story-stat__value"><CounterAnimation end={10000} duration={2000} />+</div>
              <div className="hp-story-stat__label">Freelances accompagnés</div>
            </div>
            <div className="hp-story-stat" data-animate="fade-up" style={{ transitionDelay: '0.1s' }}>
              <div className="hp-story-stat__value"><CounterAnimation end={4800} duration={2000} />+</div>
              <div className="hp-story-stat__label">Projets réalisés</div>
            </div>
            <div className="hp-story-stat" data-animate="fade-up" style={{ transitionDelay: '0.2s' }}>
              <div className="hp-story-stat__value"><CounterAnimation end={45} duration={1500} />M€</div>
              <div className="hp-story-stat__label">Chiffre d'affaires</div>
            </div>
            <div className="hp-story-stat" data-animate="fade-up" style={{ transitionDelay: '0.3s' }}>
              <div className="hp-story-stat__value"><CounterAnimation end={98} duration={1500} />%</div>
              <div className="hp-story-stat__label">Satisfaction client</div>
            </div>
          </div>

          <div className="hp-story-quote" data-animate="zoom-in">
            <Icons.Quote />
            <p>"Notre mission est de révolutionner le monde du travail en connectant les talents exceptionnels aux entreprises qui innovent."</p>
            <div className="hp-story-quote__author">
              <span className="hp-story-quote__name">Ahmed Ben Slimane</span>
              <span className="hp-story-quote__role">CEO & Fondateur</span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FEATURES ==================== */}
      <section className="hp-section hp-section--gold-bg" id="features">
        <div className="hp-container">
          <div className="hp-section__header" data-animate="fade-up">
            <div className="hp-section__badge-container">
              <div className="hp-section__badge-icon">
                <Icons.Shield />
              </div>
              <p className="hp-section__badge hp-section__badge--dark">Pourquoi nous choisir</p>
            </div>
            <h2 className="hp-section__title">Une plateforme <span className="hp-gold">tout-en-un</span></h2>
          </div>
          <div className="hp-features">
            {FEATURES.map((feature, index) => (
              <div key={index} className="hp-feature" data-animate="flip-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="hp-feature__icon">
                  <feature.icon />
                  <div className="icon-glow"></div>
                </div>
                <h3 className="hp-feature__title">{feature.title}</h3>
                <p className="hp-feature__desc">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TESTIMONIALS ==================== */}
      <section className="hp-section" id="testimonials">
        <div className="hp-container">
          <div className="hp-section__header" data-animate="fade-up">
            <div className="hp-section__badge-container">
              <div className="hp-section__badge-icon">
                <Icons.Users />
              </div>
              <p className="hp-section__badge">Ils nous font confiance</p>
            </div>
            <h2 className="hp-section__title">Ce que disent <span className="hp-gold">nos clients</span></h2>
          </div>
          <div className="hp-testimonials">
            {TESTIMONIALS.map((t, index) => (
              <div key={index} className="hp-testimonial" data-animate="scale-in" style={{ animationDelay: `${index * 0.15}s` }}>
                <div className="hp-testimonial__avatar">
                  <span>{t.avatar}</span>
                </div>
                <div className="hp-testimonial__stars">
                  {[...Array(t.rating)].map((_, i) => (
                    <Icons.Star key={i} />
                  ))}
                </div>
                <Icons.Quote />
                <p className="hp-testimonial__text">"{t.text}"</p>
                <div className="hp-testimonial__name">{t.name}</div>
                <div className="hp-testimonial__role">{t.role}</div>
                <div className="hp-testimonial__company">{t.company}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section className="hp-section hp-section--dark" id="faq">
        <div className="hp-container">
          <div className="hp-section__header" data-animate="fade-up">
            <div className="hp-section__badge-container">
              <div className="hp-section__badge-icon">
                <Icons.Message />
              </div>
              <p className="hp-section__badge hp-section__badge--light">Questions fréquentes</p>
            </div>
            <h2 className="hp-section__title hp-section__title--light">Foire aux <span className="hp-gold">questions</span></h2>
          </div>
          <div className="hp-faq">
            {FAQ.map((item, index) => (
              <div
                key={index}
                className={`hp-faq__item ${activeFaq === index ? 'active' : ''}`}
                data-animate="slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <button className="hp-faq__question" onClick={() => toggleFaq(index)}>
                  <span>{item.q}</span>
                  <span className="hp-faq__icon">{activeFaq === index ? '−' : '+'}</span>
                </button>
                <div className="hp-faq__answer">
                  <p>{item.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CTA FINAL ==================== */}
      <section className="hp-cta">
        <div className="hp-cta__container" data-animate="fade-up">
          <div className="hp-cta__icon">
            <Icons.Sparkles animate={true} />
          </div>
          <h2 className="hp-cta__title">Prêt à donner vie à votre projet ?</h2>
          <p className="hp-cta__subtitle">Rejoignez les <CounterAnimation end={4800} duration={2000} />+ entreprises qui nous font confiance</p>
          <button className="hp-btn hp-btn--gold-glow hp-btn--large" onClick={() => navigate('/register')}>
            <Icons.Sparkles />
            Créer mon compte gratuitement
            <Icons.ArrowRight />
          </button>
        </div>
        <div className="hp-cta__background-glow"></div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="hp-footer">
        <div className="hp-footer__container">
          <div className="hp-footer__brand">
            <a href="/" className="hp-logo hp-logo--footer">
              <Icons.Sparkles animate={true} />
              <span className="hp-logo__main">Freelance</span>
              <span className="hp-logo__accent">Hub</span>
            </a>
            <p className="hp-footer__desc">La plateforme de référence pour connecter entreprises et freelances qualifiés.</p>
            <div className="hp-footer__social">
              <a href="#" className="hp-social-link">in</a>
              <a href="#" className="hp-social-link">tw</a>
              <a href="#" className="hp-social-link">fb</a>
              <a href="#" className="hp-social-link">ig</a>
            </div>
          </div>
          <div className="hp-footer__links">
            <div className="hp-footer__col">
              <h4>Entreprises</h4>
              <a href="#">Publier un projet</a>
              <a href="#">Tarifs</a>
              <a href="#">Solution PME</a>
            </div>
            <div className="hp-footer__col">
              <h4>Freelances</h4>
              <a href="#">Créer mon profil</a>
              <a href="#">Trouver des missions</a>
              <a href="#">Devenir expert</a>
            </div>
            <div className="hp-footer__col">
              <h4>Ressources</h4>
              <a href="#">Blog</a>
              <a href="#">FAQ</a>
              <a href="#">Contact</a>
            </div>
            <div className="hp-footer__col">
              <h4>Légal</h4>
              <a href="#">Mentions légales</a>
              <a href="#">CGU</a>
              <a href="#">Confidentialité</a>
            </div>
          </div>
        </div>
        <div className="hp-footer__bottom">
          <p>&copy; 2025 FreelanceHub. Tous droits réservés.</p>
          <p className="hp-footer__made">Made with <span>❤️</span> in Tunis</p>
        </div>
      </footer>

      {/* Floating elements */}
      <div className="hp-floating-elements">
        <div className="hp-floating-icon icon-1">
          <Icons.Briefcase />
        </div>
        <div className="hp-floating-icon icon-2">
          <Icons.Users />
        </div>
        <div className="hp-floating-icon icon-3">
          <Icons.Award />
        </div>
        <div className="hp-floating-icon icon-4">
          <Icons.Rocket />
        </div>
        <div className="hp-floating-icon icon-5">
          <Icons.Code />
        </div>
        <div className="hp-floating-icon icon-6">
          <Icons.Shield />
        </div>
      </div>
    </div>
  );
}