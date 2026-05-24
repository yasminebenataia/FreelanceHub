import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './ClientDashboard.css';
import ClientProfilePage from './ClientProfile';
import CandidaturesTab from './CandidaturesTab';
import FreelancerSearchTab from './FreelancerSearchTab';
import MessagesTab from './MessagesTab';

const MOCK_FREELANCERS = [
  { id: 1, name: 'Youssef B.',  role: 'Full Stack Developer', rate: '85 DT/j', match: 98, skills: ['React', 'Node.js', 'PostgreSQL'], avatar: 'YB', color: '#1a56db' },
  { id: 2, name: 'Sara M.',     role: 'UI/UX Designer',       rate: '70 DT/j', match: 94, skills: ['Figma', 'Tailwind', 'React'],     avatar: 'SM', color: '#7c3aed' },
  { id: 3, name: 'Karim T.',    role: 'Data Scientist',       rate: '95 DT/j', match: 91, skills: ['Python', 'TensorFlow', 'SQL'],    avatar: 'KT', color: '#16a34a' },
];

const STATUS_STYLES = {
  'EN_COURS': { bg: '#dbeafe', color: '#1a56db', label: 'En cours' },
  'EN_REVUE': { bg: '#ede9fe', color: '#7c3aed', label: 'En revue' },
  'OUVERT':   { bg: '#dcfce7', color: '#16a34a', label: 'Ouvert'   },
  'TERMINE':  { bg: '#f1f5f9', color: '#64748b', label: 'Terminé'  },
};

const NAV_ITEMS = [
  { icon: '🏠', label: 'Dashboard',        id: 'home'        },
  { icon: '➕', label: 'Poster un projet', id: 'post'        },
  { icon: '📂', label: 'Mes projets',      id: 'projects'    },
  { icon: '📨', label: 'Candidatures',     id: 'candidates'  },
  { icon: '👨‍💼', label: 'Freelances',       id: 'freelancers' },
  { icon: '💬', label: 'Messages',         id: 'messages'    },
  { icon: '💳', label: 'Paiements',        id: 'payments'    },
];

const EMPTY_FORM = {
  title: '', category: 'Développement Web', budget: '',
  deadline: '', duration: '1-3 mois', description: '',
};

function getTimeAgo(dateStr) {
  if (!dateStr) return '';
  const now  = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60)    return 'À l\'instant';
  if (diff < 3600)  return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
  return `Il y a ${Math.floor(diff / 86400)} jour(s)`;
}

export default function ClientDashboard() {
  const navigate = useNavigate();
  const userId   = localStorage.getItem('userId');
  const token    = localStorage.getItem('token');

  const [firstName,   setFirstName]   = useState(localStorage.getItem('firstName') || 'Client');
  const [avatarUrl,   setAvatarUrl]   = useState(localStorage.getItem('photoUrl')  || '');
  const [avatarKey,   setAvatarKey]   = useState(Date.now());

  const [activeNav,   setActiveNav]   = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen,   setNotifOpen]   = useState(false);
  const [visible,     setVisible]     = useState(false);

  const [projects,    setProjects]    = useState([]);
  const [loadingProj, setLoadingProj] = useState(false);
  const [projError,   setProjError]   = useState('');

  const [form,        setForm]        = useState(EMPTY_FORM);
  const [formErrors,  setFormErrors]  = useState({});
  const [publishing,  setPublishing]  = useState(false);
  const [publishOk,   setPublishOk]   = useState(false);

  const [search, setSearch] = useState('');

  const [aiFreelancers,    setAiFreelancers]    = useState([]);
  const [loadingAiFreelancers, setLoadingAiFreelancers] = useState(true);

  // ✅ States pour les notifications
  const [notifications,     setNotifications]     = useState([]);
  const [unreadCount,       setUnreadCount]       = useState(0);
  const [loadingNotifs,     setLoadingNotifs]     = useState(false);

  // ✅ Fonction pour charger les notifications
  const fetchNotifications = async () => {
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

  // ✅ Fonction pour marquer comme lu
  const handleOpenNotifications = async () => {
    setNotifOpen(n => !n);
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

  useEffect(() => {
    if (!localStorage.getItem('token')) { navigate('/login'); return; }
    setTimeout(() => setVisible(true), 80);
  }, [navigate]);

  // ✅ Charge les notifications au démarrage et toutes les 30 secondes
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [userId, token]);

  const fetchProjects = useCallback(async () => {
    setLoadingProj(true);
    setProjError('');
    try {
      const res  = await fetch(`/api/projects/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProjects(data);
    } catch {
      setProjError('Impossible de charger les projets.');
    } finally {
      setLoadingProj(false);
    }
  }, [userId, token]);

  useEffect(() => {
    if (userId) fetchProjects();
  }, [fetchProjects, userId]);

  // ✅ Charge la photo depuis le backend au montage
  useEffect(() => {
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
  }, [userId, token]);

  useEffect(() => {
    if (!userId || !token) return;
    setLoadingAiFreelancers(true);
    fetch(`/api/profile/freelancers/recommendations/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setAiFreelancers(Array.isArray(data) ? data : []))
      .catch(() => setAiFreelancers([]))
      .finally(() => setLoadingAiFreelancers(false));
  }, [userId, token]);

  // ✅ Callback photo — correctement fermé
  const handlePhotoUpdate = (url) => {
    setAvatarUrl(url);
    setAvatarKey(Date.now());
  };

  // ✅ Callback nom
  const handleNameUpdate = (newFirstName) => {
    setFirstName(newFirstName);
  };

  const stats = [
    { icon: '📁', label: 'Projets actifs',      value: String(projects.filter(p => p.status !== 'TERMINE').length), delta: `${projects.length} total`,      color: '#1a56db' },
    { icon: '📨', label: 'Candidatures reçues', value: String(projects.reduce((a, p) => a + (p.candidatesCount || 0), 0)), delta: 'sur tous vos projets',    color: '#7c3aed' },
    { icon: '💰', label: 'Budget total',         value: projects.reduce((a, p) => a + (Number(p.budget) || 0), 0) + ' DT', delta: 'tous projets confondus', color: '#16a34a' },
    { icon: '⭐', label: 'Projets terminés',     value: String(projects.filter(p => p.status === 'TERMINE').length), delta: 'missions clôturées',            color: '#f59e0b' },
  ];

  const validateForm = () => {
    const e = {};
    if (!form.title.trim())       e.title       = 'Titre requis';
    if (!form.budget)             e.budget      = 'Budget requis';
    if (!form.description.trim()) e.description = 'Description requise';
    return e;
  };

  const handlePublish = async () => {
    const e = validateForm();
    if (Object.keys(e).length) { setFormErrors(e); return; }
    setPublishing(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, clientId: Number(userId), status: 'OUVERT' }),
      });
      if (!res.ok) throw new Error();
      setPublishOk(true);
      setForm(EMPTY_FORM);
      setFormErrors({});
      await fetchProjects();
      setTimeout(() => { setPublishOk(false); setActiveNav('home'); }, 1500);
    } catch {
      setFormErrors({ api: 'Erreur lors de la publication. Réessayez.' });
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Supprimer ce projet ?')) return;
    try {
      await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(prev => prev.filter(p => p.id !== projectId));
    } catch {
      alert('Erreur lors de la suppression.');
    }
  };

  // ✅ Logout simple — le login rechargera la photo depuis le backend
  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const filteredProjects = projects.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  );
  const recentProjects = filteredProjects.slice(0, 4);

  return (
    <div className={`cd-layout${visible ? ' cd-layout--visible' : ''}`}>

      <aside className={`cd-sidebar${sidebarOpen ? '' : ' cd-sidebar--collapsed'}`}>
        <div className="cd-sidebar__logo">
          <span className="cd-sidebar__logo-text">
            {sidebarOpen
              ? <><span className="cd-logo-blue">Freelance</span><span className="cd-logo-green">Pro</span></>
              : 'FP'}
          </span>
        </div>
        <nav className="cd-sidebar__nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`cd-nav-item${activeNav === item.id ? ' cd-nav-item--active' : ''}`}
              onClick={() => setActiveNav(item.id)}
            >
              <span className="cd-nav-item__icon">{item.icon}</span>
              {sidebarOpen && <span className="cd-nav-item__label">{item.label}</span>}
              {item.id === 'projects' && projects.length > 0 && sidebarOpen && (
                <span className="cd-nav-badge cd-nav-badge--blue">{projects.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="cd-sidebar__bottom">
          <button className="cd-nav-item cd-nav-item--logout" onClick={handleLogout}>
            <span className="cd-nav-item__icon">🚪</span>
            {sidebarOpen && <span className="cd-nav-item__label">Déconnexion</span>}
          </button>
        </div>
      </aside>

      <div className={`cd-main${sidebarOpen ? '' : ' cd-main--collapsed'}`}>

        <header className="cd-header">
          <div className="cd-header__left">
            <button className="cd-burger" onClick={() => setSidebarOpen(s => !s)}>
              {sidebarOpen ? '◀' : '▶'}
            </button>
            <div className="cd-search">
              <span>🔍</span>
              <input
                className="cd-search__input"
                placeholder="Rechercher un projet…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="cd-header__right">
            <div className="cd-notif-wrapper">
              <button
                className="cd-icon-btn"
                onClick={handleOpenNotifications}
                style={{ position:'relative' }}
              >
                🔔
                {unreadCount > 0 && (
                  <span style={{
                    position:'absolute', top:-4, right:-4,
                    background:'#ef4444', color:'white',
                    borderRadius:'50%', width:18, height:18,
                    fontSize:'0.65rem', fontWeight:700,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    border:'2px solid white',
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="cd-notif-dropdown">
                  <div className="cd-notif-dropdown__title">
                    Notifications
                    {unreadCount > 0 && (
                      <span style={{
                        background:'#ef4444', color:'white',
                        borderRadius:'100px', padding:'1px 8px',
                        fontSize:'0.65rem', fontWeight:700, marginLeft:8,
                      }}>
                        {unreadCount} nouvelles
                      </span>
                    )}
                  </div>

                  {loadingNotifs ? (
                    <div style={{ padding:'1rem', textAlign:'center', color:'#64748b', fontSize:'0.85rem' }}>
                      Chargement…
                    </div>
                  ) : notifications.length === 0 ? (
                    <div style={{ padding:'1.5rem', textAlign:'center', color:'#94a3b8', fontSize:'0.85rem' }}>
                      <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>🔔</div>
                      Aucune notification
                    </div>
                  ) : (
                    notifications.slice(0, 8).map(n => {
                      const timeAgo = getTimeAgo(n.createdAt);
                      const icon = n.type === 'SUCCESS' ? '✅'
                                 : n.type === 'WARNING' ? '❌' : '🔔';
                      return (
                        <div
                          key={n.id}
                          className="cd-notif-item"
                          style={{
                            background: n.isRead ? 'transparent' : '#eff6ff',
                            borderLeft: n.isRead ? 'none' : '3px solid #1a56db',
                          }}
                        >
                          <span style={{ fontSize:'1rem' }}>{icon}</span>
                          <div>
                            <div className="cd-notif-item__text">{n.message}</div>
                            <div className="cd-notif-item__time">{timeAgo}</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* ✅ AVATAR */}
            <div
              className="cd-avatar"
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
                      : `http://localhost:8081${avatarUrl}?v=${avatarKey}`
                  }
                  alt="Profil"
                  style={{
                    width: '100%', height: '100%',
                    objectFit: 'cover', borderRadius: '50%', display: 'block',
                  }}
                  onError={() => {
                    setAvatarUrl('');
                    localStorage.removeItem('photoUrl');
                  }}
                />
              ) : (
                firstName.charAt(0).toUpperCase()
              )}
            </div>

            <div
              className="cd-header__user"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveNav('profile')}
            >
              <span className="cd-header__name">{firstName}</span>
              <span className="cd-header__role">Client</span>
            </div>
          </div>
        </header>

        <main className="cd-content">

          {activeNav === 'home' && (
            <div className="cd-page">
              <div className="cd-welcome">
                <div>
                  <h1 className="cd-welcome__title">
                    Bonjour, <span className="cd-welcome__name">{firstName}</span>
                  </h1>
                  <p className="cd-welcome__sub">Voici un résumé de votre activité</p>
                </div>
                <button className="cd-btn-primary" onClick={() => setActiveNav('post')}>
                  ➕ Nouveau projet
                </button>
              </div>

              <div className="cd-stats-grid">
                {stats.map((s, i) => (
                  <div className="cd-stat-card" key={i} style={{ '--accent': s.color }}>
                    <div className="cd-stat-card__icon">{s.icon}</div>
                    <div className="cd-stat-card__value">{s.value}</div>
                    <div className="cd-stat-card__label">{s.label}</div>
                    <div className="cd-stat-card__delta">{s.delta}</div>
                    <div className="cd-stat-card__bar" />
                  </div>
                ))}
              </div>

              <div className="cd-bottom-grid">
                <div className="cd-card">
                  <div className="cd-card__header">
                    <h2 className="cd-card__title">Mes projets récents</h2>
                    <button className="cd-link" onClick={() => setActiveNav('projects')}>Voir tout →</button>
                  </div>
                  {loadingProj ? (
                    <div className="cd-loading"><div className="cd-spinner" /><span>Chargement…</span></div>
                  ) : projError ? (
                    <div className="cd-error-msg">{projError}</div>
                  ) : recentProjects.length === 0 ? (
                    <div className="cd-empty-inline">
                      <span>📭</span>
                      <p>Aucun projet pour l'instant</p>
                      <button className="cd-btn-sm" onClick={() => setActiveNav('post')}>Créer mon premier projet</button>
                    </div>
                  ) : (
                    <div className="cd-project-list">
                      {recentProjects.map(p => <ProjectRow key={p.id} project={p} onDelete={handleDelete} />)}
                    </div>
                  )}
                </div>

                {/* Activité récente — VRAIES NOTIFICATIONS */}
                <div className="cd-card">
                  <div className="cd-card__header">
                    <h2 className="cd-card__title">Activité récente</h2>
                    {unreadCount > 0 && (
                      <span style={{
                        background:'#ef4444', color:'white',
                        borderRadius:'100px', padding:'2px 10px',
                        fontSize:'0.72rem', fontWeight:700,
                      }}>
                        {unreadCount} nouvelle(s)
                      </span>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div style={{
                      textAlign:'center', padding:'2rem',
                      color:'#94a3b8', fontSize:'0.875rem',
                    }}>
                      <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>🔔</div>
                      <p>Aucune activité pour l'instant</p>
                    </div>
                  ) : (
                    <div className="cd-activity-list">
                      {notifications.slice(0, 6).map(n => {
                        const icon = n.type === 'SUCCESS' ? '✅'
                                   : n.type === 'WARNING' ? '❌'
                                   : '🔔';
                        return (
                          <div
                            key={n.id}
                            className="cd-activity-item"
                            style={{
                              background: !n.isRead ? '#eff6ff' : 'transparent',
                              borderRadius: !n.isRead ? '8px' : '0',
                              padding: !n.isRead ? '0.65rem 0.5rem' : '0.65rem 0',
                              borderLeft: !n.isRead ? '3px solid #1a56db' : 'none',
                              marginBottom: !n.isRead ? '4px' : '0',
                            }}
                          >
                            <div className="cd-activity-item__icon">{icon}</div>
                            <div>
                              <div className="cd-activity-item__text">{n.message}</div>
                              <div className="cd-activity-item__time">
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

              <div className="cd-card cd-card--full">
                <div className="cd-card__header">
                  <h2 className="cd-card__title">
                    Top Freelances recommandés
                    <span className="cd-ai-badge">✦ IA Match</span>
                  </h2>
                  <button className="cd-link" onClick={() => setActiveNav('freelancers')}>
                    Voir tout →
                  </button>
                </div>

                {loadingAiFreelancers ? (
                  <div style={{ display:'flex', alignItems:'center', gap:10, padding:'1.5rem', color:'#64748b' }}>
                    <div className="cd-spinner" />
                    <span>L'IA analyse vos projets…</span>
                  </div>
                ) : aiFreelancers.length === 0 ? (
                  <div style={{ textAlign:'center', padding:'2rem', color:'#64748b' }}>
                    <div style={{ fontSize:'2rem', marginBottom:'0.5rem' }}>🤖</div>
                    <p>Postez un projet pour voir des recommandations personnalisées</p>
                  </div>
                ) : (
                  <div className="cd-freelancer-grid">
                    {aiFreelancers.slice(0, 3).map(f => {
                      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';
                      const initials = `${f.firstName?.charAt(0)||''}${f.lastName?.charAt(0)||''}`.toUpperCase();
                      const colors = ['#1a56db','#7c3aed','#16a34a','#f59e0b'];
                      const color  = colors[(f.userId || f.id) % colors.length];
                      return (
                        <div key={f.id} className="cd-freelancer-card">
                          <div className="cd-freelancer-card__top">
                            <div className="cd-freelancer-avatar" style={{ background: color }}>
                              {f.photoUrl ? (
                                <img
                                  src={`${API_URL}${f.photoUrl}`}
                                  alt={f.firstName}
                                  style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }}
                                  onError={e => { e.target.style.display='none'; }}
                                />
                              ) : initials}
                            </div>
                            <div className="cd-freelancer-card__match">✦ IA</div>
                          </div>
                          <div className="cd-freelancer-card__name">{f.firstName} {f.lastName}</div>
                          <div className="cd-freelancer-card__role">{f.mainDomain || 'Freelance'}</div>
                          <div className="cd-freelancer-card__skills">
                            {(f.skills || []).slice(0, 3).map(s => (
                              <span key={s} className="cd-skill-tag">{s}</span>
                            ))}
                          </div>
                          <div className="cd-freelancer-card__footer">
                            <span className="cd-freelancer-card__rate">
                              {f.tjm ? `${f.tjm} DT/j` : '—'}
                            </span>
                            <button className="cd-btn-sm">Inviter</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeNav === 'post' && (
            <div className="cd-page">
              <div className="cd-welcome">
                <div>
                  <h1 className="cd-welcome__title">Poster un projet</h1>
                  <p className="cd-welcome__sub">Décrivez votre besoin, l'IA trouvera les meilleurs talents</p>
                </div>
              </div>
              <div className="cd-card cd-card--full cd-post-form">
                {publishOk && <div className="cd-publish-success">✅ Projet publié avec succès ! Redirection…</div>}
                {formErrors.api && <div className="cd-publish-error">⚠️ {formErrors.api}</div>}
                <div className="cd-form-grid">
                  <div className="cd-form-group cd-form-group--full">
                    <label className="cd-form-label">Titre du projet <span>*</span></label>
                    <input className={`cd-form-input${formErrors.title ? ' cd-form-input--error' : ''}`} placeholder="Ex : Développement d'une app mobile React Native" value={form.title} onChange={e => { setForm(f => ({...f, title: e.target.value})); setFormErrors(fe => ({...fe, title: ''})); }} />
                    {formErrors.title && <span className="cd-form-error">{formErrors.title}</span>}
                  </div>
                  <div className="cd-form-group">
                    <label className="cd-form-label">Catégorie <span>*</span></label>
                    <select className="cd-form-input" value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
                      <option>Développement Web</option><option>Mobile</option><option>Data / IA</option>
                      <option>Design UI/UX</option><option>Marketing</option><option>DevOps / Cloud</option>
                      <option>Cybersécurité</option><option>Autre</option>
                    </select>
                  </div>
                  <div className="cd-form-group">
                    <label className="cd-form-label">Budget (DT) <span>*</span></label>
                    <input className={`cd-form-input${formErrors.budget ? ' cd-form-input--error' : ''}`} placeholder="Ex : 5000" type="number" value={form.budget} onChange={e => { setForm(f => ({...f, budget: e.target.value})); setFormErrors(fe => ({...fe, budget: ''})); }} />
                    {formErrors.budget && <span className="cd-form-error">{formErrors.budget}</span>}
                  </div>
                  <div className="cd-form-group">
                    <label className="cd-form-label">Deadline</label>
                    <input className="cd-form-input" type="date" value={form.deadline} onChange={e => setForm(f => ({...f, deadline: e.target.value}))} />
                  </div>
                  <div className="cd-form-group">
                    <label className="cd-form-label">Durée estimée</label>
                    <select className="cd-form-input" value={form.duration} onChange={e => setForm(f => ({...f, duration: e.target.value}))}>
                      <option>Moins d'1 mois</option><option>1-3 mois</option><option>3-6 mois</option>
                      <option>6-12 mois</option><option>Long terme</option>
                    </select>
                  </div>
                  <div className="cd-form-group cd-form-group--full">
                    <label className="cd-form-label">Description <span>*</span></label>
                    <textarea className={`cd-form-input cd-form-textarea${formErrors.description ? ' cd-form-input--error' : ''}`} placeholder="Décrivez votre projet en détail…" rows={5} value={form.description} onChange={e => { setForm(f => ({...f, description: e.target.value})); setFormErrors(fe => ({...fe, description: ''})); }} />
                    {formErrors.description && <span className="cd-form-error">{formErrors.description}</span>}
                  </div>
                </div>
                <div className="cd-form-actions">
                  <button className="cd-btn-outline" onClick={() => { setForm(EMPTY_FORM); setFormErrors({}); setActiveNav('home'); }}>Annuler</button>
                  <button className="cd-btn-primary" onClick={handlePublish} disabled={publishing}>
                    {publishing ? <><span className="cd-btn-spinner" /> Publication…</> : '🚀 Publier le projet'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeNav === 'projects' && (
            <div className="cd-page">
              <div className="cd-welcome">
                <div>
                  <h1 className="cd-welcome__title">Mes projets</h1>
                  <p className="cd-welcome__sub">{filteredProjects.length} projet(s) trouvé(s)</p>
                </div>
                <button className="cd-btn-primary" onClick={() => setActiveNav('post')}>➕ Nouveau projet</button>
              </div>
              {loadingProj ? (
                <div className="cd-loading cd-loading--center"><div className="cd-spinner" /><span>Chargement des projets…</span></div>
              ) : projError ? (
                <div className="cd-card cd-card--full">
                  <div className="cd-error-msg">{projError}</div>
                  <button className="cd-btn-primary" onClick={fetchProjects} style={{marginTop:'1rem'}}>Réessayer</button>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="cd-card cd-card--full">
                  <div className="cd-page--empty-inner">
                    <div className="cd-empty">
                      <div className="cd-empty__icon">📭</div>
                      <h2 className="cd-empty__title">Aucun projet</h2>
                      <p className="cd-empty__sub">Publiez votre premier projet pour trouver des talents</p>
                      <button className="cd-btn-primary" onClick={() => setActiveNav('post')}>➕ Créer un projet</button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="cd-card cd-card--full">
                  <table className="cd-table">
                    <thead><tr><th>Projet</th><th>Catégorie</th><th>Durée</th><th>Deadline</th><th>Budget</th><th>Statut</th><th>Actions</th></tr></thead>
                    <tbody>
                      {filteredProjects.map(p => {
                        const s = STATUS_STYLES[p.status] || STATUS_STYLES['OUVERT'];
                        return (
                          <tr key={p.id}>
                            <td className="cd-table__title">{p.title}</td>
                            <td><span className="cd-category-tag">{p.category}</span></td>
                            <td className="cd-table__gray">{p.duration || '—'}</td>
                            <td className="cd-table__gray">{p.deadline ? new Date(p.deadline).toLocaleDateString('fr-FR') : '—'}</td>
                            <td className="cd-table__bold">{p.budget} DT</td>
                            <td><span className="cd-status-badge" style={{ background: s.bg, color: s.color }}>{s.label}</span></td>
                            <td>
                              <div className="cd-table-actions">
                                <button className="cd-btn-sm">Voir</button>
                                <button className="cd-btn-sm cd-btn-sm--red" onClick={() => handleDelete(p.id)}>Supprimer</button>
                              </div>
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

          {activeNav === 'candidates' && (
            <div className="cd-page">
              <CandidaturesTab />
            </div>
          )}

          {activeNav === 'freelancers' && (
            <FreelancerSearchTab />
          )}

          {activeNav === 'messages' && (
            <div className="cd-page">
              <div className="cd-welcome">
                <div>
                  <h1 className="cd-welcome__title">💬 Messages</h1>
                  <p className="cd-welcome__sub">Vos échanges avec les freelances</p>
                </div>
              </div>
              <MessagesTab />
            </div>
          )}

          {activeNav === 'profile' && (
            <ClientProfilePage
              onBack={() => setActiveNav('home')}
              onPhotoUpdate={handlePhotoUpdate}
              onNameUpdate={handleNameUpdate}
            />
          )}

          {!['home','projects','post','freelancers','profile','candidates','messages'].includes(activeNav) && (
            <div className="cd-page cd-page--empty">
              <div className="cd-empty">
                <div className="cd-empty__icon">{NAV_ITEMS.find(n => n.id === activeNav)?.icon}</div>
                <h2 className="cd-empty__title">{NAV_ITEMS.find(n => n.id === activeNav)?.label}</h2>
                <p className="cd-empty__sub">Cette section sera disponible prochainement.</p>
                <button className="cd-btn-primary" onClick={() => setActiveNav('home')}>Retour au Dashboard</button>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

function ProjectRow({ project, onDelete }) {
  const s = STATUS_STYLES[project.status] || STATUS_STYLES['OUVERT'];
  return (
    <div className="cd-project-row">
      <div className="cd-project-row__icon">📋</div>
      <div className="cd-project-row__info">
        <div className="cd-project-row__title">{project.title}</div>
        <div className="cd-project-row__meta">{project.category} · {project.budget} DT</div>
      </div>
      <span className="cd-status-badge" style={{ background: s.bg, color: s.color }}>{s.label}</span>
      <button className="cd-btn-sm cd-btn-sm--red" onClick={() => onDelete(project.id)} title="Supprimer">🗑</button>
    </div>
  );
}

function FreelancerCard({ freelancer: f }) {
  return (
    <div className="cd-freelancer-card">
      <div className="cd-freelancer-card__top">
        <div className="cd-freelancer-avatar" style={{ background: f.color }}>{f.avatar}</div>
        <div className="cd-freelancer-card__match">{f.match}% match</div>
      </div>
      <div className="cd-freelancer-card__name">{f.name}</div>
      <div className="cd-freelancer-card__role">{f.role}</div>
      <div className="cd-freelancer-card__skills">
        {f.skills.map(s => <span key={s} className="cd-skill-tag">{s}</span>)}
      </div>
      <div className="cd-freelancer-card__footer">
        <span className="cd-freelancer-card__rate">{f.rate}</span>
        <button className="cd-btn-sm">Inviter</button>
      </div>
    </div>
  );
}