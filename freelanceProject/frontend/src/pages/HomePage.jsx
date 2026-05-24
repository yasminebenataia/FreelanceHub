import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

// ─── DATA ──────────────────────────────────────────────────────────────────

const SLIDES = [
  {
    label: 'Développeurs & Tech',
    tagline: 'Les meilleurs talents tech à portée de clic',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1920&q=80',
  },
  {
    label: 'Design & Créatif',
    tagline: 'Des créatifs qui transforment vos idées en réalité',
    image: 'https://i.pinimg.com/1200x/a7/30/18/a73018ea83191c86a76e1844bc4e368b.jpg',
  },
  {
    label: 'Marketing & Growth',
    tagline: 'Des experts growth pour accélérer votre business',
    image: 'https://i.pinimg.com/736x/76/55/87/765587e389328e851fb9b1a5528fec76.jpg',
  },
  {
    label: 'Data & IA',
    tagline: 'Maîtrisez vos données avec nos experts IA',
    image: 'https://i.pinimg.com/1200x/51/84/35/518435460fc3b17021b83e3c703606d7.jpg',
  },
  {
    label: 'Data & IA',
    tagline: 'Maîtrisez vos données avec nos experts IA',
    image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=600&q=80',
  },
];

const STEPS = [
  {
    n: '01',
    title: 'Publiez votre projet',
    desc: "Décrivez votre besoin en quelques minutes. Notre IA analyse et structure votre appel d'offres automatiquement.",
    color: 'blue',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop&auto=format',
  },
  {
    n: '02',
    title: 'Recevez des propositions',
    desc: "L'IA sélectionne les freelances les plus adaptés à votre projet et vous envoie les meilleures candidatures.",
    color: 'green',
    image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&h=400&fit=crop&auto=format',
  },
  {
    n: '03',
    title: 'Collaborez en toute sécurité',
    desc: 'Paiement sécurisé, suivi de projet intégré et support dédié tout au long de la mission.',
    color: 'purple',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=400&fit=crop&auto=format',
  },
];

const CATEGORIES = [
  { icon: '🖥️', name: 'Développement Web', count: '2 840 freelances', bg: '#dbeafe' },
  { icon: '🎯', name: 'Design UI/UX', count: '1 620 freelances', bg: '#ede9fe' },
  { icon: '📊', name: 'Marketing Digital', count: '980 freelances', bg: '#dcfce7' },
  { icon: '🧠', name: 'Intelligence Artificielle', count: '740 freelances', bg: '#fef3c7' },
  { icon: '📲', name: 'Mobile & Apps', count: '1 100 freelances', bg: '#fce7f3' },
  { icon: '🔐', name: 'Cloud & DevOps', count: '630 freelances', bg: '#e0f2fe' },
  { icon: '📈', name: 'Data & Analytics', count: '520 freelances', bg: '#f0fdf4' },
  { icon: '✒️', name: 'Rédaction & SEO', count: '890 freelances', bg: '#fff7ed' },
];

const ECOSYSTEM = [
  {
    icon: '🌐',
    title: 'Plateforme publique de freelances',
    desc: 'Accédez à plus de 10 000 profils vérifiés. Filtrez par compétence, tarif et disponibilité.',
    link: 'Explorer les profils →',
    featured: false,
    color: '#3b82f6',
  },
  {
    icon: '🔒',
    title: 'Base de données privée',
    desc: 'Vos talents déjà formés et évalués, dans un pool confidentiel réservé à votre entreprise.',
    link: 'En savoir plus →',
    featured: false,
    color: '#10b981',
  },
  {
    icon: '🤝',
    title: 'Portage salarial & conformité',
    desc: 'Externalisez la gestion administrative, juridique et fiscale de vos freelances. Zéro risque de requalification.',
    link: 'Découvrir le portage →',
    featured: true,
    color: '#8b5cf6',
  },
  {
    icon: '🏢',
    title: 'Solution TPE & PME',
    desc: "Un accès simplifié aux talents pour les petites structures avec des tarifs adaptés.",
    link: "Voir l'offre PME →",
    featured: false,
    color: '#f59e0b',
  },
];

const TESTIMONIALS = [
  {
    stars: 5,
    text: "En 48h, j'avais 12 propositions qualifiées pour mon projet React. Le matching IA est bluffant — chaque profil correspondait vraiment à nos besoins.",
    name: 'Sophie M.',
    role: 'CTO — FinTech Paris',
    initials: 'SM',
    color: '#1a56db',
  },
  {
    stars: 5,
    text: "Après des années sur d'autres plateformes, FreelancePro m'a permis de doubler mon TJM et de travailler uniquement avec des clients sérieux.",
    name: 'Karim B.',
    role: 'Freelance Full-Stack',
    initials: 'KB',
    color: '#16a34a',
  },
  {
    stars: 5,
    text: 'Le portage salarial intégré nous a évité des mois de paperasse. Notre DRH est conquise. On gère maintenant 30 freelances sans douleur.',
    name: 'Aurélie D.',
    role: 'DRH — Groupe Retail',
    initials: 'AD',
    color: '#7c3aed',
  },
];

// ─── ABOUT DATA ────────────────────────────────────────────────────────────

const ABOUT_TABS = ['Notre Mission', 'Notre Vision', 'Notre Impact'];

const ABOUT_CONTENT = {
  'Notre Mission': {
    title: 'Libérer le potentiel des talents indépendants',
    desc1: "Notre mission est de simplifier et sécuriser la collaboration entre les entreprises et les talents externes, en offrant une plateforme tout-en-un qui gère l'ensemble du cycle de vie de la collaboration.",
    desc2: 'Nous croyons en un monde du travail plus flexible, où chaque talent peut s\'épanouir en toute indépendance tout en bénéficiant de la sécurité d\'un cadre professionnel structuré.',
    points: [
      "Simplifier l'accès aux meilleurs talents",
      'Sécuriser les collaborations externes',
      'Accélérer la transformation digitale des entreprises',
      "Promouvoir l'équité et l'inclusion dans le travail",
    ],
    image: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=800&q=80',
  },
  'Notre Vision': {
    title: 'Le futur du travail est flexible et connecté',
    desc1: "Nous imaginons un écosystème professionnel où les frontières entre emploi traditionnel et freelance s'effacent — remplacées par des collaborations fluides, efficaces et épanouissantes.",
    desc2: "D'ici 2030, nous voulons être la plateforme de référence pour 500 000 talents indépendants et accompagner 50 000 entreprises dans leur transition vers un modèle de travail augmenté.",
    points: [
      'Devenir le leader européen du freelance B2B',
      "Intégrer l'IA dans chaque étape du recrutement",
      'Créer une communauté soudée de talents premium',
      'Innover dans la protection sociale des indépendants',
    ],
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80',
  },
  'Notre Impact': {
    title: 'Des chiffres qui témoignent de notre impact',
    desc1: "Depuis notre lancement, FreelancePro a transformé la manière dont les entreprises recrutent et comment les freelances exercent leur métier.",
    desc2: "Chaque mission réalisée, chaque collaboration réussie renforce notre conviction : le travail indépendant bien encadré est un moteur puissant de croissance économique.",
    points: [
      '10 000+ freelances actifs sur la plateforme',
      '4 800+ projets livrés avec succès',
      '98% de taux de satisfaction client',
      '45M€ de missions générées en 2024',
    ],
    image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=800&q=80',
  },
};

const FREELANCE_STATS = [
  {
    icon: '🚀',
    stat: '73%',
    label: 'des freelances gagnent plus qu\'en salariat',
    color: '#dbeafe',
    img: 'https://images.unsplash.com/photo-1521737852567-6949f3f9f2b5?auto=format&fit=crop&w=400&q=80',
  },
  {
    icon: '⏱️',
    stat: '3,2 ans',
    label: "d'expérience moyenne sur notre plateforme",
    color: '#dcfce7',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  },
  {
    icon: '🌍',
    stat: '32 pays',
    label: 'représentés dans notre communauté',
    color: '#fef3c7',
    img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=400&q=80',
  },
  {
    icon: '💼',
    stat: '580€/j',
    label: 'TJM moyen des experts sur FreelancePro',
    color: '#ede9fe',
    img: 'https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=400&q=80',
  },
];

const TIMELINE = [
  {
    year: '2018',
    title: 'La genèse',
    desc: 'Fondation de FreelancePro par Ahmed Ben Slimane, fort de 15 ans d\'expérience dans le conseil en transformation digitale.',
    img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    side: 'right',
  },
  {
    year: '2019',
    title: 'Première levée de fonds',
    desc: "Levée de 2,5 millions d'euros pour développer notre plateforme de matching intelligent et notre solution de portage salarial.",
    img: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
    side: 'left',
  },
  {
    year: '2021',
    title: 'Lancement de l\'IA de matching',
    desc: "Notre algorithme propriétaire réduit le temps de recrutement de 60%. Plus de 500 entreprises adoptent la plateforme en 6 mois.",
    img: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?auto=format&fit=crop&w=600&q=80',
    side: 'right',
  },
  {
    year: '2024',
    title: 'Leader du marché',
    desc: "10 000 freelances actifs, 4 800 projets réalisés, présence dans 5 pays européens. FreelancePro devient la référence B2B.",
    img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    side: 'left',
  },
];

// ─── CONTACT DATA ──────────────────────────────────────────────────────────

const CONTACT_INFO = [
  {
    icon: '📍',
    title: 'Notre siège',
    lines: ['15 Avenue des Champs-Élysées', '75008 Paris, France'],
    color: '#dbeafe',
  },
  {
    icon: '📞',
    title: 'Téléphone',
    lines: ['+33 1 42 68 53 20', 'Lun–Ven, 9h–18h'],
    color: '#dcfce7',
  },
  {
    icon: '✉️',
    title: 'Email',
    lines: ['contact@freelancepro.fr', 'support@freelancepro.fr'],
    color: '#ede9fe',
  },
  {
    icon: '💬',
    title: 'Chat en direct',
    lines: ['Disponible 24h/24', 'Réponse en moins de 2 min'],
    color: '#fef3c7',
  },
];

const CONTACT_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=600&q=80',
    caption: 'Notre équipe support',
  },
  {
    src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    caption: 'Bureaux Paris',
  },
  {
    src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    caption: 'Notre équipe produit',
  },
];

// ─── COMPONENT ─────────────────────────────────────────────────────────────

export default function HomePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState('Notre Mission');
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [formSent, setFormSent] = useState(false);
  const revealRefs = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((s) => (s + 1) % SLIDES.length), 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } }),
      { threshold: 0.12 }
    );
    revealRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const addReveal = (delay = 0) => (el) => {
    if (el && !revealRefs.current.includes(el)) {
      revealRefs.current.push(el);
      if (delay) el.classList.add(`reveal-delay-${delay}`);
      el.classList.add('reveal');
    }
  };

  const handleFormChange = (e) => setContactForm({ ...contactForm, [e.target.name]: e.target.value });

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setFormSent(true);
    setTimeout(() => setFormSent(false), 4000);
    setContactForm({ name: '', email: '', subject: '', message: '' });
  };

  const tab = ABOUT_CONTENT[activeTab];

  return (
    <div className="homepage">
      {/* ── NAVBAR ── */}
      <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <a href="/" className="nav-logo">Freelance<span>Pro</span></a>
        <ul className="nav-links">
          <li><a href="#how">Comment ça marche</a></li>
          <li><a href="#categories">Catégories</a></li>
          <li><a href="#about">À propos</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
        <div className="nav-actions">
          <button className="btn-nav btn-outline" onClick={() => navigate('/login')}>Connexion</button>
          <button className="btn-nav btn-outline" onClick={() => navigate('/register')}>Inscription gratuite</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-bg-slider">
          {SLIDES.map((slide, i) => (
            <div key={i} className={`hero-slide${currentSlide === i ? ' active' : ''}`} style={{ backgroundImage: `url(${slide.image})` }} />
          ))}
        </div>
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-badge"><span className="badge-dot" />SOURCING · PORTAGE SALARIAL · IA</div>
            <h1 className="hero-title">
              Connectez-vous aux<br />
              <span className="highlight">meilleurs talents</span><br />
              freelance en France
            </h1>
            <p className="hero-subtitle">
              {SLIDES[currentSlide].tagline}. Notre IA vous propose les profils idéaux
              en moins de 24h — vérifiés, disponibles, prêts à démarrer.
            </p>
            <div className="hero-cta-group">

            </div>
            <div className="hero-stats">
              <div className="stat-item"><span className="stat-number">10 000+</span><span className="stat-label">Freelances vérifiés</span></div>
              <div className="stat-item"><span className="stat-number">4 800+</span><span className="stat-label">Projets réalisés</span></div>
              <div className="stat-item"><span className="stat-number">98%</span><span className="stat-label">Clients satisfaits</span></div>
            </div>
          </div>
          <div className="hero-visual">



          </div>
        </div>
        <div className="slide-dots">
          {SLIDES.map((_, i) => (
            <button key={i} className={`dot${currentSlide === i ? ' active' : ''}`} onClick={() => setCurrentSlide(i)} />
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="section" id="how">
        <div className="section-header-center" ref={addReveal()}>
          <p className="section-label">Processus simplifié</p>
          <h2 className="section-title">Recrutez un freelance en <em>3 étapes</em></h2>
          <p className="section-sub">De la publication à la livraison, notre plateforme gère tout. Vous vous concentrez sur l'essentiel.</p>
        </div>
        <div className="steps-grid">
          {STEPS.map((step, i) => (
            <div className="step-card step-card-enhanced" key={i} ref={addReveal(i + 1)}>
              <div className="step-image-frame">
                <img src={step.image} alt={step.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div className="step-number">{step.n}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="section-full" id="categories">
        <div className="section-inner">
          <div className="section-header-center" ref={addReveal()}>
            <p className="section-label">Expertise disponible</p>
            <h2 className="section-title">Toutes les compétences <em>dont vous avez besoin</em></h2>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map((cat, i) => (
              <div className="category-card" key={i} ref={addReveal(Math.min(i % 4 + 1, 3))}
                onClick={() => navigate(`/freelancers?category=${encodeURIComponent(cat.name)}`)} style={{ cursor: 'pointer' }}>
                <div className="category-icon" style={{ background: cat.bg }}>{cat.icon}</div>
                <div>
                  <div className="category-name">{cat.name}</div>
                  <div className="category-count">{cat.count}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ECOSYSTEM ── */}
      <section className="section" id="ecosystem">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div ref={addReveal()}>
            <p className="section-label">Notre modèle unique</p>
            <h2 className="section-title">Une solution intégrée <em>pour chaque besoin</em></h2>
            <p className="section-sub" style={{ marginBottom: '2rem' }}>
              Bien plus qu'une marketplace de freelances. Notre plateforme intègre tous les services
              essentiels pour gérer vos talents externes de A à Z.
            </p>
            <button className="btn-primary" style={{ padding: '0.85rem 2rem', fontSize: '0.95rem' }} onClick={() => navigate('/ecosystem')}>
              Découvrir notre modèle →
            </button>
          </div>
          <div className="ecosystem-grid" ref={addReveal(1)}>
            {ECOSYSTEM.map((item, i) => (
              <div className={`eco-card${item.featured ? ' featured' : ''}`} key={i}
                onClick={() => navigate(item.featured ? '/portage' : '/ecosystem')}
                style={{ borderLeft: item.featured ? `4px solid ${item.color}` : '4px solid transparent' }}>
                <div className="eco-icon" style={{ background: `${item.color}15`, color: item.color }}>{item.icon}</div>
                <div>
                  <div className="eco-title">{item.title}</div>
                  <div className="eco-desc">{item.desc}</div>
                </div>
                <span className="eco-link" style={{ color: item.color }}>{item.link}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section-full" id="testimonials">
        <div className="section-inner">
          <div className="section-header-center" ref={addReveal()}>
            <p className="section-label">Ce qu'ils en disent</p>
            <h2 className="section-title">Ils font confiance à <em>FreelancePro</em></h2>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, i) => (
              <div className="testimonial-card" key={i} ref={addReveal(i + 1)}>
                <div className="stars">{'★'.repeat(t.stars)}</div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="author-avatar" style={{ background: t.color }}>{t.initials}</div>
                  <div>
                    <div className="author-name">{t.name}</div>
                    <div className="author-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          ── À PROPOS ──
      ════════════════════════════════════════════ */}
      <section className="about-section" id="about">
        {/* TAB MISSION / VISION / IMPACT */}
        <div className="about-tabs-wrapper" ref={addReveal()}>
          <div className="about-tabs">
            {ABOUT_TABS.map((tab) => (
              <button key={tab} className={`about-tab${activeTab === tab ? ' active' : ''}`} onClick={() => setActiveTab(tab)}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="about-tab-content" ref={addReveal(1)}>
          <div className="about-text">
            <h2 className="about-title">{ABOUT_CONTENT[activeTab].title}</h2>
            <p className="about-desc">{ABOUT_CONTENT[activeTab].desc1}</p>
            <p className="about-desc">{ABOUT_CONTENT[activeTab].desc2}</p>
            <ul className="about-points">
              {ABOUT_CONTENT[activeTab].points.map((pt, i) => (
                <li key={i}><span className="about-check">✓</span> {pt}</li>
              ))}
            </ul>
          </div>
          <div className="about-img-wrapper">
            <img src={ABOUT_CONTENT[activeTab].image} alt={activeTab} className="about-main-img" />
            <div className="about-img-badge">
              <span>⭐ 4.9/5</span>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Note moyenne</span>
            </div>
          </div>
        </div>

        {/* FREELANCE STATS WITH PHOTOS */}
        <div className="about-stats-section" ref={addReveal()}>
          <div className="section-header-center" style={{ marginBottom: '3rem' }}>
            <p className="section-label">Le freelance en chiffres</p>
            <h2 className="section-title">Pourquoi choisir le <em>travail indépendant</em> ?</h2>
            <p className="section-sub">Des données qui reflètent une révolution du travail en marche.</p>
          </div>
          <div className="freelance-stats-grid">
            {FREELANCE_STATS.map((item, i) => (
              <div className="freelance-stat-card" key={i} ref={addReveal(i + 1)}>
                <div className="fstat-img-wrapper">
                  <img src={item.img} alt={item.label} className="fstat-img" />
                  <div className="fstat-overlay" style={{ background: item.color.replace(')', ', 0.7)').replace('rgb', 'rgba') }} />
                  <div className="fstat-icon-badge">{item.icon}</div>
                </div>
                <div className="fstat-body" style={{ background: item.color }}>
                  <div className="fstat-number">{item.stat}</div>
                  <div className="fstat-label">{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TIMELINE — NOTRE HISTOIRE */}
        <div className="timeline-section" ref={addReveal()}>
          <div className="section-header-center" style={{ marginBottom: '3.5rem' }}>
            <p className="section-label">Notre histoire</p>
            <h2 className="section-title">De startup à <em>leader du marché</em></h2>
            <p className="section-sub">Une croissance exceptionnelle portée par une vision claire et une exécution sans faille.</p>
          </div>
          <div className="timeline">
            {TIMELINE.map((item, i) => (
              <div key={i} className={`timeline-item timeline-item--${item.side}`} ref={addReveal(i % 2 + 1)}>
                <div className="timeline-year">{item.year}</div>
                <div className="timeline-connector">
                  <div className="timeline-dot" />
                </div>
                <div className="timeline-card">
                  <div className="timeline-img-wrapper">
                    <img src={item.img} alt={item.title} className="timeline-img" />
                  </div>
                  <h4 className="timeline-card-title">{item.title}</h4>
                  <p className="timeline-card-desc">{item.desc}</p>
                </div>
              </div>
            ))}
            <div className="timeline-line" />
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <div style={{ padding: '3rem 2rem' }} ref={addReveal()}>
        <div className="cta-banner">
          <h2 className="cta-banner-title">Prêt à trouver votre prochain talent ?</h2>
          <p className="cta-banner-sub">Rejoignez 4 800+ entreprises qui recrutent leurs freelances sur FreelancePro</p>
          <div className="cta-banner-btns">

          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════
          ── CONTACT ──
      ════════════════════════════════════════════ */}
      <section className="contact-section" id="contact">
        <div className="contact-header" ref={addReveal()}>
          <p className="section-label" style={{ textAlign: 'center' }}>Nous sommes là pour vous</p>
          <h2 className="section-title" style={{ textAlign: 'center' }}>Contactez <em>notre équipe</em></h2>
          <p className="section-sub" style={{ margin: '0 auto', textAlign: 'center' }}>
            Une question, un projet, une demande de démo ? Notre équipe répond en moins de 2 heures.
          </p>
        </div>

        {/* PHOTO GALLERY */}
        <div className="contact-gallery" ref={addReveal(1)}>
          {CONTACT_IMAGES.map((img, i) => (
            <div key={i} className="contact-gallery-item">
              <img src={img.src} alt={img.caption} />
              <div className="contact-gallery-caption">{img.caption}</div>
            </div>
          ))}
        </div>

        {/* CONTACT CARDS + FORM */}
        <div className="contact-body" ref={addReveal()}>
          {/* Left — info cards */}
          <div className="contact-info">
            <h3 className="contact-info-title">Informations de contact</h3>
            <div className="contact-cards-grid">
              {CONTACT_INFO.map((info, i) => (
                <div className="contact-info-card" key={i} style={{ borderTop: `3px solid ${info.color === '#dbeafe' ? '#1a56db' : info.color === '#dcfce7' ? '#16a34a' : info.color === '#ede9fe' ? '#7c3aed' : '#f59e0b'}` }} ref={addReveal(i + 1)}>
                  <div className="contact-card-icon" style={{ background: info.color }}>{info.icon}</div>
                  <div className="contact-card-body">
                    <div className="contact-card-title">{info.title}</div>
                    {info.lines.map((line, j) => <div key={j} className="contact-card-line">{line}</div>)}
                  </div>
                </div>
              ))}
            </div>

            {/* Social links */}
            <div className="contact-socials">
              <span className="contact-social-label">Suivez-nous :</span>
              {['LinkedIn', 'Twitter', 'Instagram'].map((s) => (
                <a key={s} href="#" className="contact-social-pill">{s}</a>
              ))}
            </div>

            {/* Team photo */}
            <div className="contact-team-photo" ref={addReveal()}>
              <img src="https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=700&q=80" alt="Notre équipe" />
              <div className="contact-team-label">🏢 Nos bureaux à Paris — 75008</div>
            </div>
          </div>

          {/* Right — form */}
          <div className="contact-form-wrapper" ref={addReveal(1)}>
            <h3 className="contact-form-title">Envoyez-nous un message</h3>
            {formSent && (
              <div className="contact-success">
                ✅ Message envoyé ! Nous vous répondrons dans les 2 heures.
              </div>
            )}
            <form className="contact-form" onSubmit={handleFormSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nom complet</label>
                  <input type="text" name="name" placeholder="Jean Dupont" value={contactForm.name} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" placeholder="jean@entreprise.fr" value={contactForm.email} onChange={handleFormChange} required />
                </div>
              </div>
              <div className="form-group">
                <label>Sujet</label>
                <select name="subject" value={contactForm.subject} onChange={handleFormChange} required>
                  <option value="">Choisissez un sujet</option>
                  <option value="projet">J'ai un projet à confier</option>
                  <option value="demo">Demande de démonstration</option>
                  <option value="freelance">Je suis freelance</option>
                  <option value="portage">Information portage salarial</option>
                  <option value="autre">Autre demande</option>
                </select>
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea name="message" rows="5" placeholder="Décrivez votre besoin en détail..." value={contactForm.message} onChange={handleFormChange} required />
              </div>
              <button type="submit" className="contact-submit-btn">
                Envoyer le message →
              </button>
            </form>
          </div>
        </div>

        {/* MAP / OFFICE VISUAL */}
        <div className="contact-office-strip" ref={addReveal()}>
          <div className="contact-office-img-row">
            {[


            ].map((src, i) => (
              <div key={i} className="office-strip-img">
                <img src={src} alt={`Office ${i + 1}`} />
              </div>
            ))}
          </div>
          <div className="office-strip-label">Nos espaces de travail — Paris · Lyon · Bordeaux</div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-grid">
            <div className="footer-brand">
              <a href="/" className="nav-logo">Freelance<span>Pro</span></a>
              <p className="footer-desc">
                La plateforme de référence pour connecter les grandes entreprises
                avec les meilleurs talents freelance en France.
              </p>
            </div>
            <div className="footer-col">
              <h4>Entreprises</h4>
              <ul>
                <li><a href="/post-project">Publier un projet</a></li>
                <li><a href="/sourcing">Sourcing de talents</a></li>
                <li><a href="/portage">Portage salarial</a></li>
                <li><a href="/pme">Solution PME</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Freelances</h4>
              <ul>
                <li><a href="/register">Créer mon profil</a></li>
                <li><a href="/missions">Trouver des missions</a></li>
                <li><a href="/pricing">Tarification</a></li>
                <li><a href="/community">Communauté</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>À propos</h4>
              <ul>
                <li><a href="#about">Notre histoire</a></li>
                <li><a href="/values">Nos valeurs</a></li>
                <li><a href="/blog">Blog & Ressources</a></li>
                <li><a href="#contact">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2025 FreelancePro. Tous droits réservés.</span>
            <span>Mentions légales · CGU · Confidentialité</span>
          </div>
        </div>
      </footer>
    </div>
  );
}