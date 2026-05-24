import React, { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const DOMAINS = ['Tous', 'Développement Web', 'Mobile', 'Data / IA',
                 'Design UI/UX', 'DevOps / Cloud', 'Cybersécurité', 'Autre'];

export default function FreelancerSearchTab() {
  const token  = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [search,       setSearch]       = useState('');
  const [filterDomain, setFilterDomain] = useState('Tous');
  const [allFreelancers,  setAllFreelancers]  = useState([]);
  const [aiFreelancers,   setAiFreelancers]   = useState([]);
  const [loadingAll,   setLoadingAll]   = useState(false);
  const [loadingAi,    setLoadingAi]    = useState(true);
  const [activeView,   setActiveView]   = useState('ai');

  // ── NOUVEAUX STATES pour l'invitation ──
  const [inviteModal,  setInviteModal]  = useState(null);
  const [myProjects,   setMyProjects]   = useState([]);
  const [selectedProj, setSelectedProj] = useState('');
  const [inviteMsg,    setInviteMsg]    = useState('');
  const [inviting,     setInviting]     = useState(false);
  const [inviteSuccess,setInviteSuccess]= useState('');
  const [inviteError,  setInviteError]  = useState('');

  // Charger recommandations IA
  useEffect(() => {
    setLoadingAi(true);
    fetch(`/api/profile/freelancers/recommendations/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setAiFreelancers(Array.isArray(data) ? data : []))
      .catch(() => setAiFreelancers([]))
      .finally(() => setLoadingAi(false));
  }, [userId, token]);

  // Charger tous les freelances
  const fetchAll = useCallback(() => {
    setLoadingAll(true);
    const params = new URLSearchParams();
    if (search)                 params.append('search', search);
    if (filterDomain !== 'Tous') params.append('domain', filterDomain);

    fetch(`/api/profile/freelancers?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setAllFreelancers(Array.isArray(data) ? data : []))
      .catch(() => setAllFreelancers([]))
      .finally(() => setLoadingAll(false));
  }, [token, search, filterDomain]);

  useEffect(() => {
    const delay = setTimeout(fetchAll, 400);
    return () => clearTimeout(delay);
  }, [fetchAll]);

  // ── NOUVEL useEffect : charger les projets du client ──
  useEffect(() => {
    fetch(`/api/projects/client/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        const open = Array.isArray(data)
          ? data.filter(p => p.status === 'OUVERT')
          : [];
        setMyProjects(open);
        if (open.length > 0) setSelectedProj(open[0].id);
      })
      .catch(() => {});
  }, [userId, token]);

  // ── NOUVELLE fonction handleInvite ──
  const handleInvite = async () => {
    if (!selectedProj) return;
    setInviting(true);
    setInviteError('');
    try {
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clientId:    Number(userId),
          freelanceId: inviteModal.userId,
          projectId:   Number(selectedProj),
          message:     inviteMsg,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setInviteSuccess(`✅ Invitation envoyée à ${inviteModal.firstName} !`);
      setInviteModal(null);
      setInviteMsg('');
      setTimeout(() => setInviteSuccess(''), 4000);
    } catch (err) {
      setInviteError(err.message || 'Erreur lors de l\'envoi.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="cd-page">
      {/* ── NOUVEAU Toast succès ── */}
      {inviteSuccess && (
        <div style={{
          position:'fixed', top:20, right:20, zIndex:1000,
          background:'#16a34a', color:'white',
          padding:'0.85rem 1.25rem', borderRadius:12,
          fontWeight:600, fontSize:'0.9rem',
          boxShadow:'0 4px 20px rgba(22,163,74,0.3)',
          animation:'slideIn 0.3s ease',
        }}>
          {inviteSuccess}
        </div>
      )}

      <div className="cd-welcome">
        <div>
          <h1 className="cd-welcome__title">Freelances disponibles</h1>
          <p className="cd-welcome__sub">Trouvez le talent idéal pour votre projet</p>
        </div>
      </div>

      {/* Search bar */}
      <div className="cd-card cd-card--full" style={{ marginBottom:'1.25rem', padding:'1rem' }}>
        <div style={{ display:'flex', gap:'1rem', flexWrap:'wrap', alignItems:'center' }}>
          <div className="cd-search" style={{ flex:1, minWidth:250 }}>
            <span>🔍</span>
            <input
              className="cd-search__input"
              placeholder="Rechercher par nom, compétence, domaine…"
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveView('all'); }}
            />
          </div>
          <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap' }}>
            {DOMAINS.map(d => (
              <button
                key={d}
                onClick={() => { setFilterDomain(d); setActiveView('all'); }}
                style={{
                  padding:'5px 12px',
                  borderRadius:'100px',
                  border:'1.5px solid',
                  borderColor: filterDomain === d ? '#1a56db' : '#e2e8f0',
                  background:  filterDomain === d ? '#eff6ff' : 'white',
                  color:       filterDomain === d ? '#1a56db' : '#64748b',
                  fontSize:'0.78rem',
                  fontWeight: 500,
                  cursor:'pointer',
                  transition:'all 0.2s',
                }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* View toggle */}
      <div style={{ display:'flex', gap:'0.75rem', marginBottom:'1.25rem' }}>
        <button
          onClick={() => setActiveView('ai')}
          style={{
            padding:'0.6rem 1.2rem',
            borderRadius:'10px',
            border:'1.5px solid',
            borderColor: activeView === 'ai' ? '#1a56db' : '#e2e8f0',
            background:  activeView === 'ai' ? '#1a56db' : 'white',
            color:       activeView === 'ai' ? 'white' : '#64748b',
            fontWeight:600, cursor:'pointer', fontSize:'0.875rem',
            display:'flex', alignItems:'center', gap:6,
          }}
        >
          ✦ Recommandés par IA
          {aiFreelancers.length > 0 && (
            <span style={{
              background: activeView === 'ai' ? 'rgba(255,255,255,0.3)' : '#1a56db',
              color:'white', borderRadius:'100px',
              padding:'1px 7px', fontSize:'0.72rem',
            }}>
              {aiFreelancers.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveView('all')}
          style={{
            padding:'0.6rem 1.2rem',
            borderRadius:'10px',
            border:'1.5px solid',
            borderColor: activeView === 'all' ? '#1a56db' : '#e2e8f0',
            background:  activeView === 'all' ? '#1a56db' : 'white',
            color:       activeView === 'all' ? 'white' : '#64748b',
            fontWeight:600, cursor:'pointer', fontSize:'0.875rem',
            display:'flex', alignItems:'center', gap:6,
          }}
        >
          👥 Tous les freelances
          {allFreelancers.length > 0 && (
            <span style={{
              background: activeView === 'all' ? 'rgba(255,255,255,0.3)' : '#1a56db',
              color:'white', borderRadius:'100px',
              padding:'1px 7px', fontSize:'0.72rem',
            }}>
              {allFreelancers.length}
            </span>
          )}
        </button>
      </div>

      {/* Vue IA */}
      {activeView === 'ai' && (
        <div>
          <div style={{ marginBottom:'1rem' }}>
            <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:'1rem', fontWeight:700, color:'#0f172a', marginBottom:4 }}>
              🤖 Freelances recommandés par l'IA
            </h2>
            <p style={{ fontSize:'0.85rem', color:'#64748b' }}>
              Basés sur vos projets et besoins actuels
            </p>
          </div>
          {loadingAi ? (
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'2rem', color:'#64748b' }}>
              <div className="cd-spinner" /><span>L'IA analyse vos projets…</span>
            </div>
          ) : aiFreelancers.length === 0 ? (
            <div className="cd-card cd-card--full" style={{ textAlign:'center', padding:'3rem' }}>
              <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🤖</div>
              <p style={{ color:'#64748b' }}>
                Postez un projet pour recevoir des recommandations personnalisées
              </p>
            </div>
          ) : (
            <div className="cd-freelancer-grid cd-freelancer-grid--wide">
              {aiFreelancers.map(f => (
                <FreelancerCard key={f.id} freelancer={f} isAi onInvite={() => {
                  setInviteModal(f);
                  setInviteMsg('');
                  setInviteError('');
                }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Vue tous */}
      {activeView === 'all' && (
        <div>
          <div style={{ marginBottom:'1rem' }}>
            <h2 style={{ fontFamily:'Syne,sans-serif', fontSize:'1rem', fontWeight:700, color:'#0f172a' }}>
              👥 Tous les freelances ({allFreelancers.length})
            </h2>
          </div>
          {loadingAll ? (
            <div style={{ display:'flex', alignItems:'center', gap:10, padding:'2rem', color:'#64748b' }}>
              <div className="cd-spinner" /><span>Chargement…</span>
            </div>
          ) : allFreelancers.length === 0 ? (
            <div className="cd-card cd-card--full" style={{ textAlign:'center', padding:'3rem', color:'#64748b' }}>
              <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>📭</div>
              <p>Aucun freelance trouvé</p>
            </div>
          ) : (
            <div className="cd-freelancer-grid cd-freelancer-grid--wide">
              {allFreelancers.map(f => (
                <FreelancerCard key={f.id} freelancer={f} onInvite={() => {
                  setInviteModal(f);
                  setInviteMsg('');
                  setInviteError('');
                }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── NOUVEAU Modal invitation ── */}
      {inviteModal && (
        <div
          style={{
            position:'fixed', inset:0, background:'rgba(0,0,0,0.5)',
            zIndex:500, display:'flex', alignItems:'center', justifyContent:'center',
          }}
          onClick={() => setInviteModal(null)}
        >
          <div
            style={{
              background:'white', borderRadius:16, padding:'2rem',
              width:'100%', maxWidth:520, boxShadow:'0 20px 60px rgba(0,0,0,0.2)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'1.5rem' }}>
              <div>
                <h2 style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.2rem', marginBottom:4 }}>
                  Inviter un freelance
                </h2>
                <p style={{ color:'#64748b', fontSize:'0.85rem' }}>
                  Proposer un projet à <strong>{inviteModal.firstName} {inviteModal.lastName}</strong>
                </p>
              </div>
              <button
                onClick={() => setInviteModal(null)}
                style={{ background:'none', border:'none', fontSize:'1.2rem', cursor:'pointer', color:'#64748b' }}
              >
                ✕
              </button>
            </div>

            {/* Freelance info */}
            <div style={{
              background:'#f8fafc', borderRadius:10, padding:'0.85rem 1rem',
              marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:'0.75rem',
            }}>
              <div style={{
                width:40, height:40, borderRadius:'50%',
                background:'#1a56db', color:'white',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontWeight:700, fontSize:'0.9rem',
              }}>
                {inviteModal.firstName?.charAt(0)}{inviteModal.lastName?.charAt(0)}
              </div>
              <div>
                <div style={{ fontWeight:600, fontSize:'0.9rem' }}>
                  {inviteModal.firstName} {inviteModal.lastName}
                </div>
                <div style={{ fontSize:'0.78rem', color:'#64748b' }}>
                  {inviteModal.mainDomain} · {inviteModal.tjm ? `${inviteModal.tjm} DT/j` : '—'}
                </div>
              </div>
            </div>

            {/* Choisir le projet */}
            <div style={{ marginBottom:'1.25rem' }}>
              <label style={{ fontSize:'0.82rem', fontWeight:500, color:'#64748b', display:'block', marginBottom:6 }}>
                Choisir un projet <span style={{ color:'#ef4444' }}>*</span>
              </label>
              {myProjects.length === 0 ? (
                <div style={{
                  padding:'0.75rem 1rem', background:'#fef3c7',
                  borderRadius:8, fontSize:'0.85rem', color:'#92400e',
                }}>
                  ⚠️ Vous n'avez aucun projet ouvert.
                  <button
                    style={{ background:'none', border:'none', color:'#1a56db',
                      cursor:'pointer', marginLeft:8, fontWeight:600 }}
                    onClick={() => setInviteModal(null)}
                  >
                    Créer un projet →
                  </button>
                </div>
              ) : (
                <select
                  value={selectedProj}
                  onChange={e => setSelectedProj(e.target.value)}
                  style={{
                    width:'100%', padding:'0.75rem 1rem',
                    border:'1.5px solid #e2e8f0', borderRadius:10,
                    fontFamily:'DM Sans,sans-serif', fontSize:'0.9rem',
                    color:'#0f172a', background:'#f8fafc', outline:'none',
                  }}
                >
                  {myProjects.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title} — {p.budget} DT
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Message */}
            <div style={{ marginBottom:'1.5rem' }}>
              <label style={{ fontSize:'0.82rem', fontWeight:500, color:'#64748b', display:'block', marginBottom:6 }}>
                Message (optionnel)
              </label>
              <textarea
                rows={4}
                value={inviteMsg}
                onChange={e => setInviteMsg(e.target.value)}
                placeholder={`Bonjour ${inviteModal.firstName}, j'ai un projet qui correspond à votre profil…`}
                style={{
                  width:'100%', padding:'0.75rem 1rem',
                  border:'1.5px solid #e2e8f0', borderRadius:10,
                  fontFamily:'DM Sans,sans-serif', fontSize:'0.875rem',
                  color:'#0f172a', background:'#f8fafc', outline:'none',
                  resize:'vertical',
                }}
              />
            </div>

            {/* Erreur */}
            {inviteError && (
              <div style={{
                background:'#fef2f2', border:'1px solid #fecaca',
                color:'#dc2626', padding:'0.75rem 1rem',
                borderRadius:8, fontSize:'0.875rem', marginBottom:'1rem',
              }}>
                ⚠️ {inviteError}
              </div>
            )}

            {/* Actions */}
            <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end' }}>
              <button
                onClick={() => setInviteModal(null)}
                style={{
                  padding:'0.65rem 1.25rem', background:'transparent',
                  border:'1.5px solid #e2e8f0', borderRadius:8,
                  color:'#64748b', cursor:'pointer', fontWeight:500,
                }}
              >
                Annuler
              </button>
              <button
                onClick={handleInvite}
                disabled={inviting || myProjects.length === 0}
                style={{
                  padding:'0.65rem 1.4rem',
                  background: inviting || myProjects.length === 0 ? '#94a3b8' : '#1a56db',
                  color:'white', border:'none', borderRadius:8,
                  fontWeight:600, cursor: inviting ? 'not-allowed' : 'pointer',
                  display:'flex', alignItems:'center', gap:8,
                }}
              >
                {inviting ? '⏳ Envoi…' : '📨 Envoyer l\'invitation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Freelancer Card ──────────────────────────────────────
function FreelancerCard({ freelancer: f, isAi, onInvite }) {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';
  const initials = `${f.firstName?.charAt(0) || ''}${f.lastName?.charAt(0) || ''}`.toUpperCase();
  const colors   = ['#1a56db','#7c3aed','#16a34a','#f59e0b','#ef4444','#06b6d4'];
  const color    = colors[(f.userId || f.id) % colors.length];

  return (
    <div className="cd-freelancer-card" style={{ position:'relative' }}>

      {isAi && (
        <div style={{
          position:'absolute', top:10, right:10,
          background:'linear-gradient(135deg,#1a56db,#7c3aed)',
          color:'white', fontSize:'0.65rem', fontWeight:700,
          padding:'2px 8px', borderRadius:'100px',
        }}>
          ✦ IA Match
        </div>
      )}

      <div className="cd-freelancer-card__top">
        <div className="cd-freelancer-avatar" style={{ background: color, position:'relative' }}>
          {f.photoUrl ? (
            <img
              src={`${API_URL}${f.photoUrl}`}
              alt={f.firstName}
              style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }}
              onError={e => { e.target.style.display='none'; }}
            />
          ) : initials}
        </div>
      </div>

      <div className="cd-freelancer-card__name">
        {f.firstName} {f.lastName}
      </div>
      <div className="cd-freelancer-card__role">
        {f.mainDomain || 'Freelance'}
      </div>

      {f.bio && (
        <p style={{
          fontSize:'0.78rem', color:'#64748b',
          margin:'0.4rem 0 0.75rem', lineHeight:1.5,
          display:'-webkit-box', WebkitLineClamp:2,
          WebkitBoxOrient:'vertical', overflow:'hidden',
        }}>
          {f.bio}
        </p>
      )}

      <div className="cd-freelancer-card__skills">
        {(f.skills || []).slice(0, 3).map(s => (
          <span key={s} className="cd-skill-tag">{s}</span>
        ))}
        {(f.skills || []).length > 3 && (
          <span className="cd-skill-tag">+{f.skills.length - 3}</span>
        )}
      </div>

      <div className="cd-freelancer-card__footer">
        <div>
          <div style={{ fontSize:'0.85rem', fontWeight:700, color:'#0f172a' }}>
            {f.tjm ? `${f.tjm} DT/j` : '—'}
          </div>
          <div style={{ fontSize:'0.72rem', color:'#64748b' }}>
            {f.experienceLevel || ''}
          </div>
        </div>
        <button
          className="cd-btn-sm"
          onClick={onInvite}
        >
          Inviter
        </button>
      </div>
    </div>
  );
}