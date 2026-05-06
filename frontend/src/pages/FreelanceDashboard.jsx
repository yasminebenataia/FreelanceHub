// FreelanceDashboard.jsx - Version Ultra Premium avec SVG exclusifs
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './FreelanceDashboard.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS PREMIUM COMPLETS ====================
const Icons = {
  // Navigation
  Dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  Projects: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      <path d="M12 11v6" />
      <path d="M9 14h6" />
    </svg>
  ),
  Proposals: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <polyline points="16 10 12 14 8 10" />
    </svg>
  ),
  Invitations: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M22 3v7" />
      <path d="M18.5 6.5h7" />
    </svg>
  ),
  Contracts: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  Messages: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Earnings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
  Profile: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),

  // Actions
  Logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Search: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Bell: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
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
  Menu: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  ),
  Close: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),

  // Statistiques
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  TrendingUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Star: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" strokeWidth="0">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),

  // Notifications
  CheckCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  AlertCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  InfoCircle: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="12" x2="12" y2="16" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),

  // Contrats
  FileText: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),

  // Badges
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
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

  // Loading
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  Sparkles: ({ animate = true }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
      {animate && <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="20s" repeatCount="indefinite"/>}
    </svg>
  ),
};

// ==================== COMPOSANTS ====================

const ParticleBackground = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 1,
    left: Math.random() * 100,
    duration: Math.random() * 25 + 10,
    delay: Math.random() * 15,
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

const StatCard = ({ icon: Icon, label, value, delta, trend, onClick }) => (
  <div className="fd-stat-card" onClick={onClick}>
    <div className="fd-stat-card__icon">
      <Icon />
    </div>
    <div className="fd-stat-card__content">
      <div className="fd-stat-card__value">{value}</div>
      <div className="fd-stat-card__label">{label}</div>
      {delta && (
        <div className={`fd-stat-card__delta fd-stat-card__delta--${trend === 'up' ? 'up' : 'down'}`}>
          {delta}
        </div>
      )}
    </div>
    <div className="fd-stat-card__progress">
      <div className="fd-stat-card__progress-bar" />
    </div>
  </div>
);

const NotificationItem = ({ notification, onMarkRead }) => {
  const getIcon = () => {
    switch(notification.type) {
      case 'success': return <Icons.CheckCircle />;
      case 'warning': return <Icons.AlertCircle />;
      case 'info': return <Icons.InfoCircle />;
      default: return <Icons.Bell />;
    }
  };

  return (
    <div className={`fd-notification-item ${!notification.isRead ? 'fd-notification-item--unread' : ''}`}>
      <div className="fd-notification-item__icon">{getIcon()}</div>
      <div className="fd-notification-item__content">
        <p className="fd-notification-item__text">{notification.message}</p>
        <span className="fd-notification-item__time">{notification.time}</span>
      </div>
      {!notification.isRead && (
        <button className="fd-notification-item__mark" onClick={() => onMarkRead(notification.id)}>
          <Icons.CheckCircle />
        </button>
      )}
    </div>
  );
};

const ProjectCard = ({ project, onApply }) => (
  <div className="fd-project-card">
    <div className="fd-project-card__header">
      <span className="fd-category">{project.category}</span>
      <span className="fd-budget">{project.budget}</span>
    </div>
    <h4 className="fd-project-card__title">{project.title}</h4>
    <p className="fd-project-card__desc">{project.description}</p>
    <div className="fd-project-card__skills">
      {project.skills.map((skill, i) => (
        <span key={i} className="fd-skill">{skill}</span>
      ))}
    </div>
    <div className="fd-project-card__footer">
      <div className="fd-project-card__client">
        <Icons.Users />
        <span>{project.client}</span>
      </div>
      <div className="fd-project-card__deadline">
        <Icons.Calendar />
        <span>{project.deadline}</span>
      </div>
      <button className="fd-btn-apply" onClick={() => onApply(project)}>
        Postuler
        <Icons.ArrowRight />
      </button>
    </div>
  </div>
);

const ActivityItem = ({ activity }) => (
  <div className="fd-activity-item">
    <div className={`fd-activity-item__icon fd-activity-item__icon--${activity.type}`}>
      {activity.type === 'success' && <Icons.CheckCircle />}
      {activity.type === 'project' && <Icons.Projects />}
      {activity.type === 'message' && <Icons.Messages />}
      {activity.type === 'payment' && <Icons.Earnings />}
    </div>
    <div className="fd-activity-item__content">
      <p className="fd-activity-item__text">{activity.text}</p>
      <span className="fd-activity-item__time">{activity.time}</span>
    </div>
  </div>
);

// Données mockées
const MOCK_STATS = [
  { icon: Icons.Briefcase, label: 'Projets en cours', value: '4', delta: '+1 ce mois', trend: 'up' },
  { icon: Icons.Proposals, label: 'Proposals envoyées', value: '12', delta: '3 en attente', trend: 'up' },
  { icon: Icons.Earnings, label: 'Revenus totaux', value: '18 500 DT', delta: '+3 200 DT', trend: 'up' },
  { icon: Icons.Star, label: 'Note moyenne', value: '4.98/5', delta: '24 avis', trend: 'up' },
];

const MOCK_NOTIFICATIONS = [
  { id: 1, type: 'success', message: 'Votre proposal a été acceptée par TechCorp !', time: 'Il y a 2 heures', isRead: false },
  { id: 2, type: 'project', message: 'Nouveau projet recommandé pour vous', time: 'Il y a 5 heures', isRead: false },
  { id: 3, type: 'message', message: 'Nouveau message de DataCorp', time: 'Hier', isRead: true },
  { id: 4, type: 'payment', message: 'Paiement de 2 800 DT reçu', time: 'Hier', isRead: true },
];

const MOCK_ACTIVITIES = [
  { type: 'success', text: 'Votre proposal a été acceptée', time: 'Il y a 2 heures' },
  { type: 'project', text: 'Nouveau projet recommandé', time: 'Il y a 5 heures' },
  { type: 'message', text: 'Message de TechVision', time: 'Hier' },
  { type: 'payment', text: 'Paiement reçu', time: 'Hier' },
];

const MOCK_PROJECTS = [
  {
    id: 1,
    title: 'Application E-commerce React',
    category: 'Développement Web',
    budget: '4 000 - 6 000 DT',
    description: 'Développement d\'une plateforme e-commerce complète avec React, Node.js et Stripe...',
    skills: ['React', 'Node.js', 'MongoDB', 'Stripe'],
    client: 'TechCorp',
    deadline: '15 jours restants'
  },
  {
    id: 2,
    title: 'Dashboard Analytics',
    category: 'Data Science',
    budget: '3 500 - 5 000 DT',
    description: 'Création d\'un dashboard interactif pour visualiser les données de vente...',
    skills: ['React', 'D3.js', 'Python', 'PostgreSQL'],
    client: 'DataCorp',
    deadline: '10 jours restants'
  },
  {
    id: 3,
    title: 'Application Mobile React Native',
    category: 'Mobile',
    budget: '5 000 - 8 000 DT',
    description: 'Développement d\'une application mobile cross-platform pour la livraison...',
    skills: ['React Native', 'Firebase', 'Redux', 'Node.js'],
    client: 'StartupXY',
    deadline: '20 jours restants'
  },
];

const MOCK_PAYMENTS = [
  { id: 1, project: 'React E-commerce App', client: 'TechCorp', amount: '2 000 DT', date: '20 Avr 2025', status: 'paid' },
  { id: 2, project: 'CRM Dashboard', client: 'TechVision', amount: '1 500 DT', date: 'En attente', status: 'pending' },
  { id: 3, project: 'Spring Boot API', client: 'DataCorp', amount: '3 000 DT', date: '10 Avr 2025', status: 'paid' },
];

export default function FreelanceDashboard() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState(localStorage.getItem('firstName') || 'Freelance');
  const [avatarUrl, setAvatarUrl] = useState(localStorage.getItem('photoUrl') || '');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [loading, setLoading] = useState(false);

  // États données
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [unreadCount, setUnreadCount] = useState(2);
  const [activities] = useState(MOCK_ACTIVITIES);
  const [projects] = useState(MOCK_PROJECTS);
  const [payments] = useState(MOCK_PAYMENTS);

  const navItems = [
    { id: 'dashboard', icon: Icons.Dashboard, label: 'Tableau de bord' },
    { id: 'projects', icon: Icons.Projects, label: 'Trouver des projets' },
    { id: 'proposals', icon: Icons.Proposals, label: 'Mes Proposals' },
    { id: 'invitations', icon: Icons.Invitations, label: 'Invitations' },
    { id: 'contracts', icon: Icons.Contracts, label: 'Mes Contrats' },
    { id: 'messages', icon: Icons.Messages, label: 'Messages' },
    { id: 'earnings', icon: Icons.Earnings, label: 'Revenus' },
    { id: 'profile', icon: Icons.Profile, label: 'Profil' },
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    setTimeout(() => setVisible(true), 100);

    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleMarkNotificationRead = (id) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, isRead: true } : n
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const filteredProjects = projects.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       p.skills.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchCategory = filterCategory === 'all' || p.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const categories = ['all', 'Développement Web', 'Data Science', 'Mobile', 'Design', 'Marketing'];

  return (
    <div className={`fd-dashboard ${visible ? 'fd-dashboard--visible' : ''}`}>
      <ParticleBackground />

      <div
        className="fd-cursor-follower"
        style={{ transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)` }}
      />

      {/* Sidebar */}
      <aside className={`fd-sidebar ${sidebarOpen ? '' : 'fd-sidebar--collapsed'}`}>
        <div className="fd-sidebar__header">
          <a href="/" className="fd-logo">
            <div className="fd-logo__icon">
              <Icons.Sparkles animate={true} />
            </div>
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
          {navItems.map(item => (
            <button
              key={item.id}
              className={`fd-nav-item ${activeTab === item.id ? 'fd-nav-item--active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="fd-nav-item__icon"><item.icon /></span>
              {sidebarOpen && <span className="fd-nav-item__label">{item.label}</span>}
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

      {/* Main Content */}
      <div className={`fd-main ${sidebarOpen ? '' : 'fd-main--expanded'}`}>
        {/* Header */}
        <header className="fd-header">
          <div className="fd-header__left">
            <button className="fd-mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Icons.Menu />
            </button>
            <div className="fd-search">
              <Icons.Search />
              <input
                type="text"
                placeholder="Rechercher un projet, une compétence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="fd-header__right">
            <div className="fd-notifications">
              <button
                className={`fd-notifications__bell ${notificationsOpen ? 'active' : ''}`}
                onClick={() => setNotificationsOpen(!notificationsOpen)}
              >
                <Icons.Bell />
                {unreadCount > 0 && <span className="fd-notifications__badge">{unreadCount}</span>}
              </button>

              {notificationsOpen && (
                <div className="fd-notifications__dropdown">
                  <div className="fd-notifications__header">
                    <h3>Notifications</h3>
                    <button onClick={() => setNotificationsOpen(false)}>
                      <Icons.Close />
                    </button>
                  </div>
                  <div className="fd-notifications__list">
                    {notifications.length === 0 ? (
                      <div className="fd-notifications__empty">
                        <Icons.Bell />
                        <p>Aucune notification</p>
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <NotificationItem
                          key={notif.id}
                          notification={notif}
                          onMarkRead={handleMarkNotificationRead}
                        />
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="fd-user">
              <div className="fd-user__avatar">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={firstName} />
                ) : (
                  <span>{firstName.charAt(0)}</span>
                )}
              </div>
              <div className="fd-user__info">
                <span className="fd-user__greeting">{getGreeting()},</span>
                <span className="fd-user__name">{firstName}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="fd-content">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="fd-tab">
              <div className="fd-welcome">
                <div>
                  <h1 className="fd-welcome__title">
                    Tableau de bord
                    <span className="fd-welcome__highlight"> {firstName}</span>
                  </h1>
                  <p className="fd-welcome__subtitle">
                    Voici un résumé de votre activité freelance
                  </p>
                </div>
                <button className="fd-btn-primary" onClick={() => setActiveTab('projects')}>
                  <Icons.Projects />
                  Trouver un projet
                  <Icons.ArrowRight />
                </button>
              </div>

              <div className="fd-stats-grid">
                {MOCK_STATS.map((stat, index) => (
                  <StatCard key={index} {...stat} />
                ))}
              </div>

              <div className="fd-grid-2">
                {/* Graphique des revenus */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h3 className="fd-card__title">
                      <Icons.TrendingUp />
                      Évolution des revenus
                    </h3>
                    <select className="fd-card__select">
                      <option>Cette année</option>
                      <option>Ce mois</option>
                    </select>
                  </div>
                  <div className="fd-chart">
                    {['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'].map((month, i) => (
                      <div key={i} className="fd-chart__bar">
                        <div
                          className="fd-chart__bar-fill"
                          style={{ height: `${Math.random() * 70 + 30}%` }}
                        >
                          <span className="fd-chart__tooltip">
                            {Math.floor(Math.random() * 5000 + 1000)} DT
                          </span>
                        </div>
                        <span className="fd-chart__label">{month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activité récente */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h3 className="fd-card__title">
                      <Icons.Bell />
                      Activité récente
                    </h3>
                    {unreadCount > 0 && (
                      <span className="fd-badge fd-badge--new">{unreadCount} nouvelle(s)</span>
                    )}
                  </div>
                  <div className="fd-activity-list">
                    {activities.map((activity, i) => (
                      <ActivityItem key={i} activity={activity} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="fd-grid-2">
                {/* Score de performance */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h3 className="fd-card__title">
                      <Icons.Award />
                      Performance globale
                    </h3>
                  </div>
                  <div className="fd-performance">
                    <div className="fd-performance__score">
                      <div className="fd-score-circle">
                        <svg viewBox="0 0 36 36">
                          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                          <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#d4af37" strokeWidth="3" strokeDasharray="92, 100" />
                          <text x="18" y="20.5" textAnchor="middle" fontSize="6" fill="#0a2540" fontWeight="bold">92</text>
                        </svg>
                        <span className="fd-score-label">Score Freelance</span>
                      </div>
                      <div className="fd-performance__stats">
                        <div className="fd-perf-item">
                          <span className="fd-perf-item__value">98%</span>
                          <span className="fd-perf-item__label">Taux réussite</span>
                        </div>
                        <div className="fd-perf-item">
                          <span className="fd-perf-item__value">2h</span>
                          <span className="fd-perf-item__label">Temps réponse</span>
                        </div>
                        <div className="fd-perf-item">
                          <span className="fd-perf-item__value">24</span>
                          <span className="fd-perf-item__label">Projets terminés</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Derniers paiements */}
                <div className="fd-card">
                  <div className="fd-card__header">
                    <h3 className="fd-card__title">
                      <Icons.Earnings />
                      Derniers paiements
                    </h3>
                    <button className="fd-link" onClick={() => setActiveTab('earnings')}>
                      Voir tout
                      <Icons.ArrowRight />
                    </button>
                  </div>
                  <div className="fd-payments-list">
                    {payments.slice(0, 3).map(payment => (
                      <div key={payment.id} className="fd-payment-item">
                        <div>
                          <h4 className="fd-payment-item__title">{payment.project}</h4>
                          <span className="fd-payment-item__client">{payment.client}</span>
                        </div>
                        <div className="fd-payment-item__right">
                          <span className="fd-payment-item__amount">{payment.amount}</span>
                          <span className={`fd-status fd-status--${payment.status}`}>
                            {payment.status === 'paid' ? 'Payé' : 'En attente'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Projets recommandés */}
              <div className="fd-card fd-card--full">
                <div className="fd-card__header">
                  <h3 className="fd-card__title">
                    <Icons.Sparkles animate={false} />
                    Projets recommandés
                    <span className="fd-ai-badge">IA Match</span>
                  </h3>
                  <button className="fd-link" onClick={() => setActiveTab('projects')}>
                    Voir tous les projets
                    <Icons.ArrowRight />
                  </button>
                </div>
                <div className="fd-projects-grid">
                  {projects.map(project => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onApply={() => setActiveTab('proposals')}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Projects Tab */}
          {activeTab === 'projects' && (
            <div className="fd-tab">
              <div className="fd-tab__header">
                <h1 className="fd-tab__title">Trouver des projets</h1>
                <p className="fd-tab__subtitle">Découvrez les missions qui correspondent à vos compétences</p>
              </div>

              <div className="fd-filters">
                <div className="fd-filter-group">
                  <span className="fd-filter-label">Catégories :</span>
                  <div className="fd-filter-chips">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        className={`fd-chip ${filterCategory === cat ? 'fd-chip--active' : ''}`}
                        onClick={() => setFilterCategory(cat)}
                      >
                        {cat === 'all' ? 'Tous' : cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="fd-projects-grid">
                {filteredProjects.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onApply={() => setActiveTab('proposals')}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Earnings Tab */}
          {activeTab === 'earnings' && (
            <div className="fd-tab">
              <div className="fd-tab__header">
                <h1 className="fd-tab__title">Revenus & Paiements</h1>
                <p className="fd-tab__subtitle">Suivez vos gains et vos paiements</p>
              </div>

              <div className="fd-earnings-summary">
                <div className="fd-earnings-card fd-earnings-card--total">
                  <div className="fd-earnings-card__icon">
                    <Icons.Earnings />
                  </div>
                  <div className="fd-earnings-card__value">18 500 DT</div>
                  <div className="fd-earnings-card__label">Total gagné</div>
                </div>
                <div className="fd-earnings-card fd-earnings-card--pending">
                  <div className="fd-earnings-card__icon">
                    <Icons.Clock />
                  </div>
                  <div className="fd-earnings-card__value">4 300 DT</div>
                  <div className="fd-earnings-card__label">En attente</div>
                </div>
                <div className="fd-earnings-card fd-earnings-card--paid">
                  <div className="fd-earnings-card__icon">
                    <Icons.CheckCircle />
                  </div>
                  <div className="fd-earnings-card__value">14 200 DT</div>
                  <div className="fd-earnings-card__label">Paiements reçus</div>
                </div>
              </div>

              <div className="fd-card fd-card--full">
                <div className="fd-card__header">
                  <h3 className="fd-card__title">Historique des paiements</h3>
                </div>
                <table className="fd-table">
                  <thead>
                    <tr>
                      <th>Projet</th>
                      <th>Client</th>
                      <th>Montant</th>
                      <th>Date</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(payment => (
                      <tr key={payment.id}>
                        <td className="fd-table__title">{payment.project}</td>
                        <td>{payment.client}</td>
                        <td className="fd-table__bold">{payment.amount}</td>
                        <td>{payment.date}</td>
                        <td>
                          <span className={`fd-status fd-status--${payment.status}`}>
                            {payment.status === 'paid' ? 'Payé' : 'En attente'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Autres tabs avec état vide stylisé */}
          {['proposals', 'invitations', 'contracts', 'messages', 'profile'].includes(activeTab) && (
            <div className="fd-tab">
              <div className="fd-tab__header">
                <h1 className="fd-tab__title">
                  {navItems.find(i => i.id === activeTab)?.label}
                </h1>
                <p className="fd-tab__subtitle">
                  Cette section sera bientôt disponible
                </p>
              </div>
              <div className="fd-empty-state">
                <Icons.Sparkles animate={true} />
                <h3>Fonctionnalité à venir</h3>
                <p>Nous travaillons activement sur cette section</p>
                <button className="fd-btn-primary" onClick={() => setActiveTab('dashboard')}>
                  Retour au Dashboard
                  <Icons.ArrowRight />
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}