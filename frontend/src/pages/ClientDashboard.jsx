// ClientDashboard.jsx - Version améliorée
import React, { useState, useEffect, useCallback, useRef } from 'react';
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

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  NewProject: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  ),
  Projects: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      <line x1="12" y1="11" x2="12" y2="17" />
      <line x1="9" y1="14" x2="15" y2="14" />
    </svg>
  ),
  Candidatures: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <line x1="9" y1="10" x2="15" y2="10" />
      <line x1="9" y1="14" x2="13" y2="14" />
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
  ArrowUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  ),
  ArrowDown: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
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
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Star: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="0.5">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  StarEmpty: () => (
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
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 6L22 7L20 8L19 10L18 8L16 7L18 6L19 4Z" />
      <path d="M5 15L6 17L8 18L6 19L5 21L4 19L2 18L4 17L5 15Z" />
    </svg>
  ),
  Contract: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  Rating: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  ),
  Wallet: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
      <path d="M16 3H8L6 7h12l-2-4z" />
      <circle cx="17" cy="13" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Info: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="12" x2="12" y2="16" />
      <circle cx="12" cy="8" r="0.5" fill="currentColor" />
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
      <rect x="1" y="4" width="22" height="16" rx="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
      <circle cx="17" cy="15" r="1" fill="currentColor" />
      <line x1="5" y1="15" x2="10" y2="15" />
    </svg>
  ),
  TrendUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  TrendDown: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  ),
  Grid: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  List: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  ),
  Zap: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Target: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  ),
  BarChart: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Edit: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Trash: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  ),
  ExternalLink: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  ),
  ChevronDown: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  ChevronUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  ),
  MapPin: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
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
};

// ==================== MINI SPARKLINE SVG ====================
const Sparkline = ({ data = [], color = '#d4af37', width = 80, height = 32 }) => {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  }).join(' ');
  const fillPoints = `0,${height} ${points} ${width},${height}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <defs>
        <linearGradient id={`sg-${color.replace('#','')}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={fillPoints} fill={`url(#sg-${color.replace('#','')})`} />
      <polyline points={points} stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ==================== RADIAL PROGRESS ====================
const RadialProgress = ({ value = 0, size = 56, stroke = 4, color = '#d4af37' }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} stroke="#e2e8f0" strokeWidth={stroke} fill="none" />
      <circle
        cx={size/2} cy={size/2} r={r}
        stroke={color} strokeWidth={stroke} fill="none"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
        fontSize={size * 0.22} fontWeight="700" fill={color}>
        {value}%
      </text>
    </svg>
  );
};

// ==================== SKELETON LOADER ====================
const SkeletonCard = () => (
  <div className="cd-skeleton-card">
    <div className="cd-skeleton cd-skeleton--title" />
    <div className="cd-skeleton cd-skeleton--text" />
    <div className="cd-skeleton cd-skeleton--text cd-skeleton--short" />
  </div>
);

// ==================== PARTICLE BACKGROUND ====================
const ParticleBackground = () => {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    size: Math.random() * 3 + 1,
    left: Math.random() * 100,
    duration: Math.random() * 25 + 15,
    delay: Math.random() * 15,
    opacity: Math.random() * 0.4 + 0.1,
  }));
  return (
    <div className="cd-particles" aria-hidden="true">
      {particles.map(p => (
        <div key={p.id} className="cd-particle" style={{
          width: p.size, height: p.size,
          left: `${p.left}%`,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
          opacity: p.opacity,
        }} />
      ))}
    </div>
  );
};

// ==================== CONSTANTES ====================
const STATUS_STYLES = {
  'EN_COURS': { bg: '#dbeafe', color: '#1a56db', label: 'En cours', dot: '#1a56db' },
  'EN_REVUE': { bg: '#ede9fe', color: '#7c3aed', label: 'En revue', dot: '#7c3aed' },
  'OUVERT':   { bg: '#dcfce7', color: '#16a34a', label: 'Ouvert',   dot: '#16a34a' },
  'TERMINE':  { bg: '#f1f5f9', color: '#64748b', label: 'Terminé',  dot: '#94a3b8' },
  'COMPLETED':{ bg: '#dcfce7', color: '#16a34a', label: 'Terminé',  dot: '#16a34a' },
};

function getTimeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return "À l'instant";
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
  return `Il y a ${Math.floor(diff / 86400)}j`;
}

function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const days = Math.ceil((new Date(dateStr) - Date.now()) / 86400000);
  return days;
}

// ==================== QUICK ACTION CARD ====================
const QuickAction = ({ icon: Icon, label, description, color, onClick }) => (
  <button className="cd-quick-action" onClick={onClick} style={{ '--qa-color': color }}>
    <div className="cd-quick-action__icon"><Icon /></div>
    <div className="cd-quick-action__text">
      <span className="cd-quick-action__label">{label}</span>
      <span className="cd-quick-action__desc">{description}</span>
    </div>
    <div className="cd-quick-action__arrow"><Icons.ArrowRight /></div>
  </button>
);

// ==================== MAIN COMPONENT ====================
export default function ClientDashboard() {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId') || localStorage.getItem('user_id') || localStorage.getItem('id');
  const token = localStorage.getItem('token');

  const [firstName, setFirstName]   = useState(localStorage.getItem('firstName') || 'Client');
  const [lastName, setLastName]     = useState(localStorage.getItem('lastName') || '');
  const [avatarUrl, setAvatarUrl]   = useState(() => {
    const s = localStorage.getItem('photoUrl');
    return s && !s.startsWith('undefined') ? `${API_URL}${s}` : '';
  });
  const [avatarVersion, setAvatarVersion] = useState(Date.now());

  const [activeTab, setActiveTab]         = useState('dashboard');
  const [sidebarOpen, setSidebarOpen]     = useState(true);
  const [notifOpen, setNotifOpen]         = useState(false);
  const [visible, setVisible]             = useState(false);
  const [searchTerm, setSearchTerm]       = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [toastMessage, setToastMessage]   = useState('');
  const [toastType, setToastType]         = useState('success');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [filterStatus, setFilterStatus]   = useState('ALL');
  const [viewMode, setViewMode]           = useState('grid'); // 'grid' | 'list'
  const [expandedProjectId, setExpandedProjectId] = useState(null);
  const [selectedProjectForStats, setSelectedProjectForStats] = useState(null);
  const [refreshing, setRefreshing]       = useState(false);
  const [currentTime, setCurrentTime]     = useState(new Date());

  const [notifications, setNotifications]   = useState([]);
  const [unreadCount, setUnreadCount]       = useState(0);
  const [loadingNotifs, setLoadingNotifs]   = useState(false);
  const [projects, setProjects]             = useState([]);
  const [loadingProj, setLoadingProj]       = useState(false);
  const [projError, setProjError]           = useState('');
  const [aiFreelancers, setAiFreelancers]   = useState([]);
  const [loadingAiFreelancers, setLoadingAiFreelancers] = useState(true);
  const [activeContracts, setActiveContracts] = useState([]);
  const [loadingContracts, setLoadingContracts] = useState(false);
  const [freelanceScores, setFreelanceScores] = useState({});
  const [paidContracts, setPaidContracts]   = useState({});
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);

  const [stats, setStats] = useState({
    activeProjects: 0, totalBudget: 0,
    completedProjects: 0, candidatesCount: 0,
    trends: { projects: [2,3,2,4,3,5,4], budget: [1000,1500,1200,1800,2000,1700,2200] }
  });

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // ==================== DATA FETCHING ====================
  const fetchNotifications = useCallback(async () => {
    if (!userId || !token) return;
    setLoadingNotifs(true);
    try {
      const res = await fetch(`${API_URL}/api/notifications/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const notifs = Array.isArray(data) ? data : [];
      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.isRead).length);
    } catch { setNotifications([]); }
    finally { setLoadingNotifs(false); }
  }, [userId, token]);

  const fetchProjects = useCallback(async () => {
    if (!userId || !token) return;
    setLoadingProj(true); setProjError('');
    try {
      const res = await fetch(`${API_URL}/api/projects/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
      const active = data.filter(p => !['TERMINE','COMPLETED'].includes(p.status));
      const done   = data.filter(p => ['TERMINE','COMPLETED'].includes(p.status));
      setStats(prev => ({
        ...prev,
        activeProjects: active.length,
        totalBudget: data.reduce((s, p) => s + (Number(p.budget) || 0), 0),
        completedProjects: done.length,
        candidatesCount: data.reduce((s, p) => s + (p.candidatesCount || 0), 0),
      }));
    } catch { setProjError('Impossible de charger les projets.'); }
    finally { setLoadingProj(false); }
  }, [userId, token]);

  const fetchActiveContracts = useCallback(async () => {
    if (!userId || userId === 'null' || !token) { setActiveContracts([]); return; }
    setLoadingContracts(true);
    try {
      const res  = await fetch(`${API_URL}/api/contracts/client/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const all  = Array.isArray(data) ? data : [];
      setActiveContracts(all);
      const active = all.filter(c => c.status === 'ACTIVE');
      const paidMap = {};
      await Promise.all(active.map(async c => {
        try {
          const r = await fetch(`${API_URL}/api/payments/contract/${c.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const d = await r.json();
          paidMap[c.id] = d.isPaid || false;
        } catch { paidMap[c.id] = false; }
      }));
      setPaidContracts(paidMap);
    } catch { setActiveContracts([]); }
    finally { setLoadingContracts(false); }
  }, [userId, token]);

  const fetchAiRecommendations = useCallback(async () => {
    if (!userId || !token) return;
    setLoadingAiFreelancers(true);
    try {
      const res  = await fetch(`${API_URL}/api/profile/freelancers/recommendations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAiFreelancers(Array.isArray(data) ? data : []);
    } catch { setAiFreelancers([]); }
    finally { setLoadingAiFreelancers(false); }
  }, [userId, token]);

  const refreshAllData = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchNotifications(), fetchProjects(), fetchAiRecommendations(), fetchActiveContracts()]);
    setTimeout(() => setRefreshing(false), 600);
  }, [fetchNotifications, fetchProjects, fetchAiRecommendations, fetchActiveContracts]);

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    setTimeout(() => setVisible(true), 80);
    refreshAllData();
    const iv = setInterval(refreshAllData, 30000);
    return () => clearInterval(iv);
  }, [token, navigate, refreshAllData]);

  useEffect(() => {
    const h = (e) => setMousePosition({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, []);

  // ==================== HANDLERS ====================
  const handleLogout = () => { localStorage.clear(); navigate('/'); };

  const handleMarkRead = async () => {
    try {
      await fetch(`${API_URL}/api/notifications/${userId}/read`, {
        method: 'PUT', headers: { Authorization: `Bearer ${token}` }
      });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleOpenNotifications = () => {
    setNotifOpen(o => !o);
    if (!notifOpen && unreadCount > 0) handleMarkRead();
  };

  const handlePhotoUpdate = (url) => {
    const full = url && !url.startsWith('blob:') && !url.startsWith('data:')
      ? `${API_URL}${url}` : url;
    setAvatarUrl(full); setAvatarVersion(Date.now());
    if (url && !url.startsWith('blob:') && !url.startsWith('data:'))
      localStorage.setItem('photoUrl', url);
  };

  const handleNameUpdate = (name) => {
    setFirstName(name); localStorage.setItem('firstName', name);
  };

  const handleCompleteContract = async (contractId, freelanceId, projectTitle) => {
    if (!window.confirm(`Valider le projet "${projectTitle}" ?`)) return;
    try {
      const res = await fetch(`${API_URL}/api/contracts/${contractId}/complete-by-client`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) { showToast('Projet validé avec succès', 'success'); refreshAllData(); }
      else showToast('Erreur lors de la validation', 'error');
    } catch { showToast('Erreur réseau', 'error'); }
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Supprimer ce projet ?')) return;
    try {
      await fetch(`${API_URL}/api/projects/${projectId}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(prev => prev.filter(p => p.id !== projectId));
      showToast('Projet supprimé', 'success');
      fetchProjects();
    } catch { showToast('Erreur lors de la suppression', 'error'); }
  };

  const getGreeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  // ==================== FILTERED DATA ====================
  const filteredProjects = projects.filter(p => {
    const matchSearch = p.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus === 'ALL' || p.status === filterStatus ||
      (filterStatus === 'TERMINE' && p.status === 'COMPLETED');
    return matchSearch && matchStatus;
  });

  // ==================== NAV ITEMS ====================
  const navItems = [
    { id: 'dashboard',   icon: Icons.Dashboard,    label: 'Tableau de bord' },
    { id: 'post',        icon: Icons.NewProject,   label: 'Poster un projet' },
    { id: 'projects',    icon: Icons.Projects,     label: 'Mes projets',     badge: stats.activeProjects },
    { id: 'candidates',  icon: Icons.Candidatures, label: 'Candidatures',    badge: stats.candidatesCount },
    { id: 'freelancers', icon: Icons.Freelancers,  label: 'Freelances' },
    { id: 'messages',    icon: Icons.Messages,     label: 'Messages',        badge: unreadCount },
    { id: 'contracts',   icon: Icons.Contract,     label: 'Contrats',        badge: activeContracts.filter(c=>c.status==='ACTIVE').length },
    { id: 'payments',    icon: Icons.Payments,     label: 'Paiements' },
    { id: 'reviews',     icon: Icons.Rating,       label: 'Évaluations' },
    { id: 'profile',     icon: Icons.Profile,      label: 'Profil' },
  ];

  const breadcrumbs = {
    dashboard:   'Tableau de bord',
    post:        'Poster un projet',
    projects:    'Mes projets',
    candidates:  'Candidatures',
    freelancers: 'Freelances',
    messages:    'Messages',
    contracts:   'Contrats',
    payments:    'Paiements',
    reviews:     'Évaluations',
    profile:     'Profil',
  };

  // ==================== RENDER ====================
  return (
    <div className={`cd-dashboard ${visible ? 'cd-dashboard--visible' : ''}`}>
      <ParticleBackground />

      {/* Toast */}
      {toastMessage && (
        <div className={`cd-toast cd-toast--${toastType}`}>
          <div className="cd-toast__icon">
            {toastType === 'success' ? <Icons.CheckCircle /> : <Icons.AlertCircle />}
          </div>
          <span>{toastMessage}</span>
          <button className="cd-toast__close" onClick={() => setToastMessage('')}>
            <Icons.Close />
          </button>
        </div>
      )}

      <div className="cd-cursor-follower"
        style={{ transform: `translate(${mousePosition.x - 15}px, ${mousePosition.y - 15}px)` }} />

      {/* ==================== SIDEBAR ==================== */}
      <aside className={`cd-sidebar ${sidebarOpen ? '' : 'cd-sidebar--collapsed'}`}>
        <div className="cd-sidebar__header">
          <a href="/" className="cd-logo">
            <div className="cd-logo__icon"><Icons.Sparkles /></div>
            {sidebarOpen && (
              <span className="cd-logo__text">
                <span className="cd-logo__main">Freelance</span>
                <span className="cd-logo__accent">Hub</span>
              </span>
            )}
          </a>
          <button className="cd-sidebar__toggle" onClick={() => setSidebarOpen(o => !o)}
            title={sidebarOpen ? 'Réduire' : 'Étendre'}>
            {sidebarOpen ? <Icons.ArrowLeft /> : <Icons.ArrowRight />}
          </button>
        </div>

        {/* User mini-card in sidebar */}
        {sidebarOpen && (
          <div className="cd-sidebar__user">
            <div className="cd-sidebar__user-avatar">
              {avatarUrl
                ? <img key={avatarVersion} src={avatarUrl} alt={firstName} />
                : <span>{firstName.charAt(0).toUpperCase()}</span>}
            </div>
            <div className="cd-sidebar__user-info">
              <span className="cd-sidebar__user-name">{firstName} {lastName}</span>
              <span className="cd-sidebar__user-role">
                <div className="cd-sidebar__user-dot" />
                Client
              </span>
            </div>
          </div>
        )}

        <nav className="cd-sidebar__nav">
          <div className="cd-sidebar__section-label">{sidebarOpen && 'Navigation'}</div>
          {navItems.map(item => (
            <button
              key={item.id}
              className={`cd-nav-item ${activeTab === item.id ? 'cd-nav-item--active' : ''}`}
              onClick={() => setActiveTab(item.id)}
              title={!sidebarOpen ? item.label : undefined}
            >
              <span className="cd-nav-item__icon"><item.icon /></span>
              {sidebarOpen && (
                <>
                  <span className="cd-nav-item__label">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="cd-nav-badge">{item.badge > 99 ? '99+' : item.badge}</span>
                  )}
                </>
              )}
              {!sidebarOpen && item.badge > 0 && (
                <span className="cd-nav-badge cd-nav-badge--dot" />
              )}
            </button>
          ))}
        </nav>

        <div className="cd-sidebar__footer">
          <button className="cd-nav-item cd-nav-item--logout" onClick={handleLogout}
            title={!sidebarOpen ? 'Déconnexion' : undefined}>
            <span className="cd-nav-item__icon"><Icons.Logout /></span>
            {sidebarOpen && <span className="cd-nav-item__label">Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* ==================== MAIN ==================== */}
      <div className={`cd-main ${sidebarOpen ? '' : 'cd-main--expanded'}`}>

        {/* HEADER */}
        <header className="cd-header">
          <div className="cd-header__left">
            <button className="cd-mobile-menu" onClick={() => setSidebarOpen(o => !o)}>
              <Icons.Menu />
            </button>

            {/* Breadcrumb */}
            <div className="cd-breadcrumb">
              <span className="cd-breadcrumb__home" onClick={() => setActiveTab('dashboard')}>
                <Icons.Dashboard />
              </span>
              {activeTab !== 'dashboard' && (
                <>
                  <span className="cd-breadcrumb__sep">
                    <Icons.ArrowRight />
                  </span>
                  <span className="cd-breadcrumb__current">{breadcrumbs[activeTab]}</span>
                </>
              )}
            </div>

            <div className="cd-search">
              <Icons.Search />
              <input
                type="text"
                placeholder="Rechercher un projet, freelance..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button className="cd-search__clear" onClick={() => setSearchTerm('')}>
                  <Icons.Close />
                </button>
              )}
            </div>
          </div>

          <div className="cd-header__right">
            {/* Refresh button */}
            <button
              className={`cd-header-btn ${refreshing ? 'cd-header-btn--spinning' : ''}`}
              onClick={refreshAllData}
              title="Actualiser"
            >
              <Icons.Refresh />
            </button>

            {/* Notifications */}
            <div className="cd-notifications">
              <button
                className={`cd-notifications__bell ${notifOpen ? 'active' : ''}`}
                onClick={handleOpenNotifications}
              >
                <Icons.Bell />
                {unreadCount > 0 && (
                  <span className="cd-notifications__badge">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="cd-notifications__dropdown">
                  <div className="cd-notifications__header">
                    <div className="cd-notifications__header-left">
                      <Icons.Bell />
                      <h3>Notifications</h3>
                      {unreadCount > 0 && (
                        <span className="cd-notif-count">{unreadCount}</span>
                      )}
                    </div>
                    <div className="cd-notifications__header-actions">
                      {unreadCount > 0 && (
                        <button className="cd-notif-mark-read" onClick={handleMarkRead}>
                          <Icons.Check /> Tout lire
                        </button>
                      )}
                      <button className="cd-notif-close" onClick={() => setNotifOpen(false)}>
                        <Icons.Close />
                      </button>
                    </div>
                  </div>
                  <div className="cd-notifications__list">
                    {loadingNotifs ? (
                      <div className="cd-notifications__loading">
                        <div className="cd-spinner" />
                        <span>Chargement...</span>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="cd-notifications__empty">
                        <div className="cd-notif-empty-icon"><Icons.Bell /></div>
                        <p>Aucune notification</p>
                        <span>Vous êtes à jour !</span>
                      </div>
                    ) : (
                      notifications.slice(0, 8).map(n => (
                        <div key={n.id}
                          className={`cd-notification-item ${!n.isRead ? 'cd-notification-item--unread' : ''}`}>
                          <div className={`cd-notification-item__icon cd-notif-icon--${(n.type||'').toLowerCase()}`}>
                            {n.type === 'SUCCESS' ? <Icons.CheckCircle />
                              : n.type === 'WARNING' ? <Icons.AlertCircle />
                              : <Icons.Info />}
                          </div>
                          <div className="cd-notification-item__content">
                            <p className="cd-notification-item__text">{n.message}</p>
                            <span className="cd-notification-item__time">{getTimeAgo(n.createdAt)}</span>
                          </div>
                          {!n.isRead && <div className="cd-notif-unread-dot" />}
                        </div>
                      ))
                    )}
                  </div>
                  {notifications.length > 8 && (
                    <div className="cd-notifications__footer">
                      <button className="cd-link">
                        Voir toutes les notifications <Icons.ArrowRight />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* User */}
            <div className="cd-user" onClick={() => setActiveTab('profile')}>
              <div className="cd-user__avatar">
                {avatarUrl
                  ? <img key={avatarVersion} src={avatarUrl} alt={firstName} />
                  : <span>{firstName.charAt(0).toUpperCase()}</span>}
                <div className="cd-user__status-dot" />
              </div>
              <div className="cd-user__info">
                <span className="cd-user__greeting">{getGreeting()},</span>
                <span className="cd-user__name">{firstName}</span>
              </div>
              <div className="cd-user__chevron"><Icons.ChevronDown /></div>
            </div>
          </div>
        </header>

        {/* ==================== CONTENT ==================== */}
        <main className="cd-content">

          {/* ========== DASHBOARD ========== */}
          {activeTab === 'dashboard' && (
            <div className="cd-tab">

              {/* Welcome Banner */}
              <div className="cd-welcome-banner">
                <div className="cd-welcome-banner__bg" />
                <div className="cd-welcome-banner__content">
                  <div className="cd-welcome-banner__left">
                    <div className="cd-welcome-banner__badge">
                      <Icons.Sparkles />
                      <span>Tableau de bord</span>
                    </div>
                    <h1 className="cd-welcome-banner__title">
                      {getGreeting()}, <span>{firstName}</span>
                    </h1>
                    <p className="cd-welcome-banner__subtitle">
                      Vous avez <strong>{stats.activeProjects}</strong> projet(s) actif(s)
                      et <strong>{stats.candidatesCount}</strong> candidature(s) en attente.
                    </p>
                    <div className="cd-welcome-banner__time">
                      <Icons.Clock />
                      <span>{currentTime.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' })}</span>
                    </div>
                  </div>
                  <div className="cd-welcome-banner__actions">
                    <button className="cd-btn-banner-primary" onClick={() => setActiveTab('post')}>
                      <Icons.NewProject />
                      <span>Nouveau projet</span>
                    </button>
                    <button className="cd-btn-banner-secondary" onClick={() => setActiveTab('freelancers')}>
                      <Icons.Users />
                      <span>Trouver un talent</span>
                    </button>
                  </div>
                </div>
                {/* Decorative SVG */}
                <div className="cd-welcome-banner__deco">
                  <svg viewBox="0 0 200 200" fill="none">
                    <circle cx="100" cy="100" r="80" stroke="rgba(212,175,55,0.15)" strokeWidth="1" />
                    <circle cx="100" cy="100" r="60" stroke="rgba(212,175,55,0.1)" strokeWidth="1" />
                    <circle cx="100" cy="100" r="40" stroke="rgba(212,175,55,0.08)" strokeWidth="1" />
                    <circle cx="100" cy="100" r="8" fill="rgba(212,175,55,0.3)" />
                    <line x1="100" y1="20" x2="100" y2="180" stroke="rgba(212,175,55,0.06)" strokeWidth="1" strokeDasharray="4 4" />
                    <line x1="20" y1="100" x2="180" y2="100" stroke="rgba(212,175,55,0.06)" strokeWidth="1" strokeDasharray="4 4" />
                  </svg>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="cd-stats-grid">
                {[
                  {
                    label: 'Projets actifs',
                    value: stats.activeProjects,
                    icon: Icons.Briefcase,
                    color: '#1a56db',
                    trend: '+12%',
                    trendUp: true,
                    spark: stats.trends?.projects || [],
                  },
                  {
                    label: 'Candidatures',
                    value: stats.candidatesCount,
                    icon: Icons.Users,
                    color: '#7c3aed',
                    trend: '+8%',
                    trendUp: true,
                    spark: [3,5,4,7,6,8,stats.candidatesCount],
                  },
                  {
                    label: 'Budget total',
                    value: `${stats.totalBudget.toLocaleString('fr-FR')} DT`,
                    icon: Icons.Wallet,
                    color: '#d4af37',
                    trend: '+15%',
                    trendUp: true,
                    spark: stats.trends?.budget || [],
                  },
                  {
                    label: 'Projets terminés',
                    value: stats.completedProjects,
                    icon: Icons.Award,
                    color: '#16a34a',
                    trend: `${stats.completedProjects} total`,
                    trendUp: true,
                    spark: [1,1,2,2,3,3,stats.completedProjects],
                  },
                ].map((s, i) => (
                  <div key={i} className="cd-stat-card" style={{ '--stat-color': s.color }}>
                    <div className="cd-stat-card__header">
                      <div className="cd-stat-card__icon">
                        <s.icon />
                      </div>
                      <div className={`cd-stat-card__trend ${s.trendUp ? 'cd-stat-trend--up' : 'cd-stat-trend--down'}`}>
                        {s.trendUp ? <Icons.TrendUp /> : <Icons.TrendDown />}
                        <span>{s.trend}</span>
                      </div>
                    </div>
                    <div className="cd-stat-card__value">{s.value}</div>
                    <div className="cd-stat-card__label">{s.label}</div>
                    <div className="cd-stat-card__spark">
                      <Sparkline data={s.spark} color={s.color} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="cd-section">
                <div className="cd-section__header">
                  <div className="cd-section__title">
                    <Icons.Zap />
                    <span>Actions rapides</span>
                  </div>
                </div>
                <div className="cd-quick-actions-grid">
                  <QuickAction
                    icon={Icons.NewProject}
                    label="Poster un projet"
                    description="Publiez votre projet en 2 minutes"
                    color="#1a56db"
                    onClick={() => setActiveTab('post')}
                  />
                  <QuickAction
                    icon={Icons.Freelancers}
                    label="Trouver un freelance"
                    description="Parcourir les talents disponibles"
                    color="#7c3aed"
                    onClick={() => setActiveTab('freelancers')}
                  />
                  <QuickAction
                    icon={Icons.Messages}
                    label="Mes messages"
                    description={`${unreadCount} message(s) non lu(s)`}
                    color="#d4af37"
                    onClick={() => setActiveTab('messages')}
                  />
                  <QuickAction
                    icon={Icons.Payment}
                    label="Paiements"
                    description="Gérer vos transactions"
                    color="#16a34a"
                    onClick={() => setActiveTab('payments')}
                  />
                </div>
              </div>

              {/* Projects + Activity */}
              <div className="cd-grid-2">
                {/* Recent Projects */}
                <div className="cd-card">
                  <div className="cd-card__header">
                    <div className="cd-card__title">
                      <Icons.Projects />
                      <span>Projets récents</span>
                    </div>
                    <button className="cd-link" onClick={() => setActiveTab('projects')}>
                      Voir tout <Icons.ArrowRight />
                    </button>
                  </div>
                  {loadingProj ? (
                    <>{[1,2,3].map(i => <SkeletonCard key={i} />)}</>
                  ) : projects.length === 0 ? (
                    <div className="cd-empty-state">
                      <div className="cd-empty-icon"><Icons.Projects /></div>
                      <p>Aucun projet pour l'instant</p>
                      <button className="cd-btn-sm" onClick={() => setActiveTab('post')}>
                        Créer mon premier projet
                      </button>
                    </div>
                  ) : (
                    <div className="cd-projects-feed">
                      {projects.slice(0, 5).map(p => {
                        const s = STATUS_STYLES[p.status] || STATUS_STYLES['OUVERT'];
                        return (
                          <div key={p.id} className="cd-feed-item"
                            onClick={() => { setActiveTab('projects'); }}>
                            <div className="cd-feed-item__dot" style={{ background: s.dot }} />
                            <div className="cd-feed-item__content">
                              <div className="cd-feed-item__title">{p.title}</div>
                              <div className="cd-feed-item__meta">
                                <span>{p.category}</span>
                                <span className="cd-feed-item__sep">·</span>
                                <span>{Number(p.budget).toLocaleString('fr-FR')} DT</span>
                                {p.candidatesCount > 0 && (
                                  <>
                                    <span className="cd-feed-item__sep">·</span>
                                    <span className="cd-feed-item__candidates">
                                      <Icons.Users /> {p.candidatesCount}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                            <span className="cd-status-pill" style={{ background: s.bg, color: s.color }}>
                              {s.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Activity Timeline */}
                <div className="cd-card">
                  <div className="cd-card__header">
                    <div className="cd-card__title">
                      <Icons.Clock />
                      <span>Activité récente</span>
                    </div>
                    {unreadCount > 0 && (
                      <span className="cd-badge-pulse">{unreadCount} nouvelle(s)</span>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div className="cd-empty-state">
                      <div className="cd-empty-icon"><Icons.Bell /></div>
                      <p>Aucune activité récente</p>
                    </div>
                  ) : (
                    <div className="cd-timeline">
                      {notifications.slice(0, 6).map((n, idx) => (
                        <div key={n.id}
                          className={`cd-timeline-item ${!n.isRead ? 'cd-timeline-item--unread' : ''}`}>
                          <div className="cd-timeline-item__line">
                            <div className={`cd-timeline-item__dot cd-tl-dot--${(n.type||'').toLowerCase()}`}>
                              {n.type === 'SUCCESS' ? <Icons.CheckCircle />
                                : n.type === 'WARNING' ? <Icons.AlertCircle />
                                : <Icons.Info />}
                            </div>
                            {idx < notifications.slice(0, 6).length - 1 && (
                              <div className="cd-timeline-item__connector" />
                            )}
                          </div>
                          <div className="cd-timeline-item__body">
                            <p className="cd-timeline-item__text">{n.message}</p>
                            <span className="cd-timeline-item__time">{getTimeAgo(n.createdAt)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Contracts */}
              <div className="cd-section">
                <div className="cd-section__header">
                  <div className="cd-section__title">
                    <Icons.Contract />
                    <span>Projets en cours</span>
                  </div>
                  <button className="cd-link" onClick={() => setActiveTab('contracts')}>
                    Tous les contrats <Icons.ArrowRight />
                  </button>
                </div>

                {loadingContracts ? (
                  <div className="cd-contracts-grid">
                    {[1,2].map(i => <SkeletonCard key={i} />)}
                  </div>
                ) : activeContracts.filter(c => c.status === 'ACTIVE').length === 0 ? (
                  <div className="cd-card cd-card--empty-state">
                    <div className="cd-empty-icon"><Icons.Contract /></div>
                    <h3>Aucun contrat actif</h3>
                    <p>Acceptez une candidature pour démarrer un contrat</p>
                    <button className="cd-btn-sm" onClick={() => setActiveTab('candidates')}>
                      Voir les candidatures
                    </button>
                  </div>
                ) : (
                  <div className="cd-contracts-grid">
                    {activeContracts.filter(c => c.status === 'ACTIVE').slice(0, 4).map(contract => {
                      const pct = contract.completionPercentage || 0;
                      const needsValidation = contract.isCompletedByFreelance && !contract.isClientValidated;
                      const validated = contract.isClientValidated;
                      const daysLeft = getDaysUntil(contract.deadline);

                      return (
                        <div key={contract.id}
                          className={`cd-contract-card ${needsValidation ? 'cd-contract-card--needs-action' : ''} ${validated ? 'cd-contract-card--validated' : ''}`}>

                          {needsValidation && (
                            <div className="cd-contract-card__action-banner">
                              <Icons.AlertCircle />
                              <span>Action requise : validation client</span>
                            </div>
                          )}

                          <div className="cd-contract-card__header">
                            <span className={`cd-status-pill cd-status-pill--${validated ? 'success' : 'active'}`}>
                              <span className="cd-status-pill__dot" />
                              {validated ? 'Validé' : 'En cours'}
                            </span>
                            <span className="cd-contract-card__price">{contract.price?.toLocaleString('fr-FR')} DT</span>
                          </div>

                          <h4 className="cd-contract-card__title">{contract.projectTitle}</h4>

                          <div className="cd-contract-card__freelance">
                            <div className="cd-contract-card__freelance-avatar">
                              {contract.freelanceName?.charAt(0) || 'F'}
                            </div>
                            <div className="cd-contract-card__freelance-info">
                              <span className="cd-contract-card__freelance-name">{contract.freelanceName}</span>
                              {daysLeft !== null && (
                                <span className={`cd-contract-deadline ${daysLeft < 3 ? 'cd-deadline--urgent' : ''}`}>
                                  <Icons.Calendar />
                                  {daysLeft > 0 ? `${daysLeft}j restants` : `${Math.abs(daysLeft)}j de retard`}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="cd-progress-section">
                            <div className="cd-progress-header">
                              <span>Progression</span>
                              <span className="cd-progress-value">{pct}%</span>
                            </div>
                            <div className="cd-progress-track">
                              <div className="cd-progress-fill"
                                style={{ width: `${pct}%`, background: pct >= 100 ? '#16a34a' : `linear-gradient(90deg, #1a56db, #7c3aed)` }} />
                            </div>
                          </div>

                          <div className="cd-contract-card__footer">
                            <button className="cd-btn-sm" onClick={() => setActiveTab('messages')}>
                              <Icons.Messages /> Contacter
                            </button>
                            {needsValidation && (
                              <button className="cd-btn-validate"
                                onClick={() => handleCompleteContract(contract.id, contract.freelanceId, contract.projectTitle)}>
                                <Icons.Check /> Valider le projet
                              </button>
                            )}
                            {validated && (
                              <div className="cd-validated-badge">
                                <Icons.CheckCircle /> Validé
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom Grid: Top Freelancers + Completed */}
              <div className="cd-grid-2">
                {/* Top Freelancers */}
                <div className="cd-card">
                  <div className="cd-card__header">
                    <div className="cd-card__title">
                      <Icons.Award />
                      <span>Top Freelances</span>
                    </div>
                    <button className="cd-link" onClick={() => setActiveTab('freelancers')}>
                      Explorer <Icons.ArrowRight />
                    </button>
                  </div>
                  {loadingAiFreelancers ? (
                    <>{[1,2,3].map(i => <SkeletonCard key={i} />)}</>
                  ) : aiFreelancers.length === 0 ? (
                    <div className="cd-empty-state">
                      <div className="cd-empty-icon"><Icons.Users /></div>
                      <p>Aucune recommandation disponible</p>
                    </div>
                  ) : (
                    <div className="cd-ranking-list">
                      {aiFreelancers.slice(0, 5).map((f, idx) => {
                        const score = freelanceScores[f.userId];
                        const medals = ['#d4af37', '#94a3b8', '#c97d3e'];
                        return (
                          <div key={f.id} className="cd-ranking-item">
                            <div className="cd-ranking-item__rank"
                              style={{ color: medals[idx] || '#cbd5e1' }}>
                              {idx < 3 ? (
                                <svg viewBox="0 0 24 24" width="18" height="18" fill={medals[idx]}>
                                  <circle cx="12" cy="8" r="6" />
                                  <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
                                </svg>
                              ) : (
                                <span>#{idx + 1}</span>
                              )}
                            </div>
                            <div className="cd-ranking-item__avatar">
                              {f.photoUrl
                                ? <img src={`${API_URL}${f.photoUrl}`} alt={f.firstName} />
                                : <span>{f.firstName?.charAt(0)}{f.lastName?.charAt(0)}</span>}
                            </div>
                            <div className="cd-ranking-item__info">
                              <span className="cd-ranking-item__name">{f.firstName} {f.lastName}</span>
                              <span className="cd-ranking-item__domain">{f.mainDomain || 'Freelance'}</span>
                            </div>
                            <div className="cd-ranking-item__score">
                              {score && (
                                <>
                                  <span className="cd-score-num">{score.score}</span>
                                  <span className="cd-score-unit">/100</span>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Completed Projects */}
                <div className="cd-card">
                  <div className="cd-card__header">
                    <div className="cd-card__title">
                      <Icons.CheckCircle />
                      <span>Projets terminés</span>
                    </div>
                    <div className="cd-completed-count">
                      <span>{stats.completedProjects}</span>
                    </div>
                  </div>
                  {stats.completedProjects === 0 ? (
                    <div className="cd-empty-state">
                      <div className="cd-empty-icon"><Icons.Target /></div>
                      <p>Aucun projet terminé pour l'instant</p>
                    </div>
                  ) : (
                    <div className="cd-done-list">
                      {projects.filter(p => ['TERMINE','COMPLETED'].includes(p.status)).slice(0, 5).map(p => (
                        <div key={p.id} className="cd-done-item">
                          <div className="cd-done-item__check"><Icons.Check /></div>
                          <div className="cd-done-item__info">
                            <span className="cd-done-item__title">{p.title}</span>
                            <span className="cd-done-item__meta">
                              {Number(p.budget).toLocaleString('fr-FR')} DT
                              {p.updatedAt && ` · ${new Date(p.updatedAt).toLocaleDateString('fr-FR')}`}
                            </span>
                          </div>
                          <button className="cd-done-item__review"
                            onClick={() => setActiveTab('reviews')}
                            title="Laisser un avis">
                            <Icons.StarEmpty />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* AI Recommendations */}
              <div className="cd-section">
                <div className="cd-section__header">
                  <div className="cd-section__title">
                    <Icons.Sparkles />
                    <span>Recommandés pour vous</span>
                    <span className="cd-section__ai-badge">IA</span>
                  </div>
                  <button className="cd-link" onClick={() => setActiveTab('freelancers')}>
                    Voir plus <Icons.ArrowRight />
                  </button>
                </div>
                {loadingAiFreelancers ? (
                  <div className="cd-freelancers-grid">
                    {[1,2,3].map(i => <SkeletonCard key={i} />)}
                  </div>
                ) : aiFreelancers.length === 0 ? (
                  <div className="cd-card cd-card--empty-state">
                    <div className="cd-empty-icon"><Icons.Sparkles /></div>
                    <p>Postez un projet pour obtenir des recommandations personnalisées</p>
                    <button className="cd-btn-primary" onClick={() => setActiveTab('post')}>
                      <Icons.NewProject /> Poster un projet
                    </button>
                  </div>
                ) : (
                  <div className="cd-freelancers-grid">
                    {aiFreelancers.slice(0, 3).map(f => {
                      const score = freelanceScores[f.userId];
                      return (
                        <div key={f.id} className="cd-freelancer-card">
                          <div className="cd-freelancer-card__top">
                            <div className="cd-freelancer-card__avatar">
                              {f.photoUrl
                                ? <img src={`${API_URL}${f.photoUrl}`} alt={f.firstName} />
                                : <span>{f.firstName?.charAt(0)}{f.lastName?.charAt(0)}</span>}
                            </div>
                            {score && (
                              <div className="cd-freelancer-card__score-badge">
                                <Icons.Star />
                                <span>{score.score}</span>
                              </div>
                            )}
                          </div>
                          <div className="cd-freelancer-card__name">
                            {f.firstName} {f.lastName}
                          </div>
                          <div className="cd-freelancer-card__role">{f.mainDomain || 'Freelance'}</div>
                          <div className="cd-freelancer-card__skills">
                            {(f.skills || []).slice(0, 3).map(s => (
                              <span key={s} className="cd-skill-tag">{s}</span>
                            ))}
                            {(f.skills || []).length > 3 && (
                              <span className="cd-skill-tag cd-skill-tag--more">
                                +{f.skills.length - 3}
                              </span>
                            )}
                          </div>
                          <div className="cd-freelancer-card__footer">
                            <span className="cd-freelancer-card__rate">
                              {f.tjm} DT<span>/j</span>
                            </span>
                            <button className="cd-btn-contact" onClick={() => setActiveTab('messages')}>
                              <Icons.Send /> Contacter
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========== POST PROJECT ========== */}
          {activeTab === 'post' && (
            <PostProjectTab
              onSuccess={() => {
                setActiveTab('projects');
                fetchProjects();
                fetchActiveContracts();
                showToast('Projet publié avec succès !', 'success');
              }}
              navigate={navigate}
            />
          )}

          {/* ========== MES PROJETS ========== */}
          {activeTab === 'projects' && (
            <div className="cd-tab">
              {/* Header */}
              <div className="cd-page-header">
                <div className="cd-page-header__left">
                  <div className="cd-page-header__icon" style={{ '--ph-color': '#1a56db' }}>
                    <Icons.Projects />
                  </div>
                  <div>
                    <h1 className="cd-page-title">Mes projets</h1>
                    <p className="cd-page-subtitle">
                      {filteredProjects.length} projet(s) ·
                      <span className="cd-subtitle-stat cd-subtitle-stat--green">
                        {projects.filter(p => p.status === 'OUVERT').length} ouvert(s)
                      </span>
                      <span className="cd-subtitle-stat cd-subtitle-stat--blue">
                        {projects.filter(p => p.status === 'EN_COURS').length} en cours
                      </span>
                    </p>
                  </div>
                </div>
                <div className="cd-page-header__actions">
                  <div className="cd-view-toggle">
                    <button className={`cd-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                      onClick={() => setViewMode('grid')} title="Vue grille">
                      <Icons.Grid />
                    </button>
                    <button className={`cd-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                      onClick={() => setViewMode('list')} title="Vue liste">
                      <Icons.List />
                    </button>
                  </div>
                  <div className="cd-search-mini">
                    <Icons.Search />
                    <input
                      type="text"
                      placeholder="Rechercher..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <button className="cd-btn-primary" onClick={() => setActiveTab('post')}>
                    <Icons.NewProject /> Nouveau projet
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="cd-filter-bar">
                {[
                  { key: 'ALL',    label: 'Tous',         count: projects.length },
                  { key: 'OUVERT', label: 'Ouverts',      count: projects.filter(p=>p.status==='OUVERT').length,   color: '#16a34a' },
                  { key: 'EN_COURS',label:'En cours',     count: projects.filter(p=>p.status==='EN_COURS').length,  color: '#1a56db' },
                  { key: 'TERMINE', label: 'Terminés',    count: projects.filter(p=>['TERMINE','COMPLETED'].includes(p.status)).length, color: '#94a3b8' },
                ].map(f => (
                  <button key={f.key}
                    className={`cd-filter-chip ${filterStatus === f.key ? 'active' : ''}`}
                    onClick={() => setFilterStatus(f.key)}>
                    {f.color && <span className="cd-chip-dot" style={{ background: f.color }} />}
                    {f.label}
                    <span className="cd-chip-count">{f.count}</span>
                  </button>
                ))}
              </div>

              {/* Projects content */}
              {loadingProj ? (
                <div className={viewMode === 'grid' ? 'cd-projects-grid' : 'cd-projects-list-view'}>
                  {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : projError ? (
                <div className="cd-error-card">
                  <Icons.AlertCircle />
                  <span>{projError}</span>
                  <button className="cd-btn-sm" onClick={fetchProjects}>Réessayer</button>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="cd-card cd-card--empty-state">
                  <div className="cd-empty-icon"><Icons.Projects /></div>
                  <h3>Aucun projet trouvé</h3>
                  <p>
                    {searchTerm ? `Aucun résultat pour "${searchTerm}"` : 'Publiez votre premier projet'}
                  </p>
                  {!searchTerm && (
                    <button className="cd-btn-primary" onClick={() => setActiveTab('post')}>
                      <Icons.NewProject /> Créer un projet
                    </button>
                  )}
                </div>
              ) : viewMode === 'grid' ? (
                <div className="cd-projects-grid">
                  {filteredProjects.map(project => {
                    const st = STATUS_STYLES[project.status] || STATUS_STYLES['OUVERT'];
                    const isExpanded = expandedProjectId === project.id;
                    const daysLeft = getDaysUntil(project.deadline);

                    return (
                      <div key={project.id}
                        className={`cd-project-card cd-project-card--${(project.status || 'ouvert').toLowerCase()}`}>

                        <div className="cd-project-card__header">
                          <span className="cd-status-pill"
                            style={{ background: st.bg, color: st.color }}>
                            <span className="cd-status-pill__dot" style={{ background: st.dot }} />
                            {st.label}
                          </span>
                          <span className="cd-project-budget">
                            <Icons.Wallet />
                            {Number(project.budget).toLocaleString('fr-FR')} DT
                          </span>
                        </div>

                        <h3 className="cd-project-card__title">{project.title}</h3>

                        <div className="cd-project-card__tags">
                          <span className="cd-tag cd-tag--category">
                            <Icons.Briefcase /> {project.category}
                          </span>
                          {project.candidatesCount > 0 && (
                            <span className="cd-tag cd-tag--candidates">
                              <Icons.Users /> {project.candidatesCount}
                            </span>
                          )}
                          {daysLeft !== null && (
                            <span className={`cd-tag ${daysLeft < 3 ? 'cd-tag--urgent' : 'cd-tag--deadline'}`}>
                              <Icons.Calendar />
                              {daysLeft > 0 ? `${daysLeft}j` : 'Expiré'}
                            </span>
                          )}
                        </div>

                        {project.description && (
                          <div className="cd-project-card__desc-wrap">
                            <p className={`cd-project-card__desc ${isExpanded ? 'expanded' : ''}`}>
                              {project.description}
                            </p>
                            {project.description.length > 120 && (
                              <button className="cd-expand-btn"
                                onClick={() => setExpandedProjectId(isExpanded ? null : project.id)}>
                                {isExpanded ? <><Icons.ChevronUp /> Voir moins</> : <><Icons.ChevronDown /> Voir plus</>}
                              </button>
                            )}
                          </div>
                        )}

                        {isExpanded && (
                          <div className="cd-project-details-panel">
                            <div className="cd-detail-item">
                              <Icons.Calendar />
                              <span>Créé le {new Date(project.createdAt).toLocaleDateString('fr-FR')}</span>
                            </div>
                            {project.deadline && (
                              <div className="cd-detail-item">
                                <Icons.Clock />
                                <span>Deadline: {new Date(project.deadline).toLocaleDateString('fr-FR')}</span>
                              </div>
                            )}
                            <div className="cd-detail-item">
                              <Icons.BarChart />
                              <span>ID: #{project.id}</span>
                            </div>
                          </div>
                        )}

                        <div className="cd-project-card__actions">
                          <button className="cd-action-btn cd-action-btn--primary"
                            onClick={() => { setSelectedProjectId(project.id); setActiveTab('candidates'); }}>
                            <Icons.Candidatures />
                            Candidatures
                            {project.candidatesCount > 0 && (
                              <span className="cd-badge">{project.candidatesCount}</span>
                            )}
                          </button>
                          <button className="cd-action-btn"
                            onClick={() => setSelectedProjectForStats(project)}>
                            <Icons.BarChart />
                          </button>
                          <button className="cd-action-btn cd-action-btn--danger"
                            onClick={() => handleDelete(project.id)}>
                            <Icons.Trash />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                // List view
                <div className="cd-projects-list-view">
                  <div className="cd-list-header">
                    <span>Projet</span>
                    <span>Catégorie</span>
                    <span>Budget</span>
                    <span>Candidatures</span>
                    <span>Statut</span>
                    <span>Actions</span>
                  </div>
                  {filteredProjects.map(project => {
                    const st = STATUS_STYLES[project.status] || STATUS_STYLES['OUVERT'];
                    return (
                      <div key={project.id} className="cd-list-row">
                        <div className="cd-list-row__title">
                          <span className="cd-list-row__dot" style={{ background: st.dot }} />
                          <div>
                            <span className="cd-list-row__name">{project.title}</span>
                            {project.deadline && (
                              <span className="cd-list-row__deadline">
                                <Icons.Calendar />
                                {new Date(project.deadline).toLocaleDateString('fr-FR')}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="cd-tag cd-tag--category">{project.category}</span>
                        <span className="cd-list-row__budget">
                          {Number(project.budget).toLocaleString('fr-FR')} DT
                        </span>
                        <span className="cd-list-row__candidates">
                          <Icons.Users />
                          {project.candidatesCount || 0}
                        </span>
                        <span className="cd-status-pill"
                          style={{ background: st.bg, color: st.color }}>
                          {st.label}
                        </span>
                        <div className="cd-list-row__actions">
                          <button className="cd-icon-btn" title="Candidatures"
                            onClick={() => { setSelectedProjectId(project.id); setActiveTab('candidates'); }}>
                            <Icons.Candidatures />
                          </button>
                          <button className="cd-icon-btn" title="Statistiques"
                            onClick={() => setSelectedProjectForStats(project)}>
                            <Icons.BarChart />
                          </button>
                          <button className="cd-icon-btn cd-icon-btn--danger" title="Supprimer"
                            onClick={() => handleDelete(project.id)}>
                            <Icons.Trash />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Stats Modal */}
              {selectedProjectForStats && (
                <div className="cd-modal-overlay" onClick={() => setSelectedProjectForStats(null)}>
                  <div className="cd-modal" onClick={e => e.stopPropagation()}>
                    <div className="cd-modal__header">
                      <div className="cd-modal__title">
                        <Icons.BarChart />
                        <span>Statistiques</span>
                      </div>
                      <button className="cd-modal__close"
                        onClick={() => setSelectedProjectForStats(null)}>
                        <Icons.Close />
                      </button>
                    </div>
                    <div className="cd-modal__body">
                      <div className="cd-modal__project-name">{selectedProjectForStats.title}</div>
                      <div className="cd-modal__stats">
                        {[
                          { label: 'Catégorie',    value: selectedProjectForStats.category || '—' },
                          { label: 'Budget',       value: `${Number(selectedProjectForStats.budget).toLocaleString('fr-FR')} DT`, gold: true },
                          { label: 'Candidatures', value: selectedProjectForStats.candidatesCount || 0 },
                          { label: 'Statut',       value: (STATUS_STYLES[selectedProjectForStats.status] || STATUS_STYLES['OUVERT']).label },
                          { label: 'Créé le',      value: new Date(selectedProjectForStats.createdAt).toLocaleDateString('fr-FR') },
                          selectedProjectForStats.deadline && {
                            label: 'Date limite',
                            value: new Date(selectedProjectForStats.deadline).toLocaleDateString('fr-FR'),
                          },
                        ].filter(Boolean).map((row, i) => (
                          <div key={i} className="cd-modal__stat-row">
                            <span className="cd-modal__stat-label">{row.label}</span>
                            <span className={`cd-modal__stat-value ${row.gold ? 'cd-modal__stat-value--gold' : ''}`}>
                              {row.value}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Mini progress visual */}
                      <div className="cd-modal__visual">
                        <div className="cd-modal__visual-label">Taux de complétion estimé</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                          <RadialProgress
                            value={selectedProjectForStats.status === 'TERMINE' || selectedProjectForStats.status === 'COMPLETED' ? 100
                              : selectedProjectForStats.status === 'EN_COURS' ? 60
                              : selectedProjectForStats.status === 'EN_REVUE' ? 80 : 20}
                            size={64}
                            stroke={5}
                            color="#d4af37"
                          />
                          <div>
                            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                              {selectedProjectForStats.candidatesCount || 0} candidature(s) reçue(s)
                            </p>
                            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                              Budget: {Number(selectedProjectForStats.budget).toLocaleString('fr-FR')} DT
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="cd-modal__footer">
                      <button className="cd-btn-outline"
                        onClick={() => setSelectedProjectForStats(null)}>Fermer</button>
                      <button className="cd-btn-primary"
                        onClick={() => { setSelectedProjectId(selectedProjectForStats.id); setSelectedProjectForStats(null); setActiveTab('candidates'); }}>
                        <Icons.Candidatures /> Voir candidatures
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========== OTHER TABS ========== */}
          {activeTab === 'candidates'  && <CandidaturesTab />}
          {activeTab === 'freelancers' && <FreelancerSearchTab />}
          {activeTab === 'messages'    && <MessagesTab />}
          {activeTab === 'contracts'   && <ContractsTab />}
          {activeTab === 'reviews'     && <ReviewsTab />}

          {/* ========== PAYMENTS ========== */}
          {activeTab === 'payments' && (
            <div className="cd-tab">
              <div className="cd-page-header">
                <div className="cd-page-header__left">
                  <div className="cd-page-header__icon" style={{ '--ph-color': '#d4af37' }}>
                    <Icons.Wallet />
                  </div>
                  <div>
                    <h1 className="cd-page-title">Paiements</h1>
                    <p className="cd-page-subtitle">Gérez vos transactions et contrats</p>
                  </div>
                </div>
              </div>

              {loadingContracts ? (
                <div className="cd-contracts-grid">
                  {[1,2].map(i => <SkeletonCard key={i} />)}
                </div>
              ) : activeContracts.length === 0 ? (
                <div className="cd-card cd-card--empty-state">
                  <div className="cd-empty-icon"><Icons.Wallet /></div>
                  <h3>Aucun contrat en attente</h3>
                  <p>Les contrats actifs apparaîtront ici</p>
                </div>
              ) : (
                <div className="cd-contracts-grid">
                  {activeContracts.map(contract => {
                    const isPaid = paidContracts[contract.id] || false;
                    return (
                      <div key={contract.id}
                        className={`cd-contract-card ${isPaid ? 'cd-contract-card--validated' : ''}`}>
                        <div className="cd-contract-card__header">
                          <span className={`cd-status-pill ${isPaid ? 'cd-status-pill--success' : 'cd-status-pill--active'}`}>
                            <span className="cd-status-pill__dot" />
                            {isPaid ? 'Payé' : 'En attente'}
                          </span>
                          <span className="cd-contract-card__price">
                            {contract.price?.toLocaleString('fr-FR')} DT
                          </span>
                        </div>
                        <h4 className="cd-contract-card__title">{contract.projectTitle}</h4>
                        <div className="cd-contract-card__freelance">
                          <div className="cd-contract-card__freelance-avatar">
                            {contract.freelanceName?.charAt(0) || 'F'}
                          </div>
                          <div className="cd-contract-card__freelance-info">
                            <span className="cd-contract-card__freelance-name">{contract.freelanceName}</span>
                          </div>
                        </div>

                        <div className="cd-payment-summary">
                          <div className="cd-payment-row">
                            <span>Montant HT</span>
                            <span>{(contract.price * 0.8).toLocaleString('fr-FR')} DT</span>
                          </div>
                          <div className="cd-payment-row">
                            <span>Frais plateforme</span>
                            <span>{(contract.price * 0.2).toLocaleString('fr-FR')} DT</span>
                          </div>
                          <div className="cd-payment-row cd-payment-row--total">
                            <span>Total</span>
                            <span>{contract.price?.toLocaleString('fr-FR')} DT</span>
                          </div>
                        </div>

                        <div className="cd-contract-card__footer">
                          {isPaid ? (
                            <div className="cd-validated-badge">
                              <Icons.CheckCircle /> Paiement effectué
                            </div>
                          ) : (
                            <button className="cd-btn-pay"
                              onClick={() => { setSelectedContract(contract); setShowPaymentModal(true); }}>
                              <Icons.Payment />
                              Payer {contract.price?.toLocaleString('fr-FR')} DT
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

          {/* ========== PROFILE ========== */}
          {activeTab === 'profile' && (
            <ClientProfilePage
              onBack={() => setActiveTab('dashboard')}
              onPhotoUpdate={handlePhotoUpdate}
              onNameUpdate={handleNameUpdate}
            />
          )}
        </main>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedContract && (
        <PaymentModal
          contractId={selectedContract.id}
          amount={selectedContract.price}
          clientId={Number(userId)}
          isOpen={showPaymentModal}
          onClose={() => { setShowPaymentModal(false); setSelectedContract(null); }}
          onSuccess={() => {
            setShowPaymentModal(false);
            showToast(`Paiement de ${selectedContract.price?.toLocaleString('fr-FR')} DT effectué !`, 'success');
            setPaidContracts(prev => ({ ...prev, [selectedContract.id]: true }));
            setSelectedContract(null);
            fetchActiveContracts();
          }}
        />
      )}
    </div>
  );
}