// FreelanceDashboard.jsx - Version complète avec navigation
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// Importer les CSS des composants enfants
import './FreelanceDashboard.css';
import './ContractsTab.css';
import './ProjectSearchTab.css';
import './MessagesTab.css';

// Composants importés
import ProjectSearchTab from './ProjectSearchTab';
import MessagesTab from './MessagesTab';
import ContractsTab from './ContractsTab';
import FreelanceProfilePage from './FreelanceProfile';

// Nouveaux composants
import ProposalsTab from './components/proposals/ProposalsTab';
import InvitationsTab from './components/invitations/InvitationsTab';
import EarningsTab from './components/earnings/EarningsTab';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS UNIQUEMENT ====================
const Icons = {
  Dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  Projects: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      <path d="M12 11v6" />
      <path d="M9 14h6" />
    </svg>
  ),
  Proposals: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <polyline points="16 10 12 14 8 10" />
    </svg>
  ),
  Invitations: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M22 3v7" />
      <path d="M18.5 6.5h7" />
    </svg>
  ),
  Contracts: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Messages: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Earnings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  Profile: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Bell: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  ArrowRight: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Menu: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  Close: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Star: () => (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  AlertCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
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
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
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
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  )
};

// ==================== PARTICLE BACKGROUND ====================
const ParticleBackground = () => {
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 1,
    left: Math.random() * 100,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 10,
  }));

  return (
    <div className="fd-particles">
      {particles.map(p => (
        <div
          key={p.id}
          className="fd-particle"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
export default function FreelanceDashboard() {
  const navigate = useNavigate();

  // États utilisateur
  const [firstName, setFirstName] = useState(localStorage.getItem('firstName') || 'Freelance');
  const [lastName, setLastName] = useState(localStorage.getItem('lastName') || '');
  const [avatarUrl, setAvatarUrl] = useState(() => {
    const stored = localStorage.getItem('photoUrl');
    return stored && !stored.startsWith('undefined') ? `${API_URL}${stored}` : '';
  });
  const [avatarVersion, setAvatarVersion] = useState(Date.now());

  // États UI
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // États données
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [proposals, setProposals] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [score, setScore] = useState(null);
  const [badges, setBadges] = useState([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    activeProjects: 0,
    completedProjects: 0,
    successRate: 0
  });

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  // ==================== CHARGEMENT DES DONNÉES ====================

  const fetchNotifications = useCallback(async () => {
    if (!userId || !token) return;
    setLoadingNotifs(true);
    try {
      const res = await fetch(`${API_URL}/api/notifications/${userId}`, {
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
  }, [userId, token]);

  const fetchProposals = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const res = await fetch(`${API_URL}/api/proposals/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProposals(Array.isArray(data) ? data : []);
    } catch {
      setProposals([]);
    }
  }, [userId, token]);

  const fetchInvitations = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const res = await fetch(`${API_URL}/api/invitations/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setInvitations(Array.isArray(data) ? data : []);
    } catch {
      setInvitations([]);
    }
  }, [userId, token]);

  const fetchContracts = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const res = await fetch(`${API_URL}/api/contracts/freelance/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setContracts(Array.isArray(data) ? data : []);

      const completed = data.filter(c => c.status === 'COMPLETED');
      const active = data.filter(c => c.status === 'ACTIVE');
      const totalEarnings = completed.reduce((sum, c) => sum + (c.price || 0), 0);
      const acceptedProposals = proposals.filter(p => p.status === 'ACCEPTED').length;
      const totalProposals = proposals.length;
      const successRate = totalProposals > 0 ? (acceptedProposals / totalProposals) * 100 : 0;

      setStats({
        totalEarnings,
        activeProjects: active.length,
        completedProjects: completed.length,
        successRate: Math.round(successRate)
      });
    } catch {
      setContracts([]);
    }
  }, [userId, token, proposals]);

  const fetchScore = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const res = await fetch(`${API_URL}/api/freelance-score/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setScore(data);
    } catch {
      setScore(null);
    }
  }, [userId, token]);

  const fetchBadges = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const res = await fetch(`${API_URL}/api/badges/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setBadges(Array.isArray(data) ? data : []);
    } catch {
      setBadges([]);
    }
  }, [userId, token]);

  const refreshAllData = useCallback(() => {
    fetchNotifications();
    fetchProposals();
    fetchInvitations();
    fetchContracts();
    fetchScore();
    fetchBadges();
  }, [fetchNotifications, fetchProposals, fetchInvitations, fetchContracts, fetchScore, fetchBadges]);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    setTimeout(() => setVisible(true), 100);
    refreshAllData();

    const interval = setInterval(refreshAllData, 30000);
    return () => clearInterval(interval);
  }, [token, navigate, refreshAllData]);

  useEffect(() => {
    const handleMouseMove = (e) => setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // ==================== HANDLERS ====================

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleMarkRead = async () => {
    if (unreadCount === 0) return;
    try {
      await fetch(`${API_URL}/api/notifications/${userId}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleOpenNotifications = () => {
    setNotifOpen(!notifOpen);
    if (!notifOpen && unreadCount > 0) handleMarkRead();
  };

  const handlePhotoUpdate = (url) => {
    const fullUrl = url && !url.startsWith('blob:') && !url.startsWith('data:')
      ? `${API_URL}${url}`
      : url;
    setAvatarUrl(fullUrl);
    setAvatarVersion(Date.now());
    if (url && !url.startsWith('blob:') && !url.startsWith('data:')) {
      localStorage.setItem('photoUrl', url);
    }
  };

  const handleNameUpdate = (newFirstName) => {
    setFirstName(newFirstName);
    localStorage.setItem('firstName', newFirstName);
  };

  const handleProposalSent = (newProposal) => {
    setProposals(prev => [newProposal, ...prev]);
    fetchNotifications();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  // ==================== NAVIGATION ====================
  const navItems = [
    { id: 'dashboard', icon: Icons.Dashboard, label: 'Tableau de bord' },
    { id: 'projects', icon: Icons.Projects, label: 'Trouver des projets' },
    { id: 'proposals', icon: Icons.Proposals, label: 'Mes candidatures', badge: proposals.filter(p => p.status === 'PENDING').length },
    { id: 'invitations', icon: Icons.Invitations, label: 'Invitations', badge: invitations.filter(i => i.status === 'PENDING').length },
    { id: 'contracts', icon: Icons.Contracts, label: 'Mes contrats', badge: contracts.filter(c => c.status === 'ACTIVE').length },
    { id: 'messages', icon: Icons.Messages, label: 'Messages', badge: unreadCount },
    { id: 'earnings', icon: Icons.Earnings, label: 'Revenus' },
    { id: 'profile', icon: Icons.Profile, label: 'Profil' },
  ];

  // Mise à jour des badges
  const updatedNavItems = navItems.map(item => {
    if (item.id === 'proposals') return { ...item, badge: proposals.filter(p => p.status === 'PENDING').length };
    if (item.id === 'invitations') return { ...item, badge: invitations.filter(i => i.status === 'PENDING').length };
    if (item.id === 'contracts') return { ...item, badge: contracts.filter(c => c.status === 'ACTIVE').length };
    if (item.id === 'messages') return { ...item, badge: unreadCount };
    return item;
  });

  return (
    <div className={`fd-dashboard ${visible ? 'fd-dashboard--visible' : ''}`}>
      <ParticleBackground />

      <div className="fd-cursor-follower" style={{ transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)` }} />

      {/* SIDEBAR */}
      <aside className={`fd-sidebar ${sidebarOpen ? '' : 'fd-sidebar--collapsed'}`}>
        <div className="fd-sidebar__header">
          <a href="/" className="fd-logo">
            <div className="fd-logo__icon"><Icons.Sparkles /></div>
            {sidebarOpen && (
              <>
                <span className="fd-logo__main">Freelance</span>
                <span className="fd-logo__accent">Hub</span>
              </>
            )}
          </a>
          <button className="fd-sidebar__toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <Icons.ArrowLeft /> : <Icons.ArrowRight />}
          </button>
        </div>

        <nav className="fd-sidebar__nav">
          {updatedNavItems.map(item => (
            <button
              key={item.id}
              className={`fd-nav-item ${activeTab === item.id ? 'fd-nav-item--active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="fd-nav-item__icon"><item.icon /></span>
              {sidebarOpen && (
                <>
                  <span className="fd-nav-item__label">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="fd-nav-badge">{item.badge > 9 ? '9+' : item.badge}</span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        <div className="fd-sidebar__footer">
          <button className="fd-nav-item fd-nav-item--logout" onClick={handleLogout}>
            <span className="fd-nav-item__icon"><Icons.Logout /></span>
            {sidebarOpen && <span className="fd-nav-item__label">Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className={`fd-main ${sidebarOpen ? '' : 'fd-main--expanded'}`}>

        {/* HEADER */}
        <header className="fd-header">
          <div className="fd-header__left">
            <button className="fd-mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Icons.Menu />
            </button>
            <div className="fd-search">
              <Icons.Search />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="fd-header__right">
            <div className="fd-notifications">
              <button className={`fd-notifications__bell ${notifOpen ? 'active' : ''}`} onClick={handleOpenNotifications}>
                <Icons.Bell />
                {unreadCount > 0 && <span className="fd-notifications__badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="fd-notifications__dropdown">
                  <div className="fd-notifications__header">
                    <h3>Notifications</h3>
                    <button onClick={() => setNotifOpen(false)}><Icons.Close /></button>
                  </div>
                  <div className="fd-notifications__list">
                    {loadingNotifs ? (
                      <div className="fd-notifications__empty"><Icons.Loading /><p>Chargement...</p></div>
                    ) : notifications.length === 0 ? (
                      <div className="fd-notifications__empty"><Icons.Bell /><p>Aucune notification</p></div>
                    ) : (
                      notifications.slice(0, 8).map(n => (
                        <div key={n.id} className={`fd-notification-item ${!n.isRead ? 'fd-notification-item--unread' : ''}`}>
                          <div className="fd-notification-item__icon">
                            {n.type === 'SUCCESS' ? <Icons.CheckCircle /> :
                             n.type === 'WARNING' ? <Icons.AlertCircle /> : <Icons.Bell />}
                          </div>
                          <div className="fd-notification-item__content">
                            <p className="fd-notification-item__text">{n.message}</p>
                            <span className="fd-notification-item__time">
                              {new Date(n.createdAt).toLocaleString('fr-FR')}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="fd-user">
              <div className="fd-user__avatar" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('profile')}>
                {avatarUrl ? (
                  <img key={avatarVersion} src={avatarUrl} alt={firstName} />
                ) : (
                  <span>{firstName.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="fd-user__info">
                <span className="fd-user__greeting">{getGreeting()},</span>
                <span className="fd-user__name">{firstName}</span>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT - REDIRECTION VERS CHAQUE PAGE */}
        <main className="fd-content">

          {/* Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="fd-tab">
              <div className="fd-welcome">
                <div>
                  <h1 className="fd-welcome__title">
                    Tableau de bord
                    <span className="fd-welcome__highlight"> {firstName}</span>
                  </h1>
                  <p className="fd-welcome__subtitle">Résumé de votre activité freelance</p>
                </div>
                <button className="fd-btn-primary" onClick={() => setActiveTab('projects')}>
                  <Icons.Projects /> Trouver un projet <Icons.ArrowRight />
                </button>
              </div>

              <div className="fd-stats-grid">
                <div className="fd-stat-card">
                  <div className="fd-stat-card__icon"><Icons.Briefcase /></div>
                  <div className="fd-stat-card__value">{stats.activeProjects}</div>
                  <div className="fd-stat-card__label">Projets en cours</div>
                </div>
                <div className="fd-stat-card">
                  <div className="fd-stat-card__icon"><Icons.Proposals /></div>
                  <div className="fd-stat-card__value">{proposals.filter(p => p.status === 'PENDING').length}</div>
                  <div className="fd-stat-card__label">Candidatures en attente</div>
                </div>
                <div className="fd-stat-card">
                  <div className="fd-stat-card__icon"><Icons.Earnings /></div>
                  <div className="fd-stat-card__value">{stats.totalEarnings.toLocaleString('fr-FR')} DT</div>
                  <div className="fd-stat-card__label">Revenus totaux</div>
                </div>
                <div className="fd-stat-card">
                  <div className="fd-stat-card__icon"><Icons.Star /></div>
                  <div className="fd-stat-card__value">{stats.successRate}%</div>
                  <div className="fd-stat-card__label">Taux de réussite</div>
                </div>
              </div>

              <div className="fd-grid-2">
                {/* Score */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h3 className="fd-card__title"><Icons.Award /> Mon score freelance</h3>
                  </div>
                  {score ? (
                    <div className="fd-performance">
                      <div className="fd-score-circle">
                        <svg viewBox="0 0 36 36">
                          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#d4af37" strokeWidth="3" strokeDasharray={`${score.score}, 100`} />
                          <text x="18" y="20.5" textAnchor="middle" fontSize="6" fill="#0a2540" fontWeight="bold">{score.score}</text>
                        </svg>
                        <span className="fd-score-label">Score</span>
                      </div>
                      <div className="fd-performance__stats">
                        <div className="fd-perf-item"><span className="fd-perf-item__value">{score.score}/100</span><span className="fd-perf-item__label">{score.level}</span></div>
                        <div className="fd-perf-item"><span className="fd-perf-item__value">{score.totalProjects || 0}</span><span className="fd-perf-item__label">Projets</span></div>
                        <div className="fd-perf-item"><span className="fd-perf-item__value">{score.successRate || 0}%</span><span className="fd-perf-item__label">Succès</span></div>
                      </div>
                    </div>
                  ) : (
                    <div className="fd-empty-state"><Icons.Loading /><p>Chargement du score...</p></div>
                  )}

                  <div className="fd-badges-section">
                    <h4>Mes badges</h4>
                    <div className="fd-badges-list">
                      {badges.length === 0 ? (
                        <p className="fd-badges-empty">Aucun badge pour le moment</p>
                      ) : (
                        badges.map(badge => (
                          <div key={badge.id} className="fd-badge-card" title={badge.description}>
                            <span className="fd-badge-icon">{badge.icon}</span>
                            <span className="fd-badge-name">{badge.name}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Dernières candidatures */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h3 className="fd-card__title"><Icons.Proposals /> Dernières candidatures</h3>
                    <button className="fd-link" onClick={() => setActiveTab('proposals')}>Voir tout <Icons.ArrowRight /></button>
                  </div>
                  <div className="fd-proposals-list">
                    {proposals.slice(0, 3).map(p => {
                      const statusConfig = {
                        PENDING: { bg: '#fef3c7', color: '#d97706', label: 'En attente' },
                        ACCEPTED: { bg: '#dcfce7', color: '#16a34a', label: 'Acceptée' },
                        REJECTED: { bg: '#fef2f2', color: '#dc2626', label: 'Refusée' }
                      };
                      const sc = statusConfig[p.status] || statusConfig.PENDING;
                      return (
                        <div key={p.id} className="fd-proposal-item">
                          <div>
                            <div className="fd-proposal-item__title">{p.project}</div>
                            <div className="fd-proposal-item__price">{p.price} DT</div>
                          </div>
                          <span className="fd-status" style={{ background: sc.bg, color: sc.color }}>{sc.label}</span>
                        </div>
                      );
                    })}
                    {proposals.length === 0 && (
                      <div className="fd-empty-state"><p>Aucune candidature</p></div>
                    )}
                  </div>
                </div>
              </div>

              {/* Contrats actifs */}
              <div className="fd-card fd-card--full">
                <div className="fd-card__header">
                  <h3 className="fd-card__title"><Icons.Contracts /> Contrats en cours</h3>
                  <button className="fd-link" onClick={() => setActiveTab('contracts')}>Voir tous <Icons.ArrowRight /></button>
                </div>
                <div className="fd-projects-grid">
                  {contracts.filter(c => c.status === 'ACTIVE').slice(0, 3).map(contract => (
                    <div key={contract.id} className="fd-project-card">
                      <div className="fd-project-card__header">
                        <span className="fd-category">{contract.projectCategory}</span>
                        <span className="fd-budget">{contract.price} DT</span>
                      </div>
                      <h4 className="fd-project-card__title">{contract.projectTitle}</h4>
                      <div className="fd-project-card__footer">
                        <div className="fd-project-card__client"><Icons.Users /> {contract.clientName}</div>
                        <div className="fd-deadline"><Icons.Calendar /> {contract.endDate ? new Date(contract.endDate).toLocaleDateString('fr-FR') : 'En cours'}</div>
                      </div>
                    </div>
                  ))}
                  {contracts.filter(c => c.status === 'ACTIVE').length === 0 && (
                    <div className="fd-empty-state"><p>Aucun contrat actif</p></div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Projects Tab */}
          {activeTab === 'projects' && (
            <ProjectSearchTab freelanceProfile={{ userId, token }} onProposalSent={handleProposalSent} />
          )}

          {/* Proposals Tab (Mes candidatures) */}
          {activeTab === 'proposals' && <ProposalsTab />}

          {/* Invitations Tab */}
          {activeTab === 'invitations' && <InvitationsTab />}

          {/* Contracts Tab */}
          {activeTab === 'contracts' && <ContractsTab />}

          {/* Messages Tab */}
          {activeTab === 'messages' && <MessagesTab />}

          {/* Earnings Tab */}
          {activeTab === 'earnings' && <EarningsTab />}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <FreelanceProfilePage
              onBack={() => setActiveTab('dashboard')}
              onPhotoUpdate={handlePhotoUpdate}
              onNameUpdate={handleNameUpdate}
            />
          )}

        </main>
      </div>
    </div>
  );
}