import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './FreelanceDashboard.css';
import FreelanceProfilePage from './FreelanceProfile';
import ProjectSearchTab from './ProjectSearchTab';
import MessagesTab from './MessagesTab';
import ContractPage from './ContractPage';
import ContractsTab from './ContractsTab';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ── MOCK DATA ─────────────────────────────────────────────
const MOCK_STATS = [
  { icon: '📁', label: 'Projets en cours',    value: '4',       delta: '+1 ce mois',        color: '#1a56db' },
  { icon: '📨', label: 'Proposals envoyées',  value: '12',      delta: '3 en attente',       color: '#7c3aed' },
  { icon: '💰', label: 'Revenus totaux',       value: '18 500 DT', delta: 'ce mois: 3 200 DT', color: '#16a34a' },
  { icon: '⭐', label: 'Rating moyen',         value: '4.8/5',   delta: '24 avis clients',   color: '#f59e0b' },
];

const MOCK_EARNINGS = [
  { month: 'Oct', amount: 2100 },
  { month: 'Nov', amount: 3400 },
  { month: 'Déc', amount: 1800 },
  { month: 'Jan', amount: 4200 },
  { month: 'Fév', amount: 2900 },
  { month: 'Mar', amount: 3800 },
  { month: 'Avr', amount: 3200 },
];

const MOCK_PROJECTS = [
  { id: 1, title: 'Refonte site e-commerce',    budget: '4 000 DT', category: 'Dev Web',  skills: ['React','Node.js','PostgreSQL'], client: 'Acme Corp',    clientRating: 4.8, duration: '2 mois',   deadline: '15 Mai 2025'  },
  { id: 2, title: 'App mobile React Native',    budget: '6 000 DT', category: 'Mobile',   skills: ['React Native','Firebase'],     client: 'TechVision',   clientRating: 4.5, duration: '3 mois',   deadline: '1 Juin 2025'  },
  { id: 3, title: 'Dashboard Analytics Data',   budget: '3 500 DT', category: 'Data/IA',  skills: ['Python','Power BI','SQL'],     client: 'DataCorp',     clientRating: 5.0, duration: '1 mois',   deadline: '20 Mai 2025'  },
  { id: 4, title: 'API Spring Boot Microservices', budget: '5 000 DT', category: 'Backend', skills: ['Spring Boot','Docker','AWS'],  client: 'StartupXY',   clientRating: 4.2, duration: '2 mois',   deadline: '10 Juin 2025' },
  { id: 5, title: 'Design UI/UX App Fintech',   budget: '2 800 DT', category: 'Design',   skills: ['Figma','Tailwind','React'],    client: 'FinGroup',     clientRating: 4.9, duration: '6 semaines', deadline: '25 Mai 2025' },
];

// MODIFICATION ① : MOCK_PROPOSALS supprimé et remplacé par un state dynamique

const MOCK_CONTRACTS = [
  { id: 1, project: 'React E-commerce App',    client: 'Acme Corp',  deadline: '15 Mai',   progress: 65, status: 'EN_COURS'  },
  { id: 2, project: 'CRM Dashboard Frontend',  client: 'TechVision', deadline: '28 Avr',   progress: 90, status: 'EN_REVUE'  },
  { id: 3, project: 'Mobile App Fintech',      client: 'FinGroup',   deadline: '10 Juin',  progress: 30, status: 'EN_COURS'  },
];

const MOCK_PAYMENTS = [
  { id: 1, project: 'React E-commerce App',    amount: '2 000 DT', status: 'PAID',    date: '20 Avr 2025' },
  { id: 2, project: 'CRM Dashboard Frontend',  amount: '1 500 DT', status: 'PENDING', date: 'En attente'  },
  { id: 3, project: 'Spring Boot API',         amount: '3 000 DT', status: 'PAID',    date: '10 Avr 2025' },
  { id: 4, project: 'Mobile App Fintech',      amount: '2 800 DT', status: 'PENDING', date: 'En attente'  },
];

// MODIFICATION ④ : Ajout de l'onglet "Invitations" dans NAV_ITEMS
const NAV_ITEMS = [
  { icon: '🏠', label: 'Dashboard',           id: 'home'        },
  { icon: '🔍', label: 'Trouver des projets', id: 'find'        },
  { icon: '📨', label: 'Mes Proposals',       id: 'proposals'   },
  { icon: '📬', label: 'Invitations',         id: 'invitations' },
  { icon: '📁', label: 'Mes Contrats',        id: 'contracts'   },
  { icon: '💬', label: 'Messages',            id: 'messages'    },
  { icon: '💰', label: 'Revenus',             id: 'payments'    },
];

const STATUS_CONTRACT = {
  EN_COURS: { bg: '#dbeafe', color: '#1a56db', label: 'En cours' },
  EN_REVUE: { bg: '#ede9fe', color: '#7c3aed', label: 'En revue' },
  TERMINE:  { bg: '#f1f5f9', color: '#64748b', label: 'Terminé'  },
};

const PERF_STATS = [
  { label: 'Taux de réussite',       value: 92,  unit: '%',   color: '#16a34a' },
  { label: 'Temps de réponse moyen', value: 2,   unit: 'h',   color: '#1a56db' },
  { label: 'Projets terminés',       value: 18,  unit: '',    color: '#7c3aed' },
  { label: 'Projets annulés',        value: 2,   unit: '',    color: '#ef4444' },
];

// ── ① FONCTION getTimeAgo ──────────────────────────────────
function getTimeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diff < 60)    return 'À l\'instant';
  if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
  return `Il y a ${Math.floor(diff / 86400)} jour(s)`;
}

// ── COMPOSANT PRINCIPAL ───────────────────────────────────
export default function FreelanceDashboard() {
  const navigate  = useNavigate();
  const [firstName,  setFirstName]  = useState(localStorage.getItem('firstName') || 'Freelance');
  const [avatarUrl,  setAvatarUrl]  = useState(localStorage.getItem('photoUrl')  || '');
  const [avatarKey,  setAvatarKey]  = useState(Date.now());
  const role      = localStorage.getItem('role')      || 'FREELANCE';

  const [activeNav,   setActiveNav]   = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen,   setNotifOpen]   = useState(false);
  const [visible,     setVisible]     = useState(false);
  const [search,      setSearch]      = useState('');
  const [filterCat,   setFilterCat]   = useState('Tous');
  const [applyModal,  setApplyModal]  = useState(null);
  const [applyMsg,    setApplyMsg]    = useState('');
  const [applyPrice,  setApplyPrice]  = useState('');

  const [aiProjects, setAiProjects] = useState([]);
  const [loadingAi,  setLoadingAi]  = useState(true);

  // MODIFICATION ① : State dynamique pour les proposals
  const [myProposals,     setMyProposals]     = useState([]);
  const [loadingProposals, setLoadingProposals] = useState(false);

  // MODIFICATION ① ÉTAPE 4 : State pour les invitations
  const [invitations,     setInvitations]     = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);

  // ── ② STATES NOTIFICATIONS ────────────────────────────────
  const [notifications,  setNotifications]  = useState([]);
  const [unreadCount,    setUnreadCount]    = useState(0);
  const [loadingNotifs,  setLoadingNotifs]  = useState(false);

  // ÉTAPE 4 : State pour le contrat actif
  const [viewingContract, setViewingContract] = useState(null); // proposalId

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }
    setTimeout(() => setVisible(true), 80);
  }, [navigate]);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const token  = localStorage.getItem('token');
    if (!userId || !token) return;
    fetch(`/api/profile/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        if (data.photoUrl && data.photoUrl !== '') {
          localStorage.setItem('photoUrl', data.photoUrl);
          setAvatarUrl(data.photoUrl);
          setAvatarKey(Date.now());
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const token  = localStorage.getItem('token');
    if (!userId || !token) return;

    setLoadingAi(true);
    fetch(`/api/projects/recommendations/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setAiProjects(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch(() => setAiProjects([]))
      .finally(() => setLoadingAi(false));
  }, []);

  // MODIFICATION ② ÉTAPE 4 : useEffect pour charger les invitations
  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const token  = localStorage.getItem('token');
    if (!userId || !token) return;

    setLoadingInvitations(true);
    fetch(`/api/invitations/freelance/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setInvitations(Array.isArray(data) ? data : []))
      .catch(() => setInvitations([]))
      .finally(() => setLoadingInvitations(false));
  }, []);

  // ── ③ FONCTION fetchNotifications ─────────────────────────
  const fetchNotifications = async () => {
    const userId = localStorage.getItem('userId');
    const token  = localStorage.getItem('token');
    if (!userId || !token) return;
    setLoadingNotifs(true);
    try {
      const res  = await fetch(`/api/notifications/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const notifs = Array.isArray(data) ? data : [];
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.isRead).length);
    } catch {
      setNotifications([]);
    } finally {
      setLoadingNotifs(false);
    }
  };

  // ── ④ useEffect NOTIFICATIONS + POLLING ───────────────────
  useEffect(() => {
    fetchNotifications();
    // ✅ Polling toutes les 30 secondes
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // ── ⑤ FONCTION handleOpenNotifications ───────────────────
  const handleOpenNotifications = async () => {
    setNotifOpen(n => !n);
    const userId = localStorage.getItem('userId');
    const token  = localStorage.getItem('token');
    if (!notifOpen && unreadCount > 0) {
      try {
        await fetch(`/api/notifications/${userId}/read`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` },
        });
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      } catch {}
    }
  };

  // MODIFICATION ② : fetchMyProposals
  const fetchMyProposals = async () => {
    const userId = localStorage.getItem('userId');
    const token  = localStorage.getItem('token');
    if (!userId || !token) return;

    setLoadingProposals(true);
    try {
      const res  = await fetch(`/api/proposals/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setMyProposals(Array.isArray(data) ? data : []);
    } catch {
      setMyProposals([]);
    } finally {
      setLoadingProposals(false);
    }
  };

  // MODIFICATION ③ : Charge les proposals au démarrage
  useEffect(() => {
    fetchMyProposals();
  }, []);

  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  const handlePhotoUpdate = (url) => {
    setAvatarUrl(url);
    setAvatarKey(Date.now());
  };

  const handleNameUpdate = (newFirstName) => {
    setFirstName(newFirstName);
  };

  // MODIFICATION ③ ÉTAPE 4 : Fonction pour répondre à une invitation
  const handleInvitationResponse = async (invitationId, status) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`/api/invitations/${invitationId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      setInvitations(prev => prev.map(inv =>
        inv.id === invitationId ? { ...inv, status } : inv
      ));
    } catch {
      alert('Erreur lors de la réponse.');
    }
  };

  const maxEarning = Math.max(...MOCK_EARNINGS.map(e => e.amount));

  const filteredProjects = MOCK_PROJECTS.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) ||
                        p.skills.some(s => s.toLowerCase().includes(search.toLowerCase()));
    const matchCat    = filterCat === 'Tous' || p.category === filterCat;
    return matchSearch && matchCat;
  });

  const scoreFreelance = Math.round((4.8 / 5) * 40 + (18 / 20) * 40 + (92 / 100) * 20);

  const handleApply = (project) => {
    setApplyModal(project);
    setApplyMsg('');
    setApplyPrice('');
  };

  return (
    <div className={`fd-layout${visible ? ' fd-layout--visible' : ''}`}>

      {/* ════ SIDEBAR ════ */}
      <aside className={`fd-sidebar${sidebarOpen ? '' : ' fd-sidebar--collapsed'}`}>
        <div className="fd-sidebar__logo">
          {sidebarOpen
            ? <><span className="fd-logo-blue">Freelance</span><span className="fd-logo-green">Pro</span></>
            : 'FP'}
        </div>

        <nav className="fd-sidebar__nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`fd-nav-item${activeNav === item.id ? ' fd-nav-item--active' : ''}`}
              // MODIFICATION ⑤ : onClick mis à jour
              onClick={() => {
                if (item.id === 'profile') { navigate('/profile'); return; }
                if (item.id === 'proposals') { fetchMyProposals(); }
                setActiveNav(item.id);
              }}
            >
              <span className="fd-nav-item__icon">{item.icon}</span>
              {sidebarOpen && <span className="fd-nav-item__label">{item.label}</span>}
              {/* MODIFICATION ⑤ : Badge avec vraies proposals */}
              {item.id === 'proposals' && sidebarOpen && myProposals.filter(p => p.status === 'PENDING').length > 0 && (
                <span className="fd-nav-badge fd-nav-badge--yellow">
                  {myProposals.filter(p => p.status === 'PENDING').length}
                </span>
              )}
              {item.id === 'messages' && sidebarOpen && (
                <span className="fd-nav-badge">3</span>
              )}
              {/* MODIFICATION ⑤ ÉTAPE 4 : Badge invitations */}
              {item.id === 'invitations' && sidebarOpen &&
                invitations.filter(i => i.status === 'PENDING').length > 0 && (
                <span className="fd-nav-badge" style={{ background:'#7c3aed' }}>
                  {invitations.filter(i => i.status === 'PENDING').length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="fd-sidebar__bottom">
          <button className="fd-nav-item fd-nav-item--logout" onClick={handleLogout}>
            <span className="fd-nav-item__icon">🚪</span>
            {sidebarOpen && <span className="fd-nav-item__label">Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* ════ MAIN ════ */}
      <div className={`fd-main${sidebarOpen ? '' : ' fd-main--collapsed'}`}>

        {/* ── HEADER ── */}
        <header className="fd-header">
          <div className="fd-header__left">
            <button className="fd-burger" onClick={() => setSidebarOpen(s => !s)}>
              {sidebarOpen ? '◀' : '▶'}
            </button>
            <div className="fd-search">
              <span>🔍</span>
              <input
                className="fd-search__input"
                placeholder="Rechercher projets, compétences…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                onFocus={() => setActiveNav('find')}
              />
            </div>
          </div>

          <div className="fd-header__right">
            {/* ── ⑥ BOUTON NOTIFICATIONS REMPLACÉ ────────────── */}
            <div className="fd-notif-wrapper">
              <button
                className="fd-icon-btn"
                onClick={handleOpenNotifications}
                style={{ position: 'relative' }}
              >
                🔔
                {/* ✅ Badge vrai nombre */}
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: -4, right: -4,
                    background: '#ef4444', color: 'white',
                    borderRadius: '50%', width: 18, height: 18,
                    fontSize: '0.65rem', fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '2px solid white',
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fd-notif-dropdown">
                  <div className="fd-notif-title">
                    🔔 Notifications
                    {unreadCount > 0 && (
                      <span style={{
                        background: '#ef4444', color: 'white',
                        borderRadius: '100px', padding: '1px 8px',
                        fontSize: '0.65rem', fontWeight: 700, marginLeft: 8,
                      }}>
                        {unreadCount} nouvelles
                      </span>
                    )}
                  </div>

                  {loadingNotifs ? (
                    <div style={{
                      padding: '1rem', textAlign: 'center',
                      color: '#64748b', fontSize: '0.85rem',
                    }}>
                      Chargement…
                    </div>
                  ) : notifications.length === 0 ? (
                    <div style={{
                      padding: '1.5rem', textAlign: 'center',
                      color: '#94a3b8', fontSize: '0.85rem',
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔔</div>
                      Aucune notification
                    </div>
                  ) : (
                    notifications.slice(0, 8).map(n => {
                      const icon = n.type === 'SUCCESS' ? '✅'
                                 : n.type === 'WARNING' ? '❌' : '🔔';
                      return (
                        <div
                          key={n.id}
                          className="fd-notif-item"
                          style={{
                            background: n.isRead ? 'transparent' : '#eff6ff',
                            borderLeft: n.isRead ? 'none' : '3px solid #1a56db',
                          }}
                        >
                          <span>{icon}</span>
                          <div>
                            <div className="fd-notif-item__text">{n.message}</div>
                            <div className="fd-notif-item__time">
                              {getTimeAgo(n.createdAt)}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div
              className="fd-avatar"
              style={{ cursor: 'pointer', overflow: 'hidden', padding: 0 }}
              onClick={() => setActiveNav('profile')}
              title="Mon profil"
            >
              {avatarUrl ? (
                <img
                  key={avatarKey}
                  src={
                    avatarUrl.startsWith('blob:') || avatarUrl.startsWith('data:')
                      ? avatarUrl
                      : `${API_URL}${avatarUrl}?v=${avatarKey}`
                  }
                  alt="Profil"
                  style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%', display:'block' }}
                  onError={() => { setAvatarUrl(''); localStorage.removeItem('photoUrl'); }}
                />
              ) : (
                firstName.charAt(0).toUpperCase()
              )}
            </div>
            <div
              className="fd-header__user"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveNav('profile')}
            >
              <span className="fd-header__name">{firstName}</span>
              <span className="fd-header__role">Freelance</span>
            </div>
          </div>
        </header>

        {/* ── CONTENT ── */}
        <main className="fd-content">

          {/* ════ HOME ════ */}
          {activeNav === 'home' && (
            <div className="fd-page">

              {/* Welcome */}
              <div className="fd-welcome">
                <div>
                  <h1 className="fd-welcome__title">
                    Bonjour, <span className="fd-welcome__name">{firstName}</span>
                  </h1>
                  <p className="fd-welcome__sub">Voici un résumé de votre activité freelance</p>
                </div>
                <button className="fd-btn-primary" onClick={() => setActiveNav('find')}>
                  🔍 Trouver un projet
                </button>
              </div>

              {/* Stats */}
              <div className="fd-stats-grid">
                {MOCK_STATS.map((s, i) => (
                  <div className="fd-stat-card" key={i} style={{ '--accent': s.color }}>
                    <div className="fd-stat-card__icon">{s.icon}</div>
                    <div className="fd-stat-card__value">{s.value}</div>
                    <div className="fd-stat-card__label">{s.label}</div>
                    <div className="fd-stat-card__delta">{s.delta}</div>
                    <div className="fd-stat-card__bar" />
                  </div>
                ))}
              </div>

              {/* Charts + Activity */}
              <div className="fd-mid-grid">

                {/* Earnings Chart */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h2 className="fd-card__title">Mes Revenus</h2>
                    <span className="fd-card__sub">Mois en cours : <strong style={{color:'#16a34a'}}>3 200 DT</strong></span>
                  </div>
                  <div className="fd-chart">
                    {MOCK_EARNINGS.map((e, i) => (
                      <div key={i} className="fd-chart__col">
                        <div className="fd-chart__bar-wrap">
                          <div
                            className="fd-chart__bar"
                            style={{ height: `${(e.amount / maxEarning) * 100}%` }}
                          >
                            <span className="fd-chart__tooltip">{e.amount} DT</span>
                          </div>
                        </div>
                        <span className="fd-chart__label">{e.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* MODIFICATION ⑦ : Proposals actives avec myProposals */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h2 className="fd-card__title">Proposals actives</h2>
                    <button className="fd-link" onClick={() => setActiveNav('proposals')}>
                      Voir tout →
                    </button>
                  </div>
                  <div className="fd-proposal-list">
                    {myProposals.length === 0 ? (
                      <div style={{ textAlign:'center', padding:'1rem', color:'#64748b', fontSize:'0.85rem' }}>
                        Aucune proposal envoyée
                      </div>
                    ) : (
                      myProposals.slice(0, 3).map((p, i) => {
                        const statusMap = {
                          ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée'   },
                          PENDING:  { bg: '#fef3c7', color: '#d97706', label: 'En attente' },
                          REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée'   },
                        };
                        const s = statusMap[p.status] || statusMap['PENDING'];
                        return (
                          <div key={p.id || i} className="fd-proposal-row">
                            <div className="fd-proposal-row__info">
                              <div className="fd-proposal-row__title">{p.project}</div>
                              <div className="fd-proposal-row__meta">
                                {Number(p.price).toLocaleString('fr-FR')} DT
                              </div>
                            </div>
                            <span className="fd-badge" style={{ background: s.bg, color: s.color }}>
                              {s.label}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Performance + Activity */}
              <div className="fd-bottom-grid">

                {/* Performance */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h2 className="fd-card__title">Performance & Score</h2>
                  </div>

                  <div className="fd-score-section">
                    <div className="fd-score-label">
                      Score Freelance
                      <span className="fd-score-level">
                        {scoreFreelance >= 85 ? '🏆 Expert' : scoreFreelance >= 60 ? '⭐ Intermédiaire' : '🌱 Débutant'}
                      </span>
                    </div>
                    <div className="fd-score-bar">
                      <div className="fd-score-fill" style={{ width: `${scoreFreelance}%` }} />
                    </div>
                    <div className="fd-score-value">{scoreFreelance}/100</div>
                  </div>

                  <div className="fd-perf-grid">
                    {PERF_STATS.map((p, i) => (
                      <div key={i} className="fd-perf-item">
                        <div className="fd-perf-item__value" style={{ color: p.color }}>
                          {p.value}{p.unit}
                        </div>
                        <div className="fd-perf-item__label">{p.label}</div>
                        {p.unit === '%' && (
                          <div className="fd-perf-bar">
                            <div className="fd-perf-bar__fill" style={{ width: `${p.value}%`, background: p.color }} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── ⑦ ACTIVITÉ RÉCENTE REMPLACÉ ──────────────── */}
                {/* Activité récente — VRAIES NOTIFICATIONS */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h2 className="fd-card__title">Activité récente</h2>
                    {unreadCount > 0 && (
                      <span style={{
                        background: '#ef4444', color: 'white',
                        borderRadius: '100px', padding: '2px 10px',
                        fontSize: '0.72rem', fontWeight: 700,
                      }}>
                        {unreadCount} nouvelle(s)
                      </span>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div style={{
                      textAlign: 'center', padding: '2rem',
                      color: '#94a3b8', fontSize: '0.875rem',
                    }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔔</div>
                      <p>Aucune activité pour l'instant</p>
                    </div>
                  ) : (
                    <div className="fd-activity-list">
                      {notifications.slice(0, 6).map(n => {
                        const icon = n.type === 'SUCCESS' ? '✅'
                                   : n.type === 'WARNING' ? '❌'
                                   : '🔔';
                        return (
                          <div
                            key={n.id}
                            className="fd-activity-item"
                            style={{
                              background:  !n.isRead ? '#eff6ff' : 'transparent',
                              borderRadius: !n.isRead ? '8px' : '0',
                              padding:     !n.isRead ? '0.65rem 0.5rem' : '0.65rem 0',
                              borderLeft:  !n.isRead ? '3px solid #1a56db' : 'none',
                              marginBottom: !n.isRead ? '4px' : '0',
                            }}
                          >
                            <div className={`fd-activity-item__icon fd-activity-item__icon--${
                              n.type === 'SUCCESS' ? 'success' :
                              n.type === 'WARNING' ? 'warning' : 'msg'
                            }`}>
                              {icon}
                            </div>
                            <div>
                              <div className="fd-activity-item__text">{n.message}</div>
                              <div className="fd-activity-item__time">
                                {getTimeAgo(n.createdAt)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Recommended Projects */}
              <div className="fd-card fd-card--full">
                <div className="fd-card__header">
                  <h2 className="fd-card__title">
                    Projets recommandés
                    <span className="fd-ai-badge">✦ IA Match</span>
                  </h2>
                  <button className="fd-link" onClick={() => setActiveNav('find')}>Voir tout →</button>
                </div>

                {loadingAi ? (
                  <div style={{ display:'flex', alignItems:'center', gap:10, padding:'1.5rem', color:'#64748b' }}>
                    <div className="cd-spinner" /><span>L'IA analyse votre profil…</span>
                  </div>
                ) : aiProjects.length === 0 ? (
                  <div style={{ textAlign:'center', padding:'2rem', color:'#64748b' }}>
                    <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>📭</div>
                    <p>Aucun projet disponible pour l'instant</p>
                  </div>
                ) : (
                  <div className="fd-rec-projects">
                    {aiProjects.map(p => (
                      <div key={p.id} className="fd-project-card">
                        <div className="fd-project-card__header">
                          <span className="fd-category-tag">{p.category}</span>
                          <span className="fd-project-card__budget">{p.budget} DT</span>
                        </div>
                        <h3 className="fd-project-card__title">{p.title}</h3>
                        <p style={{ fontSize:'0.82rem', color:'#64748b', margin:'0.5rem 0', lineHeight:1.5 }}>
                          {p.description?.slice(0, 100)}{p.description?.length > 100 ? '…' : ''}
                        </p>
                        <div className="fd-project-card__footer">
                          <span className="fd-project-card__duration">⏱ {p.duration || '—'}</span>
                          <button className="fd-btn-apply" onClick={() => handleApply(p)}>
                            Postuler →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ════ PROFIL ════ */}
          {activeNav === 'profile' && (
            <FreelanceProfilePage
              onBack={() => setActiveNav('home')}
              onPhotoUpdate={handlePhotoUpdate}
              onNameUpdate={handleNameUpdate}
            />
          )}

          {/* MODIFICATION ④ : ProjectSearchTab avec onProposalSent */}
          {activeNav === 'find' && (
            <ProjectSearchTab
              freelanceProfile={null}
              onProposalSent={(newProposal) => {
                setMyProposals(prev => [newProposal, ...prev]);
                setActiveNav('proposals');
              }}
            />
          )}

          {/* MODIFICATION ⑥ : Bloc proposals complet */}
          {activeNav === 'proposals' && (
            <div className="fd-page">
              <div className="fd-welcome">
                <div>
                  <h1 className="fd-welcome__title">Mes Proposals</h1>
                  <p className="fd-welcome__sub">
                    {myProposals.length} proposal(s) envoyée(s)
                  </p>
                </div>

              </div>

              {loadingProposals ? (
                <div style={{ display:'flex', alignItems:'center', gap:10, padding:'3rem', color:'#64748b' }}>
                  <div className="cd-spinner" /><span>Chargement…</span>
                </div>
              ) : myProposals.length === 0 ? (
                <div className="fd-card fd-card--full">
                  <div style={{ textAlign:'center', padding:'3rem', color:'#64748b' }}>
                    <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📭</div>
                    <h3 style={{ fontFamily:'Syne,sans-serif', marginBottom:'0.5rem' }}>
                      Aucune proposal envoyée
                    </h3>
                    <p style={{ marginBottom:'1.5rem' }}>
                      Postulez à des projets pour voir vos proposals ici
                    </p>
                    <button
                      className="fd-btn-primary"
                      onClick={() => setActiveNav('find')}
                    >
                      🔍 Trouver un projet
                    </button>
                  </div>
                </div>
              ) : (
                <div className="fd-card fd-card--full">
                  <table className="fd-table">
                    <thead>
                      <tr>
                        <th>Projet</th>
                        <th>Prix proposé</th>
                        <th>Date</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myProposals.map((p, i) => {
                        const statusMap = {
                          ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée'   },
                          PENDING:  { bg: '#fef3c7', color: '#d97706', label: 'En attente' },
                          REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée'   },
                        };
                        const s    = statusMap[p.status] || statusMap['PENDING'];
                        const date = p.createdAt
                          ? new Date(p.createdAt).toLocaleDateString('fr-FR')
                          : 'À l\'instant';

                        return (
                          <tr key={p.id || i}>
                            <td className="fd-table__title">{p.project}</td>
                            <td className="fd-table__bold">
                              {Number(p.price).toLocaleString('fr-FR')} DT
                            </td>
                            <td style={{ color:'#64748b' }}>{date}</td>
                            <td>
                              <span className="fd-badge" style={{ background: s.bg, color: s.color }}>
                                {s.label}
                              </span>
                            </td>
                            <td>
                              {p.status === 'ACCEPTED' && (
                                <button
                                  className="fd-btn-sm fd-btn-sm--green"
                                  onClick={() => setViewingContract(p.id)}
                                >
                                  📄 Voir contrat
                                </button>
                              )}
                              {p.status === 'PENDING' && (
                                <span style={{ fontSize:'0.8rem', color:'#d97706' }}>
                                  ⏳ En attente
                                </span>
                              )}
                              {p.status === 'REJECTED' && (
                                <button
                                  className="fd-btn-sm"
                                  onClick={() => setActiveNav('find')}
                                >
                                  Repostuler
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ════ PAGE CONTRAT ════ */}
          {activeNav === 'proposals' && viewingContract && (
            <div className="fd-page" style={{ position:'fixed', inset:0,
              background:'#f8fafc', zIndex:200, overflowY:'auto', padding:'1.75rem' }}>
              <ContractPage
                proposalId={viewingContract}
                onBack={() => setViewingContract(null)}
              />
            </div>
          )}

          {/* MODIFICATION ⑥ ÉTAPE 4 : Bloc invitations */}
          {activeNav === 'invitations' && (
            <div className="fd-page">
              <div className="fd-welcome">
                <div>
                  <h1 className="fd-welcome__title">Mes Invitations</h1>
                  <p className="fd-welcome__sub">
                    {invitations.filter(i => i.status === 'PENDING').length} invitation(s) en attente
                  </p>
                </div>
              </div>

              {loadingInvitations ? (
                <div style={{ display:'flex', alignItems:'center', gap:10, padding:'3rem', color:'#64748b' }}>
                  <div className="cd-spinner" /><span>Chargement…</span>
                </div>
              ) : invitations.length === 0 ? (
                <div className="fd-card fd-card--full">
                  <div style={{ textAlign:'center', padding:'3rem', color:'#64748b' }}>
                    <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📬</div>
                    <h3 style={{ fontFamily:'Syne,sans-serif', marginBottom:'0.5rem' }}>
                      Aucune invitation reçue
                    </h3>
                    <p>Les clients pourront vous inviter sur leurs projets</p>
                  </div>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                  {invitations.map(inv => {
                    const statusMap = {
                      PENDING:  { bg:'#fef3c7', color:'#d97706', label:'En attente' },
                      ACCEPTED: { bg:'#dcfce7', color:'#16a34a', label:'Acceptée'  },
                      REFUSED:  { bg:'#fef2f2', color:'#dc2626', label:'Refusée'   },
                    };
                    const s = statusMap[inv.status] || statusMap['PENDING'];

                    return (
                      <div key={inv.id} className="fd-card" style={{ display:'flex', alignItems:'flex-start', gap:'1.25rem' }}>

                        {/* Icône */}
                        <div style={{
                          width:44, height:44, borderRadius:'50%',
                          background:'#eff6ff', display:'flex',
                          alignItems:'center', justifyContent:'center',
                          fontSize:'1.3rem', flexShrink:0,
                        }}>
                          📋
                        </div>

                        {/* Infos */}
                        <div style={{ flex:1 }}>
                          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                            <span style={{ fontWeight:700, fontSize:'0.95rem', color:'#0f172a' }}>
                              {inv.projectTitle}
                            </span>
                            <span style={{
                              background: s.bg, color: s.color,
                              padding:'2px 10px', borderRadius:'100px',
                              fontSize:'0.72rem', fontWeight:700,
                            }}>
                              {s.label}
                            </span>
                          </div>
                          <div style={{ fontSize:'0.82rem', color:'#64748b', marginBottom:4 }}>
                            👤 Invitation de <strong>{inv.clientName}</strong>
                          </div>
                          {inv.message && (
                            <div style={{
                              background:'#f8fafc', borderRadius:8,
                              padding:'0.6rem 0.85rem', fontSize:'0.82rem',
                              color:'#0f172a', marginBottom:'0.75rem',
                              borderLeft:'3px solid #1a56db',
                            }}>
                              "{inv.message}"
                            </div>
                          )}
                          <div style={{ fontSize:'0.75rem', color:'#94a3b8' }}>
                            {new Date(inv.createdAt).toLocaleDateString('fr-FR')}
                          </div>
                        </div>

                        {/* Actions */}
                        {inv.status === 'PENDING' && (
                          <div style={{ display:'flex', gap:'0.5rem', flexShrink:0 }}>
                            <button
                              onClick={() => handleInvitationResponse(inv.id, 'ACCEPTED')}
                              style={{
                                padding:'6px 16px', background:'#16a34a',
                                color:'white', border:'none', borderRadius:8,
                                fontWeight:600, cursor:'pointer', fontSize:'0.82rem',
                              }}
                            >
                              ✓ Accepter
                            </button>
                            <button
                              onClick={() => handleInvitationResponse(inv.id, 'REFUSED')}
                              style={{
                                padding:'6px 16px', background:'#fef2f2',
                                color:'#dc2626', border:'1px solid #fecaca',
                                borderRadius:8, fontWeight:600,
                                cursor:'pointer', fontSize:'0.82rem',
                              }}
                            >
                              ✕ Refuser
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ════ MESSAGES ════ */}
          {activeNav === 'messages' && (
            <div className="fd-page">
              <div className="fd-welcome">
                <div>
                  <h1 className="fd-welcome__title">💬 Messages</h1>
                  <p className="fd-welcome__sub">Vos échanges avec les clients</p>
                </div>
              </div>
              <MessagesTab />
            </div>
          )}

          {/* ════ CONTRACTS ════ */}
          {activeNav === 'contracts' && (
            <ContractsTab />
          )}

          {/* ════ PAYMENTS ════ */}
          {activeNav === 'payments' && (
            <div className="fd-page">
              <div className="fd-welcome">
                <div>
                  <h1 className="fd-welcome__title">Revenus & Paiements</h1>
                  <p className="fd-welcome__sub">Suivi de vos gains</p>
                </div>
              </div>

              <div className="fd-payment-summary">
                <div className="fd-payment-card fd-payment-card--green">
                  <div className="fd-payment-card__icon">💰</div>
                  <div className="fd-payment-card__value">5 000 DT</div>
                  <div className="fd-payment-card__label">Total gagné</div>
                </div>
                <div className="fd-payment-card fd-payment-card--yellow">
                  <div className="fd-payment-card__icon">⏳</div>
                  <div className="fd-payment-card__value">4 300 DT</div>
                  <div className="fd-payment-card__label">En attente</div>
                </div>
                <div className="fd-payment-card fd-payment-card--blue">
                  <div className="fd-payment-card__icon">✅</div>
                  <div className="fd-payment-card__value">5 000 DT</div>
                  <div className="fd-payment-card__label">Paiements reçus</div>
                </div>
              </div>

              <div className="fd-card fd-card--full">
                <div className="fd-card__header">
                  <h2 className="fd-card__title">Historique des paiements</h2>
                </div>
                <table className="fd-table">
                  <thead>
                    <tr>
                      <th>Projet</th>
                      <th>Montant</th>
                      <th>Date</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_PAYMENTS.map(p => (
                      <tr key={p.id}>
                        <td className="fd-table__title">{p.project}</td>
                        <td className="fd-table__bold">{p.amount}</td>
                        <td className="fd-table__gray">{p.date}</td>
                        <td>
                          <span className="fd-badge" style={
                            p.status === 'PAID'
                              ? { background: '#dcfce7', color: '#16a34a' }
                              : { background: '#fef3c7', color: '#d97706' }
                          }>
                            {p.status === 'PAID' ? '✅ Payé' : '⏳ En attente'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* MODIFICATION ⑦ ÉTAPE 4 : Ajout de 'invitations' dans la liste du catch-all */}
          {!['home','find','proposals','invitations','contracts','payments','profile','messages'].includes(activeNav) && (
            <div className="fd-page fd-page--empty">
              <div className="fd-empty">
                <div className="fd-empty__icon">{NAV_ITEMS.find(n => n.id === activeNav)?.icon}</div>
                <h2 className="fd-empty__title">{NAV_ITEMS.find(n => n.id === activeNav)?.label}</h2>
                <p className="fd-empty__sub">Cette section sera disponible prochainement.</p>
                <button className="fd-btn-primary" onClick={() => setActiveNav('home')}>
                  Retour au Dashboard
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ════ APPLY MODAL ════ */}
      {applyModal && (
        <div className="fd-modal-overlay" onClick={() => setApplyModal(null)}>
          <div className="fd-modal" onClick={e => e.stopPropagation()}>
            <div className="fd-modal__header">
              <h2 className="fd-modal__title">Postuler au projet</h2>
              <button className="fd-modal__close" onClick={() => setApplyModal(null)}>✕</button>
            </div>
            <div className="fd-modal__project">
              <div className="fd-modal__project-title">{applyModal.title}</div>
              <div className="fd-modal__project-budget">Budget client : {applyModal.budget}</div>
            </div>
            <div className="fd-modal__body">
              <div className="fd-modal__field">
                <label className="fd-modal__label">Votre prix proposé (DT) *</label>
                <input
                  className="fd-modal__input"
                  type="number"
                  placeholder="Ex : 3500"
                  value={applyPrice}
                  onChange={e => setApplyPrice(e.target.value)}
                />
              </div>
              <div className="fd-modal__field">
                <label className="fd-modal__label">Message de motivation *</label>
                <textarea
                  className="fd-modal__input fd-modal__textarea"
                  placeholder="Expliquez pourquoi vous êtes le meilleur candidat pour ce projet…"
                  rows={5}
                  value={applyMsg}
                  onChange={e => setApplyMsg(e.target.value)}
                />
              </div>
            </div>
            <div className="fd-modal__actions">
              <button className="fd-btn-outline" onClick={() => setApplyModal(null)}>Annuler</button>
              <button
                className="fd-btn-primary"
                onClick={() => {
                  setApplyModal(null);
                  setActiveNav('proposals');
                }}
                disabled={!applyPrice || !applyMsg}
              >
                🚀 Envoyer ma proposal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── PROJECT CARD ──────────────────────────────────────────
function ProjectCard({ project: p, onApply, full }) {
  return (
    <div className={`fd-project-card${full ? ' fd-project-card--full' : ''}`}>
      <div className="fd-project-card__header">
        <span className="fd-category-tag">{p.category}</span>
        <span className="fd-project-card__budget">{p.budget}</span>
      </div>
      <h3 className="fd-project-card__title">{p.title}</h3>
      <div className="fd-project-card__client">
        <span>👤 {p.client}</span>
        <span className="fd-stars">{'★'.repeat(Math.floor(p.clientRating))} {p.clientRating}</span>
      </div>
      <div className="fd-project-card__skills">
        {p.skills.map(s => <span key={s} className="fd-skill-tag">{s}</span>)}
      </div>
      <div className="fd-project-card__footer">
        <span className="fd-project-card__duration">⏱ {p.duration}</span>
        <button className="fd-btn-apply" onClick={() => onApply(p)}>
          Postuler →
        </button>
      </div>
    </div>
  );
}