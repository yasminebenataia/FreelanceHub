import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './RoleSelection.css';

const ROLES = [
  {
    id: 'freelance',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="20" r="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M8 56c0-13.255 10.745-24 24-24s24 10.745 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'FREELANCE',
    subtitle: 'Je recherche des missions',
    description: 'Créez votre profil, mettez en avant vos compétences et trouvez des projets qui correspondent à votre expertise.',
    cta: 'CRÉER MON PROFIL',
    route: '/register/freelance',
  },
  {
    id: 'client',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="28" width="28" height="28" rx="2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M36 44h12a2 2 0 002-2V12a2 2 0 00-2-2H24a2 2 0 00-2 2v16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M30 8v8M44 8v8M30 36h8M30 44h4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
    title: 'CLIENT',
    subtitle: 'Je suis un grand compte',
    description: 'Publiez vos projets, accédez à des milliers de freelances vérifiés et gérez vos missions en toute sérénité.',
    cta: 'CRÉER MON PROFIL',
    route: '/register/client',
  },
];

export default function RoleSelection() {
  const [hovered, setHovered] = useState(null);
  const navigate = useNavigate();

  return (
    <div className="role-page">

      {/* ── NAVBAR MINIMALE ── */}
      <nav className="role-nav">
        <a href="/" className="role-nav__logo">
          Freelance<span>Pro</span><span className="dot">.</span>
        </a>
        <a href="/" className="role-nav__back">
          ← Retour à l'accueil
        </a>
      </nav>

      {/* ── CONTENU PRINCIPAL ── */}
      <main className="role-main">

        {/* Header */}
        <div className="role-header">
          <div className="role-badge">Inscription gratuite</div>
          <h1 className="role-title">Vous êtes…</h1>
          <p className="role-sub">
            Choisissez votre profil pour accéder à une expérience personnalisée
          </p>
        </div>

        {/* Cards */}
        <div className="role-cards">
          {ROLES.map((role) => (
            <div
              key={role.id}
              className={`role-card${hovered === role.id ? ' role-card--hovered' : ''}`}
              onMouseEnter={() => setHovered(role.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => navigate(role.route)}
            >
              {/* Cercle décoratif */}
              <div className="role-card__circle" />

              {/* Icône */}
              <div className="role-card__icon">
                {role.icon}
              </div>

              {/* Texte */}
              <h2 className="role-card__title">{role.title}</h2>
              <p className="role-card__subtitle">{role.subtitle}</p>
              <p className="role-card__desc">{role.description}</p>

              {/* Séparateur */}
              <div className="role-card__divider" />

              {/* Bouton */}
              <button className="role-card__btn">
                {role.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Déjà un compte */}
        <p className="role-login">
          Déjà un compte ?{' '}
          <a href="/login">Se connecter</a>
        </p>

      </main>

      {/* Décorations background */}
      <div className="role-bg-deco role-bg-deco--1" />
      <div className="role-bg-deco role-bg-deco--2" />
      <div className="role-bg-deco role-bg-deco--3" />
    </div>
  );
}