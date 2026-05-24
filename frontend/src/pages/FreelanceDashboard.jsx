// FreelanceDashboard.jsx - Version ULTIME 2026
// Fonctionnalités: Dark Mode, Toast System, Confetti, Keyboard Shortcuts, FAB, PWA

import React, {
  useState, useEffect, useCallback, useRef, useMemo,
  lazy, Suspense, createContext, useContext, memo
} from 'react';
import { useNavigate } from 'react-router-dom';
import './FreelanceDashboard.css';

// ==================== LAZY LOADING ====================
const ProjectSearchTab = lazy(() => import('./ProjectSearchTab'));
const ActiveProjectsTab = lazy(() => import('./components/ActiveProjectsTab'));
const ProposalsTab = lazy(() => import('./components/proposals/ProposalsTab'));
const InvitationsTab = lazy(() => import('./components/invitations/InvitationsTab'));
const ContractsTab = lazy(() => import('./ContractsTab'));
const MessagesTab = lazy(() => import('./MessagesTab'));
const EarningsTab = lazy(() => import('./components/earnings/EarningsTab'));
const ReviewsTabFreelance = lazy(() => import('./components/ReviewsTabFreelance'));
const AiCoachTab = lazy(() => import('./AiCoachTab'));
const FreelanceProfilePage = lazy(() => import('./FreelanceProfile'));

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== CONTEXTS ====================
const DashboardContext = createContext(null);
const ThemeContext = createContext(null);
const ToastContext = createContext(null);

export const useDashboard = () => useContext(DashboardContext);
export const useTheme = () => useContext(ThemeContext);
export const useToast = () => useContext(ToastContext);

// ==================== SVG ICONS ====================
const IconWrapper = memo(({ children, className, strokeWidth = "1.5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={className}>
    {children}
  </svg>
));

const Icons = {
  Dashboard: memo(() => (
    <IconWrapper>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </IconWrapper>
  )),
  Projects: memo(() => (
    <IconWrapper>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      <path d="M12 11v6" /><path d="M9 14h6" />
    </IconWrapper>
  )),
  ProjectsActive: memo(() => (
    <IconWrapper>
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      <polyline points="12 11 12 14 15 14" />
    </IconWrapper>
  )),
  Proposals: memo(() => (
    <IconWrapper>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <polyline points="16 10 12 14 8 10" />
    </IconWrapper>
  )),
  Invitations: memo(() => (
    <IconWrapper>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      <path d="M22 3v7" /><path d="M18.5 6.5h7" />
    </IconWrapper>
  )),
  Contracts: memo(() => (
    <IconWrapper>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </IconWrapper>
  )),
  Messages: memo(() => (
    <IconWrapper>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </IconWrapper>
  )),
  Earnings: memo(() => (
    <IconWrapper>
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </IconWrapper>
  )),
  Profile: memo(() => (
    <IconWrapper>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </IconWrapper>
  )),
  Logout: memo(() => (
    <IconWrapper>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </IconWrapper>
  )),
  Search: memo(() => (
    <IconWrapper>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </IconWrapper>
  )),
  Bell: memo(() => (
    <IconWrapper>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </IconWrapper>
  )),
  ArrowRight: memo(() => (
    <IconWrapper strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </IconWrapper>
  )),
  ArrowLeft: memo(() => (
    <IconWrapper strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </IconWrapper>
  )),
  Menu: memo(() => (
    <IconWrapper>
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </IconWrapper>
  )),
  Close: memo(() => (
    <IconWrapper>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </IconWrapper>
  )),
  Briefcase: memo(() => (
    <IconWrapper>
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </IconWrapper>
  )),
  Star: memo(() => (
    <IconWrapper>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </IconWrapper>
  )),
  CheckCircle: memo(() => (
    <IconWrapper>
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </IconWrapper>
  )),
  AlertCircle: memo(() => (
    <IconWrapper>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </IconWrapper>
  )),
  Award: memo(() => (
    <IconWrapper>
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </IconWrapper>
  )),
  Users: memo(() => (
    <IconWrapper>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </IconWrapper>
  )),
  Clock: memo(() => (
    <IconWrapper>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </IconWrapper>
  )),
  Calendar: memo(() => (
    <IconWrapper>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </IconWrapper>
  )),
  Sparkles: memo(() => (
    <IconWrapper>
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </IconWrapper>
  )),
  Loading: memo(() => (
    <IconWrapper strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </IconWrapper>
  )),
  TrendingUp: memo(() => (
    <IconWrapper>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </IconWrapper>
  )),
  Bot: memo(() => (
    <IconWrapper>
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M12 3v5" /><circle cx="12" cy="3" r="1" />
      <circle cx="8.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <path d="M8 18h8" />
    </IconWrapper>
  )),
  // NOUVEAUX ICONES
  Sun: memo(() => (
    <IconWrapper>
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </IconWrapper>
  )),
  Moon: memo(() => (
    <IconWrapper>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </IconWrapper>
  )),
  Plus: memo(() => (
    <IconWrapper>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </IconWrapper>
  )),
  FileText: memo(() => (
    <IconWrapper>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </IconWrapper>
  )),
  Zap: memo(() => (
    <IconWrapper>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </IconWrapper>
  )),
  Command: memo(() => (
    <IconWrapper>
      <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
    </IconWrapper>
  )),
  Download: memo(() => (
    <IconWrapper>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </IconWrapper>
  )),
  Smartphone: memo(() => (
    <IconWrapper>
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
      <line x1="12" y1="18" x2="12.01" y2="18" />
    </IconWrapper>
  )),
  X: memo(() => (
    <IconWrapper>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </IconWrapper>
  )),
};

// ==================== NOUVEAU: SYSTEME DE TOAST ====================
const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, options = {}) => {
    const id = Date.now() + Math.random();
    const toast = {
      id,
      message,
      type: options.type || 'info',
      title: options.title || '',
      duration: options.duration || 5000,
      ...options
    };
    setToasts(prev => [...prev, toast]);

    if (toast.duration > 0) {
      setTimeout(() => removeToast(id), toast.duration);
    }
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((message, options) => addToast(message, options), [addToast]);
  toast.success = (message, options) => addToast(message, { ...options, type: 'success' });
  toast.error = (message, options) => addToast(message, { ...options, type: 'error' });
  toast.warning = (message, options) => addToast(message, { ...options, type: 'warning' });
  toast.info = (message, options) => addToast(message, { ...options, type: 'info' });

  return (
    <ToastContext.Provider value={{ toast, removeToast }}>
      {children}
      <div className="fd-toast-container">
        {toasts.map(t => (
          <Toast key={t.id} toast={t} onRemove={() => removeToast(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const Toast = memo(({ toast, onRemove }) => {
  const [progress, setProgress] = useState(100);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (toast.duration <= 0) return;
    const interval = setInterval(() => {
      setProgress(p => {
        if (p <= 0) {
          clearInterval(interval);
          return 0;
        }
        return p - (100 / (toast.duration / 100));
      });
    }, 100);
    return () => clearInterval(interval);
  }, [toast.duration]);

  const handleClose = () => {
    setExiting(true);
    setTimeout(onRemove, 300);
  };

  const icons = {
    success: <Icons.CheckCircle />,
    error: <Icons.AlertCircle />,
    warning: <Icons.AlertCircle />,
    info: <Icons.Bell />
  };

  return (
    <div className={`fd-toast fd-toast--${toast.type} ${exiting ? 'fd-toast--exit' : ''}`}>
      <div className="fd-toast__icon">{icons[toast.type]}</div>
      <div className="fd-toast__content">
        {toast.title && <p className="fd-toast__title">{toast.title}</p>}
        <p className="fd-toast__message">{toast.message}</p>
      </div>
      <button className="fd-toast__close" onClick={handleClose}>
        <Icons.X />
      </button>
      {toast.duration > 0 && (
        <div className="fd-toast__progress" style={{ width: `${progress}%` }} />
      )}
    </div>
  );
});

// ==================== NOUVEAU: SYSTEME DE CONFETTI ====================
const ConfettiSystem = memo(({ active, onComplete }) => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (!active) return;

    const colors = ['#d4af37', '#1a56db', '#10b981', '#f59e0b', '#ef4444', '#7c3aed'];
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: Math.random() * 2 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
    }));

    setParticles(newParticles);

    const timer = setTimeout(() => {
      setParticles([]);
      onComplete?.();
    }, 4000);

    return () => clearTimeout(timer);
  }, [active, onComplete]);

  if (particles.length === 0) return null;

  return (
    <div className="fd-confetti-container">
      {particles.map(p => (
        <div
          key={p.id}
          className="fd-confetti"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
          }}
        />
      ))}
    </div>
  );
});

// ==================== NOUVEAU: KEYBOARD SHORTCUTS ====================
const ShortcutsModal = memo(({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { keys: ['?'], label: 'Afficher les raccourcis' },
    { keys: ['1'], label: 'Tableau de bord' },
    { keys: ['2'], label: 'Trouver des projets' },
    { keys: ['3'], label: 'Mes projets' },
    { keys: ['4'], label: 'Candidatures' },
    { keys: ['5'], label: 'Contrats' },
    { keys: ['6'], label: 'Messages' },
    { keys: ['N'], label: 'Nouvelle candidature' },
    { keys: ['/'], label: 'Rechercher' },
    { keys: ['Esc'], label: 'Fermer / Retour' },
    { keys: ['D'], label: 'Mode sombre' },
  ];

  return (
    <div className="fd-shortcuts-overlay" onClick={onClose}>
      <div className="fd-shortcuts-modal" onClick={e => e.stopPropagation()}>
        <h2><Icons.Command /> Raccourcis clavier</h2>
        <div className="fd-shortcuts-list">
          {shortcuts.map((s, i) => (
            <div key={i} className="fd-shortcut-item">
              <span className="fd-shortcut-item__label">{s.label}</span>
              <div className="fd-shortcut-item__keys">
                {s.keys.map((k, j) => (
                  <span key={j} className="fd-key">{k}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// ==================== NOUVEAU: FAB (QUICK ACTIONS) ====================
const QuickActionsFAB = memo(({ onAction }) => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { id: 'new-proposal', icon: <Icons.FileText />, label: 'Nouvelle candidature' },
    { id: 'new-project', icon: <Icons.Projects />, label: 'Nouveau projet' },
    { id: 'ai-coach', icon: <Icons.Bot />, label: 'Coach IA' },
  ];

  return (
    <div className="fd-fab-container">
      {isOpen && (
        <div className="fd-fab-actions">
          {actions.map(action => (
            <div key={action.id} className="fd-fab-action" onClick={() => { onAction(action.id); setIsOpen(false); }}>
              <span className="fd-fab-action__label">{action.label}</span>
              <button className="fd-fab-action__btn">{action.icon}</button>
            </div>
          ))}
        </div>
      )}
      <button
        className={`fd-fab ${isOpen ? 'fd-fab--open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Actions rapides"
      >
        <Icons.Plus />
      </button>
    </div>
  );
});

// ==================== NOUVEAU: PWA INSTALL BANNER ====================
const PWAInstallBanner = memo(() => {
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!localStorage.getItem('pwa-dismissed')) {
        setShow(true);
      }
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShow(false);
    }
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem('pwa-dismissed', 'true');
  };

  if (!show) return null;

  return (
    <div className="fd-pwa-banner">
      <span className="fd-pwa-banner__text">
        <Icons.Smartphone /> Installez FreelanceHub sur votre appareil
      </span>
      <div className="fd-pwa-banner__actions">
        <button className="fd-pwa-banner__install" onClick={handleInstall}>
          Installer
        </button>
        <button className="fd-pwa-banner__dismiss" onClick={handleDismiss}>
          <Icons.X />
        </button>
      </div>
    </div>
  );
});

// ==================== PARTICLE BACKGROUND ====================
const ParticleBackground = memo(() => {
  const particles = useMemo(() =>
    Array.from({ length: 25 }, (_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      left: Math.random() * 100,
      duration: Math.random() * 15 + 15,
      delay: Math.random() * 10,
    })), []
  );

  return (
    <div className="fd-particles" aria-hidden="true">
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
});

// ==================== HOOKS PERSONNALISÉS ====================
const useUserData = () => {
  const [userData, setUserData] = useState(() => ({
    firstName: localStorage.getItem('firstName') || 'Freelance',
    lastName: localStorage.getItem('lastName') || '',
    avatarUrl: (() => {
      const stored = localStorage.getItem('photoUrl');
      return stored && !stored.startsWith('undefined') ? `${API_URL}${stored}` : '';
    })(),
    avatarVersion: Date.now(),
  }));

  const updatePhoto = useCallback((url) => {
    const fullUrl = url && !url.startsWith('blob:') && !url.startsWith('data:')
      ? `${API_URL}${url}` : url;
    setUserData(prev => ({ ...prev, avatarUrl: fullUrl, avatarVersion: Date.now() }));
    if (url && !url.startsWith('blob:') && !url.startsWith('data:')) {
      localStorage.setItem('photoUrl', url);
    }
  }, []);

  const updateName = useCallback((newFirstName) => {
    setUserData(prev => ({ ...prev, firstName: newFirstName }));
    localStorage.setItem('firstName', newFirstName);
  }, []);

  return { userData, updatePhoto, updateName };
};

const useNotifications = (userId, token) => {
  const [state, setState] = useState({
    notifications: [],
    unreadCount: 0,
    loading: false,
  });
  const abortRef = useRef(null);

  const fetchNotifications = useCallback(async (silent = false) => {
    if (!userId || !token) return;
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    if (!silent) setState(prev => ({ ...prev, loading: true }));

    try {
      const response = await fetch(`${API_URL}/api/notifications/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: abortRef.current.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const notifications = Array.isArray(data) ? data : [];
      setState({ notifications, unreadCount: notifications.filter(n => !n.isRead).length, loading: false });
    } catch (err) {
      if (err.name !== 'AbortError') setState(prev => ({ ...prev, loading: false }));
    }
  }, [userId, token]);

  const markAllRead = useCallback(async () => {
    if (!userId || !token || state.unreadCount === 0) return;
    try {
      await fetch(`${API_URL}/api/notifications/${userId}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      setState(prev => ({
        ...prev,
        unreadCount: 0,
        notifications: prev.notifications.map(n => ({ ...n, isRead: true })),
      }));
    } catch (err) {
      console.error('Erreur mark read:', err);
    }
  }, [userId, token, state.unreadCount]);

  useEffect(() => {
    fetchNotifications(false);
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') fetchNotifications(true);
    }, 60000);
    return () => {
      clearInterval(interval);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [fetchNotifications]);

  return { ...state, fetchNotifications, markAllRead };
};

const useBusinessData = (userId, token) => {
  const [data, setData] = useState({
    proposals: [],
    invitations: [],
    contracts: [],
    score: null,
    badges: [],
    stats: { totalEarnings: 0, activeProjects: 0, completedProjects: 0, successRate: 0 },
    loading: true,
  });

  const fetchAll = useCallback(async () => {
    if (!userId || !token) return;
    try {
      const [proposalsRes, invitationsRes, contractsRes, scoreRes, badgesRes] = await Promise.all([
        fetch(`${API_URL}/api/proposals/freelance/${userId}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
        fetch(`${API_URL}/api/invitations/freelance/${userId}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
        fetch(`${API_URL}/api/contracts/freelance/${userId}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
        fetch(`${API_URL}/api/freelance-score/${userId}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
        fetch(`${API_URL}/api/badges/${userId}`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
      ]);

      const [proposals, invitations, contracts, score, badges] = await Promise.all([
        proposalsRes?.ok ? proposalsRes.json() : [],
        invitationsRes?.ok ? invitationsRes.json() : [],
        contractsRes?.ok ? contractsRes.json() : [],
        scoreRes?.ok ? scoreRes.json() : null,
        badgesRes?.ok ? badgesRes.json() : [],
      ]);

      const activeContracts = contracts.filter(c => c.status === 'ACTIVE');
      const completedContracts = contracts.filter(c => c.status === 'COMPLETED');
      const totalEarnings = completedContracts.reduce((sum, c) => sum + (c.price || 0), 0);
      const acceptedProposals = proposals.filter(p => p.status === 'ACCEPTED').length;
      const totalProposals = proposals.length;
      const successRate = totalProposals > 0 ? Math.round((acceptedProposals / totalProposals) * 100) : 0;

      setData({
        proposals: Array.isArray(proposals) ? proposals : [],
        invitations: Array.isArray(invitations) ? invitations : [],
        contracts: Array.isArray(contracts) ? contracts : [],
        score,
        badges: Array.isArray(badges) ? badges : [],
        stats: { totalEarnings, activeProjects: activeContracts.length, completedProjects: completedContracts.length, successRate },
        loading: false,
      });
    } catch (err) {
      console.error('Erreur fetch business data:', err);
      setData(prev => ({ ...prev, loading: false }));
    }
  }, [userId, token]);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') fetchAll();
    }, 120000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  return { ...data, refetch: fetchAll };
};

// ==================== COMPOSANTS ====================
const Sidebar = memo(({ sidebarOpen, setSidebarOpen, activeTab, setActiveTab, navItems, onLogout, firstName }) => (
  <aside className={`fd-sidebar ${sidebarOpen ? '' : 'fd-sidebar--collapsed'}`}>
    <div className="fd-sidebar__header">
      <a href="/" className="fd-logo">
        <span className="fd-logo__icon"><Icons.Sparkles /></span>
        {sidebarOpen && <><span className="fd-logo__main">Freelance</span><span className="fd-logo__accent">Hub</span></>}
      </a>
      <button className="fd-sidebar__toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label={sidebarOpen ? 'Réduire' : 'Développer'}>
        {sidebarOpen ? <Icons.ArrowLeft /> : <Icons.ArrowRight />}
      </button>
    </div>
    <nav className="fd-sidebar__nav" role="navigation" aria-label="Navigation principale">
      {navItems.map(item => (
        <button key={item.id} className={`fd-nav-item ${activeTab === item.id ? 'fd-nav-item--active' : ''}`} onClick={() => setActiveTab(item.id)} aria-current={activeTab === item.id ? 'page' : undefined}>
          <span className="fd-nav-item__icon" aria-hidden="true"><item.icon /></span>
          {sidebarOpen && <><span className="fd-nav-item__label">{item.label}</span>{item.badge > 0 && <span className="fd-nav-badge">{item.badge > 9 ? '9+' : item.badge}</span>}</>}
        </button>
      ))}
    </nav>
    <div className="fd-sidebar__footer">
      <button className="fd-nav-item fd-nav-item--logout" onClick={onLogout}>
        <span className="fd-nav-item__icon" aria-hidden="true"><Icons.Logout /></span>
        {sidebarOpen && <span className="fd-nav-item__label">Déconnexion</span>}
      </button>
    </div>
  </aside>
));

const Header = memo(({ searchTerm, setSearchTerm, sidebarOpen, setSidebarOpen, notifications, unreadCount, notifLoading, onToggleNotif, notifOpen, notifRef, firstName, avatarUrl, avatarVersion, onProfileClick, theme, toggleTheme }) => {
  const getGreeting = useCallback(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  }, []);

  return (
    <header className="fd-header">
      <div className="fd-header__left">
        <button className="fd-mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu mobile">
          <Icons.Menu />
        </button>
        <div className="fd-search">
          <Icons.Search />
          <input type="text" placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} aria-label="Recherche" />
        </div>
      </div>
      <div className="fd-header__right">
        <button className="fd-theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
          {theme === 'dark' ? <Icons.Sun /> : <Icons.Moon />}
        </button>
        <div className="fd-notifications" ref={notifRef}>
          <button className={`fd-notifications__bell ${notifOpen ? 'active' : ''}`} onClick={onToggleNotif} aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount})` : ''}`} aria-expanded={notifOpen}>
            <Icons.Bell />
            {unreadCount > 0 && <span className="fd-notifications__badge" aria-hidden="true">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </button>
          {notifOpen && (
            <div className="fd-notifications__dropdown" role="dialog" aria-label="Notifications">
              <div className="fd-notifications__header">
                <h3>Notifications</h3>
                <button onClick={() => onToggleNotif()} aria-label="Fermer"><Icons.Close /></button>
              </div>
              <div className="fd-notifications__list">
                {notifLoading && notifications.length === 0 ? (
                  <div className="fd-notifications__loading"><div className="fd-notifications__spinner" /><p>Chargement...</p></div>
                ) : notifications.length === 0 ? (
                  <div className="fd-notifications__empty"><Icons.Bell /><p>Aucune notification</p></div>
                ) : (
                  notifications.slice(0, 8).map(n => (
                    <div key={n.id} className={`fd-notification-item ${!n.isRead ? 'fd-notification-item--unread' : ''}`}>
                      <div className={`fd-notification-item__icon fd-notification-item__icon--${n.type?.toLowerCase() || 'info'}`}>
                        {n.type === 'SUCCESS' ? <Icons.CheckCircle /> : n.type === 'WARNING' ? <Icons.AlertCircle /> : <Icons.Bell />}
                      </div>
                      <div className="fd-notification-item__content">
                        <p className="fd-notification-item__text">{n.message}</p>
                        <span className="fd-notification-item__time">{getTimeAgo(n.createdAt)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <div className="fd-user" onClick={onProfileClick} role="button" tabIndex={0}>
          <div className="fd-user__avatar">
            {avatarUrl ? <img key={avatarVersion} src={avatarUrl} alt={firstName} loading="lazy" /> : <span aria-hidden="true">{firstName.charAt(0).toUpperCase()}</span>}
          </div>
          <div className="fd-user__info">
            <span className="fd-user__greeting">{getGreeting()},</span>
            <span className="fd-user__name">{firstName}</span>
          </div>
        </div>
      </div>
    </header>
  );
});

const DashboardTab = memo(({ firstName, stats, proposals, contracts, notifications, score, badges, onNavigate, onCelebrate }) => {
  const [revenueData, setRevenueData] = useState({ monthly: [], currentMonth: 0, loading: true });

  useEffect(() => {
    const mockData = [514, 680, 720, 890, 1050, 1200, 1350, 1480, 1620, 1750, 1890, 2100];
    setRevenueData({ monthly: mockData, currentMonth: mockData[new Date().getMonth()] || 0, loading: false });
  }, []);

  const maxRevenue = useMemo(() => Math.max(...(revenueData.monthly.length ? revenueData.monthly : [1])), [revenueData.monthly]);
  const activeContractsList = useMemo(() => contracts.filter(c => c.status === 'ACTIVE').slice(0, 3), [contracts]);

  return (
    <div className="fd-tab">
      <div className="fd-welcome">
        <div>
          <h1 className="fd-welcome__title">Tableau de bord<span className="fd-welcome__highlight"> {firstName}</span></h1>
          <p className="fd-welcome__subtitle">Résumé de votre activité freelance</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>

          <button className="fd-btn-primary" onClick={() => onNavigate('projects')}>
            <Icons.Projects /> Trouver un projet <Icons.ArrowRight />
          </button>
        </div>
      </div>

      <div className="fd-stats-grid">
        <StatCard icon={<Icons.Briefcase />} value={stats.activeProjects} label="Projets en cours" iconClass="fd-stat-card__icon--primary" />
        <StatCard icon={<Icons.Proposals />} value={proposals.filter(p => p.status === 'PENDING').length} label="Candidatures en attente" iconClass="fd-stat-card__icon--gold" />
        <StatCard icon={<Icons.Earnings />} value={`${stats.totalEarnings.toLocaleString('fr-FR')} DT`} label="Revenus totaux" iconClass="fd-stat-card__icon--success" />
        <StatCard icon={<Icons.Star />} value={`${stats.successRate}%`} label="Taux de réussite" iconClass="fd-stat-card__icon--purple" />
      </div>

      <div className="fd-card fd-card--full">
        <div className="fd-card__header">
          <h3 className="fd-card__title"><Icons.TrendingUp /> Évolution des revenus</h3>
          <span className="fd-card__date-range">{new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span>
        </div>
        {revenueData.loading ? (
          <div className="fd-chart-placeholder"><Icons.Loading /><p>Chargement des données...</p></div>
        ) : (
          <>
            <div className="fd-chart-container">
              {revenueData.monthly.map((value, index) => {
                const height = maxRevenue > 0 ? (value / maxRevenue) * 100 : 0;
                return (
                  <div key={index} className="fd-chart-bar">
                    <div className="fd-chart-bar__fill" style={{ height: `${height}%` }}>
                      <span className="fd-chart-bar__tooltip">{value.toLocaleString('fr-FR')} DT</span>
                    </div>
                    <span className="fd-chart-bar__label">{index + 1}</span>
                  </div>
                );
              })}
            </div>
            <div className="fd-chart-total">
              <span className="fd-chart-total__label">Ce mois-ci :</span>
              <span className="fd-chart-total__value">{revenueData.currentMonth.toLocaleString('fr-FR')} DT</span>
            </div>
          </>
        )}
      </div>

      <div className="fd-grid-2">
        <div className="fd-card">
          <div className="fd-card__header">
            <h3 className="fd-card__title"><Icons.Award /> Mon score freelance</h3>
          </div>
          {score ? (
            <>
              <div className="fd-performance">
                <div className="fd-score-circle">
                  <svg viewBox="0 0 36 36">
                    <circle className="fd-score-circle__track" cx="18" cy="18" r="15.9155" />
                    <circle className="fd-score-circle__fill" cx="18" cy="18" r="15.9155" strokeDasharray={`${score.score}, 100`} />
                    <text className="fd-score-circle__text" x="18" y="20.5" textAnchor="middle">{score.score}</text>
                  </svg>
                  <span className="fd-score-label">Score</span>
                </div>
                <div className="fd-performance__stats">
                  <div className="fd-perf-item"><span className="fd-perf-item__value">{score.score}/100</span><span className="fd-perf-item__label">{score.level}</span></div>
                  <div className="fd-perf-item"><span className="fd-perf-item__value">{score.totalProjects || 0}</span><span className="fd-perf-item__label">Projets</span></div>
                  <div className="fd-perf-item"><span className="fd-perf-item__value">{score.successRate || 0}%</span><span className="fd-perf-item__label">Succès</span></div>
                </div>
              </div>
              <div className="fd-badges-section">
                <h4>Mes badges</h4>
                <div className="fd-badges-list">
                  {badges.length === 0 ? <p className="fd-badges-empty">Aucun badge pour le moment</p> : badges.map(badge => (
                    <div key={badge.id} className="fd-badge-card" title={badge.description}>
                      <span className="fd-badge-icon">{badge.icon}</span>
                      <span className="fd-badge-name">{badge.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : <div className="fd-empty-state"><Icons.Loading /><p>Chargement du score...</p></div>}
        </div>

        <div className="fd-card">
          <div className="fd-card__header">
            <h3 className="fd-card__title"><Icons.Clock /> Dernières activités</h3>
            <button className="fd-link" onClick={() => onNavigate('dashboard')}>Voir tout <Icons.ArrowRight /></button>
          </div>
          <div className="fd-activity-list">
            {notifications.slice(0, 5).map(n => (
              <div key={n.id} className="fd-activity-item">
                <div className={`fd-activity-item__icon fd-activity-item__icon--${n.type?.toLowerCase() || 'info'}`}>
                  {n.type === 'SUCCESS' ? <Icons.CheckCircle /> : n.type === 'WARNING' ? <Icons.AlertCircle /> : <Icons.Bell />}
                </div>
                <div className="fd-activity-item__content">
                  <p className="fd-activity-item__text">{n.message}</p>
                  <span className="fd-activity-item__time">{getTimeAgo(n.createdAt)}</span>
                </div>
              </div>
            ))}
            {notifications.length === 0 && <div className="fd-empty-state"><p>Aucune activité récente</p></div>}
          </div>
        </div>
      </div>

      <div className="fd-card fd-card--full">
        <div className="fd-card__header">
          <h3 className="fd-card__title"><Icons.Contracts /> Contrats en cours</h3>
          <button className="fd-link" onClick={() => onNavigate('contracts')}>Voir tous <Icons.ArrowRight /></button>
        </div>
        <div className="fd-projects-grid">
          {activeContractsList.length > 0 ? activeContractsList.map(contract => (
            <div key={contract.id} className="fd-project-card">
              <div className="fd-project-card__header">
                <span className="fd-category">{contract.projectCategory}</span>
                <span className="fd-budget">{contract.price?.toLocaleString('fr-FR')} DT</span>
              </div>
              <h4 className="fd-project-card__title">{contract.projectTitle}</h4>
              {contract.progress !== undefined && (
                <div className="fd-project-card__progress">
                  <div className="fd-project-card__progress-bar"><div className="fd-project-card__progress-fill" style={{ width: `${contract.progress}%` }} /></div>
                  <span className="fd-project-card__progress-percent">{contract.progress}%</span>
                </div>
              )}
              <div className="fd-project-card__footer">
                <div className="fd-project-card__client"><Icons.Users /> {contract.clientName}</div>
                <div className="fd-project-card__deadline"><Icons.Calendar /> {contract.endDate ? new Date(contract.endDate).toLocaleDateString('fr-FR') : 'En cours'}</div>
              </div>
            </div>
          )) : (
            <div className="fd-empty-state">
              <Icons.Briefcase /><h3>Aucun contrat actif</h3><p>Postulez à des projets pour démarrer</p>
              <button className="fd-btn-sm" onClick={() => onNavigate('projects')}>Trouver un projet</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

const StatCard = memo(({ icon, value, label, iconClass }) => (
  <div className="fd-stat-card">
    <div className={`fd-stat-card__icon ${iconClass}`}>{icon}</div>
    <div className="fd-stat-card__info">
      <div className="fd-stat-card__value">{value}</div>
      <div className="fd-stat-card__label">{label}</div>
    </div>
  </div>
));

const TabFallback = () => (
  <div className="fd-tab">
    <div className="fd-welcome"><div className="fd-skeleton fd-skeleton-title" style={{ width: '40%' }} /></div>
    <div className="fd-stats-grid">
      {[1,2,3,4].map(i => (
        <div key={i} className="fd-stat-card">
          <div className="fd-skeleton fd-skeleton-circle" style={{ width: 52, height: 52, borderRadius: 16 }} />
          <div style={{ flex: 1 }}>
            <div className="fd-skeleton fd-skeleton-text" style={{ width: '60%' }} />
            <div className="fd-skeleton fd-skeleton-text" style={{ width: '80%' }} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const getTimeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}j`;
  return new Date(dateStr).toLocaleDateString('fr-FR');
};

// ==================== COMPOSANT PRINCIPAL ====================
export default function FreelanceDashboard() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  useEffect(() => { if (!token) navigate('/login'); }, [token, navigate]);

  const { userData, updatePhoto, updateName } = useUserData();
  const { notifications, unreadCount, loading: notifLoading, markAllRead } = useNotifications(userId, token);
  const { proposals, invitations, contracts, score, badges, stats, refetch } = useBusinessData(userId, token);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [visible, setVisible] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  const notifRef = useRef(null);

  // Appliquer le thème
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setNotifOpen(false);
    };
    if (notifOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch(e.key) {
        case '?': setShowShortcuts(true); break;
        case 'Escape': setShowShortcuts(false); setNotifOpen(false); break;
        case '1': setActiveTab('dashboard'); break;
        case '2': setActiveTab('projects'); break;
        case '3': setActiveTab('active-projects'); break;
        case '4': setActiveTab('proposals'); break;
        case '5': setActiveTab('contracts'); break;
        case '6': setActiveTab('messages'); break;
        case 'n': case 'N': setActiveTab('projects'); break;
        case '/': document.querySelector('.fd-search input')?.focus(); break;
        case 'd': case 'D': toggleTheme(); break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleTheme]);

  const handleLogout = useCallback(() => { localStorage.clear(); navigate('/'); }, [navigate]);

  const handleToggleNotifications = useCallback(() => {
    setNotifOpen(prev => { const next = !prev; if (next && unreadCount > 0) markAllRead(); return next; });
  }, [unreadCount, markAllRead]);

  const handleNavigate = useCallback((tab) => { setActiveTab(tab); window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);

  const handleCelebrate = useCallback(() => { setShowConfetti(true); }, []);

  const handleFABAction = useCallback((actionId) => {
    switch(actionId) {
      case 'new-proposal': setActiveTab('projects'); break;
      case 'new-project': setActiveTab('projects'); break;
      case 'ai-coach': setActiveTab('ai-coach'); break;
      default: break;
    }
  }, []);

  const navItems = useMemo(() => [
    { id: 'dashboard', icon: Icons.Dashboard, label: 'Tableau de bord' },
    { id: 'projects', icon: Icons.Projects, label: 'Trouver des projets' },
    { id: 'active-projects', icon: Icons.ProjectsActive, label: 'Mes projets', badge: stats.activeProjects },
    { id: 'proposals', icon: Icons.Proposals, label: 'Mes candidatures', badge: proposals.filter(p => p.status === 'PENDING').length },
    { id: 'invitations', icon: Icons.Invitations, label: 'Invitations', badge: invitations.filter(i => i.status === 'PENDING').length },
    { id: 'contracts', icon: Icons.Contracts, label: 'Mes contrats', badge: contracts.filter(c => c.status === 'ACTIVE').length },
    { id: 'messages', icon: Icons.Messages, label: 'Messages', badge: unreadCount },
    { id: 'earnings', icon: Icons.Earnings, label: 'Revenus' },
    { id: 'reviews', icon: Icons.Star, label: 'Mes évaluations' },
    { id: 'ai-coach', icon: Icons.Bot, label: 'Coach IA' },
    { id: 'profile', icon: Icons.Profile, label: 'Profil' },
  ], [stats.activeProjects, proposals, invitations, contracts, unreadCount]);

  const renderTab = useMemo(() => {
    const tabs = {
      dashboard: <DashboardTab firstName={userData.firstName} stats={stats} proposals={proposals} contracts={contracts} notifications={notifications} score={score} badges={badges} onNavigate={handleNavigate} onCelebrate={handleCelebrate} />,
      projects: <ProjectSearchTab freelanceProfile={{ userId, token }} onProposalSent={refetch} />,
      'active-projects': <ActiveProjectsTab onStatusChange={refetch} />,
      proposals: <ProposalsTab />,
      invitations: <InvitationsTab />,
      contracts: <ContractsTab />,
      messages: <MessagesTab />,
      earnings: <EarningsTab />,
      reviews: <ReviewsTabFreelance />,
      'ai-coach': <AiCoachTab />,
      profile: <FreelanceProfilePage onBack={() => handleNavigate('dashboard')} onPhotoUpdate={updatePhoto} onNameUpdate={updateName} />,
    };
    return tabs[activeTab] || tabs.dashboard;
  }, [activeTab, userData.firstName, stats, proposals, contracts, notifications, score, badges, handleNavigate, handleCelebrate, refetch, userId, token, updatePhoto, updateName]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <ToastProvider>
        <DashboardContext.Provider value={{ activeTab, setActiveTab, userData, stats }}>
          <div className={`fd-dashboard ${visible ? 'fd-dashboard--visible' : ''}`}>
            <ParticleBackground />
            <ConfettiSystem active={showConfetti} onComplete={() => setShowConfetti(false)} />

            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} activeTab={activeTab} setActiveTab={setActiveTab} navItems={navItems} onLogout={handleLogout} firstName={userData.firstName} />

            <div className={`fd-main ${sidebarOpen ? '' : 'fd-main--expanded'}`}>
              <Header
                searchTerm={searchTerm} setSearchTerm={setSearchTerm}
                sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}
                notifications={notifications} unreadCount={unreadCount}
                notifLoading={notifLoading} onToggleNotif={handleToggleNotifications}
                notifOpen={notifOpen} notifRef={notifRef}
                firstName={userData.firstName} avatarUrl={userData.avatarUrl}
                avatarVersion={userData.avatarVersion} onProfileClick={() => setActiveTab('profile')}
                theme={theme} toggleTheme={toggleTheme}
              />

              <main className="fd-content">
                <Suspense fallback={<TabFallback />}>
                  {renderTab}
                </Suspense>
              </main>
            </div>

            <QuickActionsFAB onAction={handleFABAction} />
            <ShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
            <PWAInstallBanner />
          </div>
        </DashboardContext.Provider>
      </ToastProvider>
    </ThemeContext.Provider>
  );
}
