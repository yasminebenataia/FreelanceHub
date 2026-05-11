// ClientDashboard.jsx - Version complète avec PostProjectTab intégré (SVG uniquement)
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './ClientDashboard.css';
import ClientProfilePage from './ClientProfile';
import CandidaturesTab from './CandidaturesTab';
import FreelancerSearchTab from './FreelancerSearchTab';
import MessagesTab from './MessagesTab';
import ReviewsTab from './components/ReviewsTab';
import PaymentModal from './components/PaymentModal';
import PostProjectTab from './PostProjectTab';
import ContractsTab from './ContractsTab';
import ClientProjectsTab from './components/ClientProjectsTab';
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
  NewProject: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Projects: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      <path d="M12 11v6" />
      <path d="M9 14h6" />
    </svg>
  ),
  Candidatures: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <polyline points="16 10 12 14 8 10" />
    </svg>
  ),
  Freelancers: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Messages: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Payments: () => (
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
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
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
  Contract: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Rating: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  ),
  Contract: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Wallet: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 6.5h-4a4 4 0 0 0 0 8h4" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <circle cx="17" cy="12" r="1" fill="currentColor" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Info: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="12" x2="12" y2="16" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Bot: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M12 3v5" />
      <circle cx="12" cy="3" r="1" />
      <circle cx="8.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <path d="M8 18h8" />
    </svg>
  ),
  Lightbulb: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 21h6M12 3a6 6 0 0 1 6 6c0 2.5-1.5 4.5-3 6H9c-1.5-1.5-3-3.5-3-6a6 6 0 0 1 6-6z" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  Payment: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
      <circle cx="17" cy="15" r="1" fill="currentColor" />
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
    <div className="cd-particles">
      {particles.map(p => (
        <div
          key={p.id}
          className="cd-particle"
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

// ==================== CONSTANTES ====================
const STATUS_STYLES = {
  'EN_COURS': { bg: '#dbeafe', color: '#1a56db', label: 'En cours' },
  'EN_REVUE': { bg: '#ede9fe', color: '#7c3aed', label: 'En revue' },
  'OUVERT': { bg: '#dcfce7', color: '#16a34a', label: 'Ouvert' },
  'TERMINE': { bg: '#f1f5f9', color: '#64748b', label: 'Terminé' },
  'COMPLETED': { bg: '#dcfce7', color: '#16a34a', label: 'Terminé' },
};

function getTimeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'À l\'instant';
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
  return `Il y a ${Math.floor(diff / 86400)} jour(s)`;
}

export default function ClientDashboard() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId') || localStorage.getItem('user_id') || localStorage.getItem('id');
  const token = localStorage.getItem('token');

  // États utilisateur
  const [firstName, setFirstName] = useState(localStorage.getItem('firstName') || 'Client');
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
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  // États données
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loadingProj, setLoadingProj] = useState(false);
  const [projError, setProjError] = useState('');
  const [aiFreelancers, setAiFreelancers] = useState([]);
  const [loadingAiFreelancers, setLoadingAiFreelancers] = useState(true);
  const [activeContracts, setActiveContracts] = useState([]);
  const [loadingContracts, setLoadingContracts] = useState(false);
  const [freelanceScores, setFreelanceScores] = useState({});
  const [paidContracts, setPaidContracts] = useState({});

  // États pour PaymentModal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);

  // Stats
  const [stats, setStats] = useState({
    activeProjects: 0,
    totalBudget: 0,
    completedProjects: 0,
    candidatesCount: 0
  });

  // ==================== CHARGEMENT DES DONNÉES ====================

  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 3000);
  };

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

  const fetchProjects = useCallback(async () => {
    if (!userId || !token) return;
    setLoadingProj(true);
    setProjError('');
    try {
      const res = await fetch(`${API_URL}/api/projects/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);

      const active = data.filter(p => p.status !== 'TERMINE' && p.status !== 'COMPLETED');
      const completed = data.filter(p => p.status === 'TERMINE' || p.status === 'COMPLETED');
      const totalBudget = data.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
      const totalCandidates = data.reduce((sum, p) => sum + (p.candidatesCount || 0), 0);

      setStats({
        activeProjects: active.length,
        totalBudget: totalBudget,
        completedProjects: completed.length,
        candidatesCount: totalCandidates
      });
    } catch {
      setProjError('Impossible de charger les projets.');
    } finally {
      setLoadingProj(false);
    }
  }, [userId, token]);

  const fetchActiveContracts = useCallback(async () => {
    if (!userId || userId === 'null' || userId === 'undefined' || !token) {
      setActiveContracts([]);
      setLoadingContracts(false);
      return;
    }
    setLoadingContracts(true);
    try {
      const res = await fetch(`${API_URL}/api/contracts/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const allContracts = Array.isArray(data) ? data : [];
      setActiveContracts(allContracts);
      const active = allContracts.filter(c => c.status === 'ACTIVE');

      const paidStatus = {};
      for (const contract of active) {
        try {
          const paymentRes = await fetch(`${API_URL}/api/payments/contract/${contract.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const paymentData = await paymentRes.json();
          paidStatus[contract.id] = paymentData.isPaid || false;
        } catch (err) {
          paidStatus[contract.id] = false;
        }
      }
      setPaidContracts(paidStatus);

      for (const contract of active) {
        if (contract.freelanceId && !freelanceScores[contract.freelanceId]) {
          try {
            const scoreRes = await fetch(`${API_URL}/api/freelance-score/${contract.freelanceId}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const scoreData = await scoreRes.json();
            setFreelanceScores(prev => ({ ...prev, [contract.freelanceId]: scoreData }));
          } catch (err) {
            console.error('Erreur chargement score freelance:', err);
          }
        }
      }
    } catch {
      setActiveContracts([]);
    } finally {
      setLoadingContracts(false);
    }
  }, [userId, token, freelanceScores]);

  const fetchAiRecommendations = useCallback(async () => {
    if (!userId || !token) return;
    setLoadingAiFreelancers(true);
    try {
      const res = await fetch(`${API_URL}/api/profile/freelancers/recommendations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const freelancers = Array.isArray(data) ? data : [];
      setAiFreelancers(freelancers);

      for (const f of freelancers.slice(0, 5)) {
        if (f.userId && !freelanceScores[f.userId]) {
          try {
            const scoreRes = await fetch(`${API_URL}/api/freelance-score/${f.userId}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const scoreData = await scoreRes.json();
            setFreelanceScores(prev => ({ ...prev, [f.userId]: scoreData }));
          } catch (err) {
            console.error('Erreur chargement score:', err);
          }
        }
      }
    } catch {
      setAiFreelancers([]);
    } finally {
      setLoadingAiFreelancers(false);
    }
  }, [userId, token, freelanceScores]);

  const refreshAllData = useCallback(() => {
    fetchNotifications();
    fetchProjects();
    fetchAiRecommendations();
    fetchActiveContracts();
  }, [fetchNotifications, fetchProjects, fetchAiRecommendations, fetchActiveContracts]);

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
    } catch { }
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

  const handleCompleteContract = async (contractId, freelanceId, projectTitle) => {
    if (!window.confirm(`Confirmez-vous la validation du projet "${projectTitle}" ?`)) return;
    try {
      const res = await fetch(`${API_URL}/api/contracts/${contractId}/complete-by-client`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast('Projet validé avec succès', 'success');
        refreshAllData();
      } else {
        showToast('Erreur lors de la validation', 'error');
      }
    } catch {
      showToast('Erreur réseau', 'error');
    }
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Supprimer ce projet ?')) return;
    try {
      await fetch(`${API_URL}/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setProjects(prev => prev.filter(p => p.id !== projectId));
      showToast('Projet supprimé', 'success');
      fetchProjects();
    } catch {
      showToast('Erreur lors de la suppression', 'error');
    }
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
    { id: 'post', icon: Icons.NewProject, label: 'Poster un projet' },
    { id: 'projects', icon: Icons.Projects, label: 'Mes projets', badge: stats.activeProjects },
    { id: 'candidates', icon: Icons.Candidatures, label: 'Candidatures', badge: stats.candidatesCount },
    { id: 'freelancers', icon: Icons.Freelancers, label: 'Freelances' },
    { id: 'messages', icon: Icons.Messages, label: 'Messages', badge: unreadCount },
    { id: 'contracts', icon: Icons.Contract, label: 'Contrats', badge: activeContracts.length },
    { id: 'payments', icon: Icons.Payments, label: 'Paiements' },
    { id: 'reviews', icon: Icons.Rating, label: 'Évaluations' },
    { id: 'profile', icon: Icons.Profile, label: 'Profil' },
  ];

  const filteredProjects = projects.filter(p =>
    p.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const recentProjects = filteredProjects.slice(0, 4);

  return (
    <div className={`cd-dashboard ${visible ? 'cd-dashboard--visible' : ''}`}>
      <ParticleBackground />

      {/* Toast notification */}
      {toastMessage && (
        <div className={`cd-toast cd-toast--${toastType}`}>
          {toastType === 'success' ? <Icons.Check /> : <Icons.AlertCircle />}
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="cd-cursor-follower" style={{ transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)` }} />

      {/* SIDEBAR */}
      <aside className={`cd-sidebar ${sidebarOpen ? '' : 'cd-sidebar--collapsed'}`}>
        <div className="cd-sidebar__header">
          <a href="/" className="cd-logo">
            <div className="cd-logo__icon"><Icons.Sparkles /></div>
            {sidebarOpen && (
              <>
                <span className="cd-logo__main">Freelance</span>
                <span className="cd-logo__accent">Hub</span>
              </>
            )}
          </a>
          <button className="cd-sidebar__toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <Icons.ArrowLeft /> : <Icons.ArrowRight />}
          </button>
        </div>

        <nav className="cd-sidebar__nav">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`cd-nav-item ${activeTab === item.id ? 'cd-nav-item--active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className="cd-nav-item__icon"><item.icon /></span>
              {sidebarOpen && (
                <>
                  <span className="cd-nav-item__label">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="cd-nav-badge">{item.badge > 9 ? '9+' : item.badge}</span>
                  )}
                </>
              )}
            </button>
          ))}
        </nav>

        <div className="cd-sidebar__footer">
          <button className="cd-nav-item cd-nav-item--logout" onClick={handleLogout}>
            <span className="cd-nav-item__icon"><Icons.Logout /></span>
            {sidebarOpen && <span className="cd-nav-item__label">Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className={`cd-main ${sidebarOpen ? '' : 'cd-main--expanded'}`}>

        {/* HEADER */}
        <header className="cd-header">
          <div className="cd-header__left">
            <button className="cd-mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Icons.Menu />
            </button>
            <div className="cd-search">
              <Icons.Search />
              <input
                type="text"
                placeholder="Rechercher un projet..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="cd-header__right">
            <div className="cd-notifications">
              <button className={`cd-notifications__bell ${notifOpen ? 'active' : ''}`} onClick={handleOpenNotifications}>
                <Icons.Bell />
                {unreadCount > 0 && <span className="cd-notifications__badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="cd-notifications__dropdown">
                  <div className="cd-notifications__header">
                    <h3>Notifications</h3>
                    <button onClick={() => setNotifOpen(false)}><Icons.Close /></button>
                  </div>
                  <div className="cd-notifications__list">
                    {loadingNotifs ? (
                      <div className="cd-notifications__empty"><Icons.Loading /><p>Chargement...</p></div>
                    ) : notifications.length === 0 ? (
                      <div className="cd-notifications__empty"><Icons.Bell /><p>Aucune notification</p></div>
                    ) : (
                      notifications.slice(0, 8).map(n => (
                        <div key={n.id} className={`cd-notification-item ${!n.isRead ? 'cd-notification-item--unread' : ''}`}>
                          <div className="cd-notification-item__icon">
                            {n.type === 'SUCCESS' ? <Icons.CheckCircle /> :
                              n.type === 'WARNING' ? <Icons.AlertCircle /> : <Icons.Bell />}
                          </div>
                          <div className="cd-notification-item__content">
                            <p className="cd-notification-item__text">{n.message}</p>
                            <span className="cd-notification-item__time">
                              {getTimeAgo(n.createdAt)}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="cd-user">
              <div className="cd-user__avatar" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('profile')}>
                {avatarUrl ? (
                  <img key={avatarVersion} src={avatarUrl} alt={firstName} />
                ) : (
                  <span>{firstName.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="cd-user__info">
                <span className="cd-user__greeting">{getGreeting()},</span>
                <span className="cd-user__name">{firstName}</span>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <main className="cd-content">

          {/* Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="cd-tab">
              <div className="cd-welcome">
                <div>
                  <h1 className="cd-welcome__title">
                    Tableau de bord
                    <span className="cd-welcome__highlight"> {firstName}</span>
                  </h1>
                  <p className="cd-welcome__subtitle">Résumé de votre activité client</p>
                </div>
                <button className="cd-btn-primary" onClick={() => setActiveTab('post')}>
                  <Icons.NewProject /> Nouveau projet <Icons.ArrowRight />
                </button>
              </div>

              <div className="cd-stats-grid">
                <div className="cd-stat-card">
                  <div className="cd-stat-card__icon"><Icons.Briefcase /></div>
                  <div className="cd-stat-card__value">{stats.activeProjects}</div>
                  <div className="cd-stat-card__label">Projets actifs</div>
                </div>
                <div className="cd-stat-card">
                  <div className="cd-stat-card__icon"><Icons.Candidatures /></div>
                  <div className="cd-stat-card__value">{stats.candidatesCount}</div>
                  <div className="cd-stat-card__label">Candidatures reçues</div>
                </div>
                <div className="cd-stat-card">
                  <div className="cd-stat-card__icon"><Icons.Payments /></div>
                  <div className="cd-stat-card__value">{stats.totalBudget.toLocaleString('fr-FR')} DT</div>
                  <div className="cd-stat-card__label">Budget total</div>
                </div>
                <div className="cd-stat-card">
                  <div className="cd-stat-card__icon"><Icons.Star /></div>
                  <div className="cd-stat-card__value">{stats.completedProjects}</div>
                  <div className="cd-stat-card__label">Projets terminés</div>
                </div>
              </div>

              <div className="cd-grid-2">
                {/* Projets récents */}
                <div className="cd-card">
                  <div className="cd-card__header">
                    <h3 className="cd-card__title"><Icons.Projects /> Mes projets récents</h3>
                    <button className="cd-link" onClick={() => setActiveTab('projects')}>Voir tout <Icons.ArrowRight /></button>
                  </div>
                  {loadingProj ? (
                    <div className="cd-loading"><div className="cd-spinner" /></div>
                  ) : projError ? (
                    <div className="cd-error-msg">{projError}</div>
                  ) : recentProjects.length === 0 ? (
                    <div className="cd-empty-state">
                      <p>Aucun projet pour l'instant</p>
                      <button className="cd-btn-sm" onClick={() => setActiveTab('post')}>Créer mon premier projet</button>
                    </div>
                  ) : (
                    <div className="cd-projects-list">
                      {recentProjects.map(p => {
                        const s = STATUS_STYLES[p.status] || STATUS_STYLES['OUVERT'];
                        return (
                          <div key={p.id} className="cd-project-item">
                            <div className="cd-project-item__info">
                              <div className="cd-project-item__title">{p.title}</div>
                              <div className="cd-project-item__meta">{p.category} · {p.budget} DT</div>
                            </div>
                            <span className="cd-status-badge" style={{ background: s.bg, color: s.color }}>{s.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Activité récente */}
                <div className="cd-card">
                  <div className="cd-card__header">
                    <h3 className="cd-card__title"><Icons.Bell /> Activité récente</h3>
                    {unreadCount > 0 && (
                      <span className="cd-badge-new">{unreadCount} nouvelle(s)</span>
                    )}
                  </div>
                  <div className="cd-activity-list">
                    {notifications.length === 0 ? (
                      <div className="cd-empty-state"><p>Aucune activité</p></div>
                    ) : (
                      notifications.slice(0, 5).map(n => (
                        <div key={n.id} className={`cd-activity-item ${!n.isRead ? 'cd-activity-item--unread' : ''}`}>
                          <div className="cd-activity-item__icon">
                            {n.type === 'SUCCESS' ? <Icons.CheckCircle /> :
                              n.type === 'WARNING' ? <Icons.AlertCircle /> : <Icons.Bell />}
                          </div>
                          <div className="cd-activity-item__content">
                            <p className="cd-activity-item__text">{n.message}</p>
                            <span className="cd-activity-item__time">{getTimeAgo(n.createdAt)}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Contrats actifs */}
              <div className="cd-card cd-card--full">
                <div className="cd-card__header">
                  <h3 className="cd-card__title">
                    <Icons.Contract /> Projets en cours
                  </h3>
                  <button className="cd-link" onClick={() => setActiveTab('messages')}>
                    Voir les messages <Icons.ArrowRight />
                  </button>
                </div>
                {loadingContracts ? (
                  <div className="cd-loading"><div className="cd-spinner" /></div>
                ) : activeContracts.length === 0 ? (
                  <div className="cd-empty-state">
                    <p>Aucun contrat actif pour le moment</p>
                    <button className="cd-btn-sm" onClick={() => setActiveTab('candidates')}>
                      Voir les candidatures
                    </button>
                  </div>
                ) : (
                  <div className="cd-contracts-grid">
                    {activeContracts.map(contract => {
                      const score = freelanceScores[contract.freelanceId];
                      const isCompleted = (contract.completionPercentage || 0) >= 100;
                      const isWaitingClientValidation = contract.isCompletedByFreelance && !contract.isClientValidated;

                      return (
                        <div key={contract.id} className="cd-contract-card">
                          <div className="cd-contract-card__header">
                            <span className="cd-status-badge cd-status-badge--active">En cours</span>
                            <span className="cd-contract-card__price">{contract.price} DT</span>
                          </div>

                          <h4 className="cd-contract-card__title">{contract.projectTitle}</h4>
                          <p className="cd-contract-card__category">{contract.projectCategory}</p>

                          <div className="cd-contract-card__freelance">
                            <div className="cd-contract-card__freelance-avatar">
                              {contract.freelanceName?.charAt(0) || 'F'}
                            </div>
                            <div className="cd-contract-card__freelance-info">
                              <div className="cd-contract-card__freelance-name">{contract.freelanceName}</div>
                              {score && (
                                <div className="cd-contract-card__freelance-score">
                                  <Icons.Rating />
                                  <span>Score: {score.score}/100</span>
                                  <span className={`cd-score-level cd-score-level--${score.level?.toLowerCase()}`}>
                                    {score.level || 'Beginner'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="cd-contract-card__progress">
                            <div className="cd-contract-card__progress-label">
                              <span>Progression</span>
                              <span className="cd-contract-card__progress-percent">
                                {contract.completionPercentage || 0}%
                              </span>
                            </div>
                            <div className="cd-contract-card__progress-bar">
                              <div
                                className="cd-contract-card__progress-fill"
                                style={{ width: `${contract.completionPercentage || 0}%` }}
                              />
                            </div>
                          </div>

                          {isCompleted && contract.isCompletedByFreelance && !contract.isClientValidated && (
                            <div className="cd-contract-card__waiting-validation">
                              <Icons.Info />
                              <span>Le freelance a marqué ce projet comme terminé. Veuillez valider la clôture.</span>
                            </div>
                          )}

                          {contract.isClientValidated && (
                            <div className="cd-contract-card__validated">
                              <Icons.CheckCircle />
                              <span>Projet validé par vos soins</span>
                            </div>
                          )}

                          <div className="cd-contract-card__footer">
                            <button
                              className="cd-btn-sm"
                              onClick={() => setActiveTab('messages')}
                            >
                              <Icons.Messages />
                              Contacter
                            </button>
                            {isCompleted && contract.isCompletedByFreelance && !contract.isClientValidated && (
                              <button
                                className="cd-btn-primary cd-btn-primary--green"
                                onClick={() => handleCompleteContract(contract.id, contract.freelanceId, contract.projectTitle)}
                              >
                                <Icons.Check />
                                Valider le projet
                              </button>
                            )}
                            {isCompleted && contract.isClientValidated && (
                              <span className="cd-completion-badge-validated">
                                <Icons.CheckCircle />
                                Projet validé
                              </span>
                            )}
                            {isCompleted && !contract.isCompletedByFreelance && (
                              <span className="cd-completion-badge-waiting">
                                <Icons.Clock />
                                En attente de validation freelance
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Top freelances et projets terminés */}
              <div className="cd-grid-2">
                <div className="cd-card">
                  <div className="cd-card__header">
                    <h3 className="cd-card__title">
                      <Icons.Rating /> Top freelances
                    </h3>
                  </div>
                  {loadingAiFreelancers ? (
                    <div className="cd-loading"><div className="cd-spinner" /></div>
                  ) : aiFreelancers.length === 0 ? (
                    <div className="cd-empty-state">
                      <p>Aucun freelance recommandé pour le moment</p>
                    </div>
                  ) : (
                    <div className="cd-top-freelancers">
                      {aiFreelancers.slice(0, 5).map((f, index) => {
                        const score = freelanceScores[f.userId] || { score: 85, level: 'Intermediate' };
                        return (
                          <div key={f.id} className="cd-top-freelancer">
                            <div className="cd-top-freelancer__rank">#{index + 1}</div>
                            <div className="cd-top-freelancer__avatar">
                              {f.photoUrl ? (
                                <img src={`${API_URL}${f.photoUrl}`} alt={f.firstName} />
                              ) : (
                                <span>{f.firstName?.charAt(0)}{f.lastName?.charAt(0)}</span>
                              )}
                            </div>
                            <div className="cd-top-freelancer__info">
                              <div className="cd-top-freelancer__name">{f.firstName} {f.lastName}</div>
                              <div className="cd-top-freelancer__domain">{f.mainDomain || 'Freelance'}</div>
                            </div>
                            <div className="cd-top-freelancer__score">
                              <span className="cd-score-value">{score.score}</span>
                              <span className="cd-score-label">score</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="cd-card">
                  <div className="cd-card__header">
                    <h3 className="cd-card__title">
                      <Icons.CheckCircle /> Projets terminés
                    </h3>
                  </div>
                  {stats.completedProjects === 0 ? (
                    <div className="cd-empty-state">
                      <p>Aucun projet terminé</p>
                    </div>
                  ) : (
                    <div className="cd-completed-projects">
                      {projects
                        .filter(p => p.status === 'TERMINE' || p.status === 'COMPLETED')
                        .slice(0, 5)
                        .map(p => (
                          <div key={p.id} className="cd-completed-project">
                            <div className="cd-completed-project__title">{p.title}</div>
                            <div className="cd-completed-project__meta">
                              <span>{p.budget} DT</span>
                              <span className="cd-completed-project__date">
                                {p.updatedAt || p.createdAt
                                  ? new Date(p.updatedAt || p.createdAt).toLocaleDateString('fr-FR')
                                  : 'Récemment'}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Freelances recommandés */}
              <div className="cd-card cd-card--full">
                <div className="cd-card__header">
                  <h3 className="cd-card__title"><Icons.Freelancers /> Freelances recommandés</h3>
                  <button className="cd-link" onClick={() => setActiveTab('freelancers')}>Voir tout <Icons.ArrowRight /></button>
                </div>
                {loadingAiFreelancers ? (
                  <div className="cd-loading"><div className="cd-spinner" /><span>L'IA analyse vos besoins...</span></div>
                ) : aiFreelancers.length === 0 ? (
                  <div className="cd-empty-state">
                    <p>Postez un projet pour voir des recommandations personnalisées</p>
                  </div>
                ) : (
                  <div className="cd-freelancers-grid">
                    {aiFreelancers.slice(0, 3).map(f => {
                      const score = freelanceScores[f.userId];
                      return (
                        <div key={f.id} className="cd-freelancer-card">
                          <div className="cd-freelancer-card__avatar">
                            {f.photoUrl ? (
                              <img src={`${API_URL}${f.photoUrl}`} alt={f.firstName} />
                            ) : (
                              <span>{f.firstName?.charAt(0)}{f.lastName?.charAt(0)}</span>
                            )}
                          </div>
                          <div className="cd-freelancer-card__info">
                            <div className="cd-freelancer-card__name">{f.firstName} {f.lastName}</div>
                            <div className="cd-freelancer-card__role">{f.mainDomain || 'Freelance'}</div>
                            {score && (
                              <div className="cd-freelancer-card__score">
                                <Icons.Star />
                                <span>Score {score.score}/100</span>
                              </div>
                            )}
                            <div className="cd-freelancer-card__skills">
                              {(f.skills || []).slice(0, 2).map(s => (
                                <span key={s} className="cd-skill-tag">{s}</span>
                              ))}
                              {(f.skills || []).length > 2 && (
                                <span className="cd-skill-tag">+{f.skills.length - 2}</span>
                              )}
                            </div>
                            <div className="cd-freelancer-card__rate">{f.tjm} DT/j</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Poster un projet - VERSION AMÉLIORÉE AVEC POSTPROJECTTAB */}
          {activeTab === 'post' && (
            <PostProjectTab
              onSuccess={() => {
                setActiveTab('projects');
                fetchProjects();
                fetchActiveContracts();
                showToast('✅ Projet publié avec succès !', 'success');
              }}
              navigate={navigate}
            />
          )}

          {/* Mes projets */}
          {activeTab === 'projects' && (
            <div className="cd-tab">
              <div className="cd-welcome">
                <div>
                  <h1 className="cd-welcome__title">Mes projets</h1>
                  <p className="cd-welcome__subtitle">{filteredProjects.length} projet(s) trouvé(s)</p>
                </div>
                <button className="cd-btn-primary" onClick={() => setActiveTab('post')}>
                  <Icons.NewProject /> Nouveau projet
                </button>
              </div>

              {loadingProj ? (
                <div className="cd-loading cd-loading--center"><div className="cd-spinner" /></div>
              ) : projError ? (
                <div className="cd-card"><div className="cd-error-msg">{projError}</div></div>
              ) : filteredProjects.length === 0 ? (
                <div className="cd-card cd-card--empty">
                  <div className="cd-empty-state">
                    <div className="cd-empty-state__icon"><Icons.Inbox /></div>
                    <h3>Aucun projet</h3>
                    <p>Publiez votre premier projet pour trouver des talents</p>
                    <button className="cd-btn-primary" onClick={() => setActiveTab('post')}>Créer un projet</button>
                  </div>
                </div>
              ) : (
                <div className="cd-card cd-card--full">
                  <div className="cd-table-container">
                    <table className="cd-table">
                      <thead>
                        <tr>
                          <th>Projet</th><th>Catégorie</th><th>Budget</th><th>Statut</th><th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProjects.map(p => {
                          const s = STATUS_STYLES[p.status] || STATUS_STYLES['OUVERT'];
                          return (
                            <tr key={p.id}>
                              <td className="cd-table__title">{p.title}</td>
                              <td><span className="cd-category-tag">{p.category}</span></td>
                              <td className="cd-table__bold">{p.budget} DT</td>
                              <td><span className="cd-status-badge" style={{ background: s.bg, color: s.color }}>{s.label}</span></td>
                              <td>
                                <div className="cd-table-actions">
                                  <button className="cd-btn-sm" onClick={() => setActiveTab('candidates')}>Voir candidatures</button>
                                  <button className="cd-btn-sm cd-btn-sm--red" onClick={() => handleDelete(p.id)}>Supprimer</button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Candidatures */}
          {activeTab === 'candidates' && <CandidaturesTab />}

          {/* Freelances */}
          {activeTab === 'freelancers' && <FreelancerSearchTab />}

          {/* Messages */}
          {activeTab === 'messages' && <MessagesTab />}

          {/* Contrats */}
          {activeTab === 'contracts' && (
            <ContractsTab />
          )}

          {/* Paiements */}
          {activeTab === 'payments' && (
            <div className="cd-tab">
              <div className="cd-welcome">
                <div>
                  <h1 className="cd-welcome__title">Paiements</h1>
                  <p className="cd-welcome__subtitle">Gérez vos transactions et contrats en attente de paiement</p>
                </div>
              </div>

              {loadingContracts ? (
                <div className="cd-loading cd-loading--center"><div className="cd-spinner" /></div>
              ) : activeContracts.length === 0 ? (
                <div className="cd-card cd-card--empty">
                  <div className="cd-empty-state">
                    <div className="cd-empty-state__icon"><Icons.Wallet /></div>
                    <h3>Aucun contrat en attente de paiement</h3>
                    <p>Les contrats actifs apparaîtront ici pour effectuer vos paiements</p>
                  </div>
                </div>
              ) : (
                <div className="cd-contracts-grid">
                  {activeContracts.map(contract => {
                    const isPaid = paidContracts[contract.id] || false;
                    return (
                      <div key={contract.id} className={`cd-contract-card ${isPaid ? 'cd-contract-card--paid' : ''}`}>
                        <div className="cd-contract-card__header">
                          <span className="cd-status-badge cd-status-badge--active">En cours</span>
                          <span className="cd-contract-card__price">{contract.price} DT</span>
                        </div>
                        <h4 className="cd-contract-card__title">{contract.projectTitle}</h4>
                        <p className="cd-contract-card__freelance">Freelance: {contract.freelanceName}</p>

                        {isPaid && (
                          <div className="cd-contract-card__paid-badge">
                            <Icons.CheckCircle />
                            <span>Payé</span>
                          </div>
                        )}

                        <div className="cd-contract-card__footer">
                          {isPaid ? (
                            <button className="cd-btn-sm cd-btn-sm--success" disabled>
                              <Icons.CheckCircle />
                              Paiement effectué
                            </button>
                          ) : (
                            <button
                              className="cd-btn-primary"
                              onClick={() => {
                                setSelectedContract(contract);
                                setShowPaymentModal(true);
                              }}
                            >
                              <Icons.Payment /> Payer {contract.price} DT
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Évaluations */}
          {activeTab === 'reviews' && <ReviewsTab />}

          {/* Profile */}
          {activeTab === 'profile' && (
            <ClientProfilePage
              onBack={() => setActiveTab('dashboard')}
              onPhotoUpdate={handlePhotoUpdate}
              onNameUpdate={handleNameUpdate}
            />
          )}

        </main>
      </div>

      {/* PaymentModal */}
      {showPaymentModal && selectedContract && (
        <PaymentModal
          contractId={selectedContract.id}
          amount={selectedContract.price}
          clientId={Number(userId)}
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedContract(null);
          }}
          onSuccess={(result) => {
            setShowPaymentModal(false);
            setSelectedContract(null);
            showToast(`✅ Paiement de ${selectedContract.price.toLocaleString('fr-FR')} DT effectué avec succès !`, 'success');
            setPaidContracts(prev => ({ ...prev, [selectedContract.id]: true }));
            fetchActiveContracts();
            fetchProjects();
          }}
        />
      )}
    </div>
  );
}