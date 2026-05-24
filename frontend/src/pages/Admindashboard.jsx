import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// ── Styles inline (même palette que ClientDashboard) ─────────────────────────
const S = {
  root: { display:'flex', minHeight:'100vh', background:'#f0f4ff', fontFamily:"'Segoe UI',system-ui,sans-serif" },
  sidebar: {
    width: 240, background:'linear-gradient(180deg,#1a56db 0%,#1e40af 100%)',
    display:'flex', flexDirection:'column', padding:'0', position:'fixed',
    top:0, left:0, bottom:0, zIndex:100, boxShadow:'4px 0 24px rgba(26,86,219,0.18)',
  },
  logo: {
    padding:'28px 24px 20px', borderBottom:'1px solid rgba(255,255,255,0.12)',
    color:'#fff', fontSize:20, fontWeight:700, letterSpacing:'-0.5px',
  },
  logoSub: { fontSize:11, opacity:0.7, fontWeight:400, display:'block', marginTop:2 },
  nav: { flex:1, padding:'16px 12px', display:'flex', flexDirection:'column', gap:4 },
  navItem: (active) => ({
    display:'flex', alignItems:'center', gap:12, padding:'10px 14px',
    borderRadius:10, cursor:'pointer', transition:'all 0.15s',
    background: active ? 'rgba(255,255,255,0.18)' : 'transparent',
    color: active ? '#fff' : 'rgba(255,255,255,0.72)',
    fontWeight: active ? 600 : 400, fontSize:14,
    border:'none', width:'100%', textAlign:'left',
  }),
  navIcon: { fontSize:18, width:22, textAlign:'center' },
  footer: { padding:'16px 24px', borderTop:'1px solid rgba(255,255,255,0.12)' },
  footerUser: { color:'rgba(255,255,255,0.8)', fontSize:13 },
  main: { marginLeft:240, flex:1, padding:'32px', minHeight:'100vh' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:32 },
  headerTitle: { fontSize:26, fontWeight:700, color:'#1e293b', margin:0 },
  headerSub: { color:'#64748b', fontSize:14, margin:'4px 0 0' },
  statsGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))', gap:16, marginBottom:32 },
  statCard: (color) => ({
    background:'#fff', borderRadius:14, padding:'20px 24px',
    boxShadow:'0 2px 12px rgba(0,0,0,0.06)', borderTop:`3px solid ${color}`,
  }),
  statVal: { fontSize:32, fontWeight:700, color:'#1e293b', margin:0 },
  statLabel: { fontSize:13, color:'#64748b', margin:'4px 0 0' },
  statIcon: { fontSize:22, marginBottom:8 },
  card: {
    background:'#fff', borderRadius:14, padding:'24px',
    boxShadow:'0 2px 12px rgba(0,0,0,0.06)', marginBottom:20,
  },
  cardTitle: { fontSize:17, fontWeight:600, color:'#1e293b', margin:'0 0 16px', display:'flex', alignItems:'center', gap:8 },
  table: { width:'100%', borderCollapse:'collapse', fontSize:14 },
  th: { padding:'10px 14px', textAlign:'left', background:'#f8fafc', color:'#64748b', fontSize:12, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' },
  td: { padding:'12px 14px', borderBottom:'1px solid #f1f5f9', color:'#334155', verticalAlign:'middle' },
  badge: (bg, color) => ({
    display:'inline-block', background:bg, color:color,
    borderRadius:20, padding:'3px 10px', fontSize:12, fontWeight:600,
  }),
  btnPrimary: { background:'linear-gradient(135deg,#1a56db,#6366f1)', color:'#fff', border:'none', borderRadius:8, padding:'8px 18px', fontSize:13, fontWeight:600, cursor:'pointer' },
  btnDanger: { background:'#fef2f2', color:'#dc2626', border:'1px solid #fca5a5', borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer' },
  btnSuccess: { background:'#f0fdf4', color:'#16a34a', border:'1px solid #86efac', borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer' },
  btnGray: { background:'#f1f5f9', color:'#64748b', border:'1px solid #e2e8f0', borderRadius:8, padding:'6px 14px', fontSize:12, fontWeight:600, cursor:'pointer' },
  searchBar: { padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:14, width:'100%', outline:'none', marginBottom:16 },
  tabs: { display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' },
  tab: (active) => ({
    padding:'7px 18px', borderRadius:20, border:'none', cursor:'pointer', fontSize:13, fontWeight:600,
    background: active ? '#1a56db' : '#f1f5f9',
    color: active ? '#fff' : '#64748b',
    transition:'all 0.15s',
  }),
  alert: { background:'#fef3c7', border:'1px solid #fbbf24', borderRadius:10, padding:'12px 16px', marginBottom:12, display:'flex', alignItems:'flex-start', gap:10 },
  alertIcon: { fontSize:18, flexShrink:0 },
  alertText: { color:'#92400e', fontSize:13, lineHeight:'1.5' },
  modal: { position:'fixed', inset:0, background:'rgba(15,23,42,0.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:999 },
  modalBox: { background:'#fff', borderRadius:16, padding:'32px', width:440, boxShadow:'0 20px 60px rgba(0,0,0,0.2)' },
  modalTitle: { fontSize:18, fontWeight:700, color:'#1e293b', margin:'0 0 16px' },
  textarea: { width:'100%', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'10px 14px', fontSize:14, resize:'vertical', minHeight:80, outline:'none', boxSizing:'border-box' },
  empty: { textAlign:'center', padding:'40px', color:'#94a3b8' },
  spinner: { display:'inline-block', width:18, height:18, border:'2px solid #e2e8f0', borderTopColor:'#1a56db', borderRadius:'50%', animation:'spin 0.7s linear infinite' },
  avatar: (color) => ({
    width:34, height:34, borderRadius:'50%', background:color,
    display:'inline-flex', alignItems:'center', justifyContent:'center',
    color:'#fff', fontWeight:700, fontSize:13, flexShrink:0,
  }),
};

const NAV = [
  { id:'stats',     icon:'📊', label:'Vue d\'ensemble' },
  { id:'users',     icon:'👥', label:'Utilisateurs'    },
  { id:'freelances',icon:'💼', label:'Freelances'      },
  { id:'clients',   icon:'🏢', label:'Clients'         },
  { id:'fraud',     icon:'🛡️', label:'Fraudes détectées'},
  { id:'pending',   icon:'⏳', label:'En attente'      },
];

const STATUS_CONFIG = {
  ACTIVE:               { bg:'#dcfce7', color:'#16a34a', label:'Actif'      },
  BANNED:               { bg:'#fee2e2', color:'#dc2626', label:'Banni'      },
  SUSPENDED:            { bg:'#fff7ed', color:'#ea580c', label:'Suspendu'   },
  PENDING_VERIFICATION: { bg:'#fef9c3', color:'#ca8a04', label:'En attente' },
};

const ROLE_CONFIG = {
  FREELANCE: { bg:'#ede9fe', color:'#7c3aed' },
  CLIENT:    { bg:'#dbeafe', color:'#1a56db' },
  ADMIN:     { bg:'#fce7f3', color:'#db2777' },
};

const avatarColor = (name) => {
  const colors = ['#1a56db','#7c3aed','#16a34a','#ea580c','#db2777','#0891b2'];
  return colors[(name?.charCodeAt(0) || 0) % colors.length];
};

function BanModal({ user, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  return (
    <div style={S.modal} onClick={onClose}>
      <div style={S.modalBox} onClick={e => e.stopPropagation()}>
        <h3 style={S.modalTitle}>⛔ Bannir l'utilisateur</h3>
        <p style={{ color:'#64748b', fontSize:14, marginBottom:16 }}>
          Vous allez bannir <strong>{user.firstName} {user.lastName}</strong> ({user.email}).<br/>
          Un email lui sera envoyé avec la raison.
        </p>
        <label style={{ fontSize:13, fontWeight:600, color:'#475569', display:'block', marginBottom:6 }}>
          Raison du bannissement *
        </label>
        <textarea
          style={S.textarea}
          placeholder="Ex : Violation des conditions d'utilisation, spam, fraude…"
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
        <div style={{ display:'flex', gap:10, marginTop:20, justifyContent:'flex-end' }}>
          <button style={S.btnGray} onClick={onClose}>Annuler</button>
          <button style={S.btnDanger} onClick={() => reason.trim() && onConfirm(reason)} disabled={!reason.trim()}>
            ⛔ Bannir
          </button>
        </div>
      </div>
    </div>
  );
}

function UserTable({ users, onBan, onUnban, onDelete, loading }) {
  if (loading) return <div style={S.empty}><div style={S.spinner} /></div>;
  if (!users.length) return <div style={S.empty}>Aucun utilisateur trouvé.</div>;

  return (
    <div style={{ overflowX:'auto' }}>
      <table style={S.table}>
        <thead>
          <tr>
            {['Utilisateur','Email','Rôle','Statut','Inscrit le','IP','Actions'].map(h => (
              <th key={h} style={S.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map(u => {
            const sc = STATUS_CONFIG[u.accountStatus] || STATUS_CONFIG.ACTIVE;
            const rc = ROLE_CONFIG[u.role] || { bg:'#f1f5f9', color:'#64748b' };
            const initials = `${u.firstName?.[0]||''}${u.lastName?.[0]||''}`.toUpperCase();
            return (
              <tr key={u.id} style={{ transition:'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background=''}>
                <td style={S.td}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={S.avatar(avatarColor(u.firstName))}>
                      {u.photoUrl ? <img src={u.photoUrl} alt="" style={{ width:34, height:34, borderRadius:'50%', objectFit:'cover' }} /> : initials}
                    </div>
                    <div>
                      <div style={{ fontWeight:600, color:'#1e293b' }}>{u.firstName} {u.lastName}</div>
                      <div style={{ fontSize:11, color:'#94a3b8' }}>#{u.id}</div>
                    </div>
                  </div>
                </td>
                <td style={S.td}>{u.email}</td>
                <td style={S.td}><span style={S.badge(rc.bg, rc.color)}>{u.role}</span></td>
                <td style={S.td}><span style={S.badge(sc.bg, sc.color)}>{sc.label}</span></td>
                <td style={{ ...S.td, color:'#94a3b8', fontSize:12 }}>
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '—'}
                </td>
                <td style={{ ...S.td, fontFamily:'monospace', fontSize:12, color:'#94a3b8' }}>
                  {u.registrationIp || '—'}
                </td>
                <td style={S.td}>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                    {u.accountStatus !== 'BANNED' ? (
                      <button style={S.btnDanger} onClick={() => onBan(u)}>⛔ Bannir</button>
                    ) : (
                      <button style={S.btnSuccess} onClick={() => onUnban(u.id)}>✅ Réactiver</button>
                    )}
                    <button style={S.btnGray} onClick={() => onDelete(u.id, u.role)}>🗑</button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate  = useNavigate();
  const adminId   = localStorage.getItem('userId');
  const token     = localStorage.getItem('token');
  const adminName = localStorage.getItem('firstName') || 'Admin';

  const [activeNav, setActiveNav] = useState('stats');
  const [stats,     setStats]     = useState(null);
  const [users,     setUsers]     = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [search,    setSearch]    = useState('');
  const [fraud,     setFraud]     = useState(null);
  const [banModal,  setBanModal]  = useState(null); // user à bannir
  const [toast,     setToast]     = useState('');

  const headers = { 'Content-Type':'application/json', 'X-Admin-Id': adminId, Authorization:`Bearer ${token}` };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  // ── Fetch stats ───────────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    try {
      const res  = await fetch('/api/admin/stats', { headers });
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch {}
  }, [adminId]);

  // ── Fetch users ───────────────────────────────────────────────
  const fetchUsers = useCallback(async (roleFilter = '', statusFilter = '') => {
    setLoading(true);
    try {
      let url = '/api/admin/users';
      const params = new URLSearchParams();
      if (search.trim())    params.set('search', search.trim());
      if (roleFilter)       params.set('role', roleFilter);
      if (statusFilter)     params.set('status', statusFilter);
      if (params.toString()) url += '?' + params.toString();

      const res  = await fetch(url, { headers });
      const data = await res.json();
      if (res.ok) setUsers(Array.isArray(data) ? data : []);
    } catch {}
    finally { setLoading(false); }
  }, [adminId, search]);

  // ── Fetch fraud ───────────────────────────────────────────────
  const fetchFraud = useCallback(async () => {
    try {
      const res  = await fetch('/api/admin/fraud', { headers });
      const data = await res.json();
      if (res.ok) setFraud(data);
    } catch {}
  }, [adminId]);

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (!token || role !== 'ADMIN') { navigate('/login'); return; }
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeNav === 'users')      fetchUsers();
    if (activeNav === 'freelances') fetchUsers('FREELANCE');
    if (activeNav === 'clients')    fetchUsers('CLIENT');
    if (activeNav === 'pending')    fetchUsers('', 'PENDING_VERIFICATION');
    if (activeNav === 'fraud')      fetchFraud();
  }, [activeNav]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(activeNav === 'freelances' ? 'FREELANCE' : activeNav === 'clients' ? 'CLIENT' : '');
  };

  const handleBanConfirm = async (reason) => {
    const u = banModal;
    setBanModal(null);
    try {
      const res = await fetch(`/api/admin/users/${u.id}/ban`, {
        method:'PUT', headers,
        body: JSON.stringify({ reason }),
      });
      if (res.ok) {
        showToast(`✅ ${u.firstName} ${u.lastName} a été banni.`);
        fetchUsers(activeNav === 'freelances' ? 'FREELANCE' : activeNav === 'clients' ? 'CLIENT' : '');
      }
    } catch {}
  };

  const handleUnban = async (userId) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/unban`, { method:'PUT', headers });
      if (res.ok) {
        showToast('✅ Compte réactivé.');
        fetchUsers();
      }
    } catch {}
  };

  const handleDelete = async (userId, role) => {
    if (role === 'ADMIN') return showToast('❌ Impossible de supprimer un admin.');
    if (!window.confirm('Supprimer définitivement cet utilisateur ?')) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method:'DELETE', headers });
      if (res.ok) { showToast('🗑 Utilisateur supprimé.'); fetchUsers(); }
    } catch {}
  };

  const filteredUsers = users.filter(u =>
    !search.trim() ||
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  // ── RENDER ───────────────────────────────────────────────────
  return (
    <div style={S.root}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        body { margin: 0; }
        button:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{
          position:'fixed', top:20, right:20, background:'#1e293b', color:'#fff',
          padding:'12px 20px', borderRadius:10, zIndex:9999, fontSize:14, fontWeight:500,
          boxShadow:'0 8px 24px rgba(0,0,0,0.2)', animation:'fadeIn 0.2s ease',
        }}>
          {toast}
        </div>
      )}

      {/* Ban Modal */}
      {banModal && <BanModal user={banModal} onClose={() => setBanModal(null)} onConfirm={handleBanConfirm} />}

      {/* Sidebar */}
      <aside style={S.sidebar}>
        <div style={S.logo}>
          🚀 FreelanceHub
          <span style={S.logoSub}>Administration</span>
        </div>
        <nav style={S.nav}>
          {NAV.map(item => (
            <button key={item.id} style={S.navItem(activeNav === item.id)}
                    onClick={() => setActiveNav(item.id)}>
              <span style={S.navIcon}>{item.icon}</span>
              {item.label}
              {item.id === 'fraud' && stats?.fraudAlerts?.length > 0 && (
                <span style={{ marginLeft:'auto', background:'#dc2626', color:'#fff', borderRadius:10, padding:'1px 7px', fontSize:11, fontWeight:700 }}>
                  {stats.fraudAlerts.length}
                </span>
              )}
              {item.id === 'pending' && stats?.pendingVerif > 0 && (
                <span style={{ marginLeft:'auto', background:'#f59e0b', color:'#fff', borderRadius:10, padding:'1px 7px', fontSize:11, fontWeight:700 }}>
                  {stats.pendingVerif}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div style={S.footer}>
          <div style={S.footerUser}>👤 {adminName}</div>
          <button style={{ ...S.btnGray, marginTop:10, width:'100%', background:'rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.8)', border:'none' }}
                  onClick={() => { localStorage.clear(); navigate('/login'); }}>
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={S.main}>

        {/* ── Vue d'ensemble ──────────────────────────────────── */}
        {activeNav === 'stats' && (
          <>
            <div style={S.header}>
              <div>
                <h1 style={S.headerTitle}>Vue d'ensemble</h1>
                <p style={S.headerSub}>Tableau de bord administrateur · FreelanceHub</p>
              </div>
              <button style={S.btnPrimary} onClick={fetchStats}>🔄 Actualiser</button>
            </div>

            {stats ? (
              <>
                <div style={S.statsGrid}>
                  {[
                    { icon:'👥', val:stats.totalUsers,      label:'Utilisateurs total',   color:'#1a56db' },
                    { icon:'💼', val:stats.totalFreelances, label:'Freelances',           color:'#7c3aed' },
                    { icon:'🏢', val:stats.totalClients,    label:'Clients',              color:'#16a34a' },
                    { icon:'🆕', val:stats.newUsersToday,   label:'Nouveaux (24h)',       color:'#0891b2' },
                    { icon:'⛔', val:stats.bannedUsers,     label:'Comptes bannis',       color:'#dc2626' },
                    { icon:'⏳', val:stats.pendingVerif,    label:'Email non vérifié',    color:'#f59e0b' },
                  ].map(s => (
                    <div key={s.label} style={S.statCard(s.color)}>
                      <div style={S.statIcon}>{s.icon}</div>
                      <div style={S.statVal}>{s.val ?? '—'}</div>
                      <div style={S.statLabel}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {stats.fraudAlerts?.length > 0 && (
                  <div style={S.card}>
                    <div style={S.cardTitle}>🛡️ Alertes fraude récentes</div>
                    {stats.fraudAlerts.map((a, i) => (
                      <div key={i} style={S.alert}>
                        <span style={S.alertIcon}>⚠️</span>
                        <div style={S.alertText}>
                          <strong>{a.accountCount} comptes</strong> créés depuis l'IP <code>{a.ip}</code>.
                          <button style={{ ...S.btnDanger, marginLeft:12, padding:'2px 10px', fontSize:11 }}
                                  onClick={() => setActiveNav('fraud')}>
                            Voir détails
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={S.empty}><div style={S.spinner} /></div>
            )}
          </>
        )}

        {/* ── Utilisateurs / Freelances / Clients / En attente ── */}
        {['users','freelances','clients','pending'].includes(activeNav) && (
          <>
            <div style={S.header}>
              <div>
                <h1 style={S.headerTitle}>
                  {activeNav === 'users'      && '👥 Tous les utilisateurs'}
                  {activeNav === 'freelances' && '💼 Freelances'}
                  {activeNav === 'clients'    && '🏢 Clients'}
                  {activeNav === 'pending'    && '⏳ Comptes en attente de vérification'}
                </h1>
                <p style={S.headerSub}>{filteredUsers.length} résultat(s)</p>
              </div>
            </div>

            <div style={S.card}>
              <form onSubmit={handleSearch} style={{ display:'flex', gap:10, marginBottom:16 }}>
                <input
                  style={{ ...S.searchBar, margin:0, flex:1 }}
                  placeholder="🔍 Rechercher par nom, prénom ou email…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <button style={S.btnPrimary} type="submit">Rechercher</button>
              </form>

              <UserTable
                users={filteredUsers}
                loading={loading}
                onBan={u => setBanModal(u)}
                onUnban={handleUnban}
                onDelete={handleDelete}
              />
            </div>
          </>
        )}

        {/* ── Fraudes ─────────────────────────────────────────── */}
        {activeNav === 'fraud' && (
          <>
            <div style={S.header}>
              <div>
                <h1 style={S.headerTitle}>🛡️ Détection de fraudes</h1>
                <p style={S.headerSub}>Activités suspectes détectées automatiquement</p>
              </div>
              <button style={S.btnPrimary} onClick={fetchFraud}>🔄 Actualiser</button>
            </div>

            {!fraud ? (
              <div style={S.empty}><div style={S.spinner} /></div>
            ) : (
              <>
                {/* IPs suspectes */}
                <div style={S.card}>
                  <div style={S.cardTitle}>🌐 IPs suspectes (plusieurs comptes)</div>
                  {fraud.suspiciousIps?.length === 0 ? (
                    <div style={S.empty}>✅ Aucune IP suspecte détectée.</div>
                  ) : fraud.suspiciousIps?.map((alert, i) => (
                    <div key={i} style={{ ...S.alert, flexDirection:'column', alignItems:'flex-start' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10, width:'100%' }}>
                        <span style={S.alertIcon}>🌐</span>
                        <div style={{ ...S.alertText, flex:1 }}>
                          IP <strong><code>{alert.ip}</code></strong> — <strong>{alert.accountCount} comptes</strong> enregistrés
                        </div>
                      </div>
                      {alert.users?.length > 0 && (
                        <div style={{ marginTop:10, paddingLeft:28, display:'flex', flexWrap:'wrap', gap:8 }}>
                          {alert.users.map(u => (
                            <div key={u.id} style={{ background:'#fff', border:'1px solid #fbbf24', borderRadius:8, padding:'6px 12px', fontSize:12 }}>
                              <strong>{u.firstName} {u.lastName}</strong> · {u.email} ·{' '}
                              <span style={S.badge(ROLE_CONFIG[u.role]?.bg||'#f1f5f9', ROLE_CONFIG[u.role]?.color||'#64748b')}>{u.role}</span>
                              <button style={{ ...S.btnDanger, marginLeft:8, padding:'2px 8px', fontSize:11 }}
                                      onClick={() => setBanModal(u)}>Bannir</button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Comptes verrouillés */}
                <div style={S.card}>
                  <div style={S.cardTitle}>🔒 Comptes verrouillés (trop de tentatives)</div>
                  {fraud.lockedAccounts?.length === 0 ? (
                    <div style={S.empty}>✅ Aucun compte verrouillé.</div>
                  ) : (
                    <UserTable
                      users={fraud.lockedAccounts}
                      loading={false}
                      onBan={u => setBanModal(u)}
                      onUnban={handleUnban}
                      onDelete={handleDelete}
                    />
                  )}
                </div>

                {/* Comptes non vérifiés depuis +48h */}
                <div style={S.card}>
                  <div style={S.cardTitle}>⏰ Email non vérifié depuis +48h</div>
                  {fraud.staleUnverified?.length === 0 ? (
                    <div style={S.empty}>✅ Aucun compte en attente prolongée.</div>
                  ) : (
                    <UserTable
                      users={fraud.staleUnverified}
                      loading={false}
                      onBan={u => setBanModal(u)}
                      onUnban={handleUnban}
                      onDelete={handleDelete}
                    />
                  )}
                </div>
              </>
            )}
          </>
        )}

      </main>
    </div>
  );
}