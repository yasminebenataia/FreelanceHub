import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginSuccess.css'

export default function LoginSuccess() {
  const navigate  = useNavigate();
  const firstName = localStorage.getItem('firstName') || 'Utilisateur';
  const role      = localStorage.getItem('role') || 'FREELANCE';
  const email     = localStorage.getItem('email') || '';

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Si pas connecté, rediriger
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    setTimeout(() => setVisible(true), 100);
  }, [navigate]);

  const handleDashboard = () => {
    if (role === 'CLIENT') {
      navigate('/dashboard/client');
    } else {
      navigate('/dashboard/freelance');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const isClient = role === 'CLIENT';

  return (
    <div className="ls-page">

      {/* Décos bg */}
      <div className="ls-deco ls-deco--1" />
      <div className="ls-deco ls-deco--2" />
      <div className="ls-deco ls-deco--3" />

      {/* Navbar */}
      <nav className="ls-nav">
        <a href="/" className="ls-nav__logo">
          Freelance<span>Pro</span><span className="ls-dot">.</span>
        </a>
        <div className="ls-nav__right">
          <span className="ls-nav__email">{email}</span>
          <button className="ls-nav__logout" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className={`ls-main${visible ? ' ls-main--visible' : ''}`}>

        {/* Card principale */}
        <div className="ls-card">

          {/* Icône succès */}
          <div className={`ls-success-icon${isClient ? ' ls-success-icon--green' : ''}`}>
            ✓
          </div>

          {/* Texte */}
          <h1 className="ls-title">
            Connexion réussie !
          </h1>
          <p className="ls-sub">
            Bonjour <strong>{firstName}</strong>, vous êtes connecté en tant que{' '}
            <span className={`ls-role-badge${isClient ? ' ls-role-badge--green' : ''}`}>
              {isClient ? '🏢 Client' : '💼 Freelance'}
            </span>
          </p>

          {/* Bouton Dashboard */}
          <button
            className={`ls-btn-dashboard${isClient ? ' ls-btn-dashboard--green' : ''}`}
            onClick={handleDashboard}
          >
            Accéder à mon Dashboard →
          </button>

          {/* Actions secondaires */}
          <div className="ls-actions">
            <button className="ls-btn-outline" onClick={() => navigate('/')}>
              🏠 Retour à l'accueil
            </button>
            <button className="ls-btn-outline ls-btn-outline--red" onClick={handleLogout}>
              Déconnexion
            </button>
          </div>

        </div>

        {/* Info cards */}
        <div className="ls-info-grid">





        </div>

      </main>
    </div>
  );
}