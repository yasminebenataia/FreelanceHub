import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './RoleSelection.css';

// SVG ICONS ÉLÉGANTS
const Icons = {
  Freelance: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),

  Client: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),

  // NOUVELLE ICÔNE ADMIN
  Admin: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2L4 6v6c0 5 3.5 9.5 8 10 4.5-.5 8-5 8-10V6l-8-4z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),

  Sparkles: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </svg>
  ),

  ArrowRight: () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
};

// ROLES
const ROLES = [
  {
    id: 'freelance',
    icon: <Icons.Freelance />,
    title: 'FREELANCE',
    subtitle: 'Je recherche des missions',
    description:
      'Créez votre profil, mettez en avant vos compétences et trouvez des projets qui correspondent à votre expertise.',
    cta: 'Créer mon profil freelance',
    route: '/register/freelance',
  },

  {
    id: 'client',
    icon: <Icons.Client />,
    title: 'CLIENT',
    subtitle: 'Je recrute des talents',
    description:
      'Publiez vos projets, accédez à des milliers de freelances vérifiés et gérez vos missions en toute sérénité.',
    cta: 'Créer mon profil client',
    route: '/register/client',
  },

  // NOUVEAU ROLE ADMIN
  {
    id: 'admin',
    icon: <Icons.Admin />,
    title: 'ADMIN',
    subtitle: 'Je gère la plateforme',
    description:
      'Accédez au tableau de bord administrateur pour gérer les utilisateurs, surveiller les activités et sécuriser la plateforme.',
    cta: 'Accéder à l’espace admin',
    route: '/register/admin',
  },
];

export default function RoleSelection() {
  const [hovered, setHovered] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="role-page">

      {/* NAVBAR */}
      <nav className="role-nav">
        <div className="role-nav__container">

          <a href="/" className="role-logo">
            <Icons.Sparkles />

            <span className="role-logo__main">
              Freelance
            </span>

            <span className="role-logo__accent">
              Hub
            </span>
          </a>

          <a href="/login" className="role-nav__back">
            ← Déjà un compte ? Se connecter
          </a>

        </div>
      </nav>

      {/* MAIN */}
      <main className="role-main">

        {/* HEADER */}
        <div className="role-header">

          <div className="role-badge">
            <Icons.Sparkles />
            <span>Inscription gratuite</span>
          </div>

          <h1 className="role-title">
            Vous êtes…
          </h1>

          <p className="role-sub">
            Choisissez votre profil pour accéder à une expérience personnalisée
          </p>

        </div>

        {/* CARDS */}
        <div className="role-cards">

          {ROLES.map((role) => (
            <div
              key={role.id}
              className={`role-card ${
                hovered === role.id
                  ? ' role-card--hovered'
                  : ''
              }`}
              onMouseEnter={() => setHovered(role.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => navigate(role.route)}
            >

              <div className="role-card__circle" />

              <div className="role-card__icon">
                {role.icon}
              </div>

              <h2 className="role-card__title">
                {role.title}
              </h2>

              <p className="role-card__subtitle">
                {role.subtitle}
              </p>

              <p className="role-card__desc">
                {role.description}
              </p>

              <div className="role-card__divider" />

              <button className="role-card__btn">
                {role.cta}
                <Icons.ArrowRight />
              </button>

            </div>
          ))}

        </div>

      </main>

      {/* BACKGROUND DECORATIONS */}
      <div className="role-bg-deco role-bg-deco--1" />
      <div className="role-bg-deco role-bg-deco--2" />
      <div className="role-bg-deco role-bg-deco--3" />

    </div>
  );
}