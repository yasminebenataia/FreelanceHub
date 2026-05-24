import React, { useState, useEffect } from 'react';
import ContractPage from './ContractPage';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export default function ContractsTab() {
  const token  = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [contracts,       setContracts]       = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [viewingContract, setViewingContract] = useState(null);
  const [filterStatus,    setFilterStatus]    = useState('Tous');

  useEffect(() => {
    fetch(`/api/contracts/freelance/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setContracts(Array.isArray(data) ? data : []))
      .catch(() => setContracts([]))
      .finally(() => setLoading(false));
  }, [userId, token]);

  // ── Si on visualise un contrat ──
  if (viewingContract) {
    return (
      <ContractPage
        proposalId={viewingContract}
        onBack={() => setViewingContract(null)}
      />
    );
  }

  const statusConfig = {
    ACTIVE:    { bg:'#dcfce7', color:'#16a34a', label:'✅ Actif',   icon:'🟢' },
    COMPLETED: { bg:'#dbeafe', color:'#1a56db', label:'🏆 Terminé', icon:'🔵' },
    CANCELLED: { bg:'#fef2f2', color:'#dc2626', label:'❌ Annulé',  icon:'🔴' },
  };

  const filtered = filterStatus === 'Tous'
    ? contracts
    : contracts.filter(c => c.status === filterStatus);

  const stats = {
    total:    contracts.length,
    active:   contracts.filter(c => c.status === 'ACTIVE').length,
    done:     contracts.filter(c => c.status === 'COMPLETED').length,
    revenue:  contracts.reduce((a, c) => a + Number(c.price || 0), 0),
  };

  return (
    <div className="fd-page">

      {/* ── Header ── */}
      <div className="fd-welcome">
        <div>
          <h1 className="fd-welcome__title">📁 Mes Contrats</h1>
          <p className="fd-welcome__sub">
            {contracts.length} contrat(s) au total
          </p>
        </div>
      </div>

      {/* ── Stats cards ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        {[
          { icon:'📁', label:'Total contrats',  value: stats.total,
            color:'#1a56db', bg:'#eff6ff' },
          { icon:'🟢', label:'Actifs',           value: stats.active,
            color:'#16a34a', bg:'#f0fdf4' },
          { icon:'🏆', label:'Terminés',         value: stats.done,
            color:'#7c3aed', bg:'#faf5ff' },
          { icon:'💰', label:'Revenus totaux',
            value: stats.revenue.toLocaleString('fr-FR') + ' DT',
            color:'#f59e0b', bg:'#fffbeb' },
        ].map((s, i) => (
          <div key={i} style={{
            background: s.bg, borderRadius: 16,
            padding: '1.25rem', border: `1px solid ${s.color}30`,
            transition: 'all 0.25s',
          }}>
            <div style={{ fontSize:'1.5rem', marginBottom:6 }}>{s.icon}</div>
            <div style={{
              fontFamily:'Syne,sans-serif', fontWeight:800,
              fontSize:'1.5rem', color: s.color, marginBottom:2,
            }}>
              {s.value}
            </div>
            <div style={{ fontSize:'0.8rem', color:'#64748b', fontWeight:500 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Filtres ── */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.25rem', flexWrap:'wrap' }}>
        {[
          { key:'Tous',      label:'📋 Tous',       count: contracts.length },
          { key:'ACTIVE',    label:'🟢 Actifs',     count: stats.active     },
          { key:'COMPLETED', label:'🏆 Terminés',   count: stats.done       },
          { key:'CANCELLED', label:'❌ Annulés',
            count: contracts.filter(c => c.status === 'CANCELLED').length   },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilterStatus(f.key)}
            style={{
              padding: '6px 16px', borderRadius: '100px',
              border: '1.5px solid',
              borderColor: filterStatus === f.key ? '#1a56db' : '#e2e8f0',
              background:  filterStatus === f.key ? '#1a56db' : 'white',
              color:       filterStatus === f.key ? 'white'   : '#64748b',
              fontWeight: 600, cursor: 'pointer',
              fontSize: '0.8rem', transition: 'all 0.2s',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {f.label}
            <span style={{
              background: filterStatus === f.key
                ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
              color: filterStatus === f.key ? 'white' : '#64748b',
              borderRadius: '100px', padding: '0px 6px',
              fontSize: '0.7rem', fontWeight: 700,
            }}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Liste contrats ── */}
      {loading ? (
        <div style={{ display:'flex', alignItems:'center', gap:10,
          padding:'3rem', color:'#64748b', justifyContent:'center' }}>
          <div className="cd-spinner" />
          <span>Chargement de vos contrats…</span>
        </div>

      ) : filtered.length === 0 ? (
        <div style={{
          background:'white', borderRadius:16, padding:'4rem',
          textAlign:'center', border:'1px solid #e2e8f0',
          boxShadow:'0 1px 3px rgba(0,0,0,0.06)',
        }}>
          <div style={{ fontSize:'4rem', marginBottom:'1rem' }}>📭</div>
          <h3 style={{ fontFamily:'Syne,sans-serif', fontSize:'1.3rem',
            fontWeight:700, marginBottom:'0.5rem', color:'#0f172a' }}>
            Aucun contrat
          </h3>
          <p style={{ color:'#64748b', fontSize:'0.875rem' }}>
            {filterStatus === 'Tous'
              ? 'Vos contrats apparaîtront ici lorsqu\'un client accepte votre candidature'
              : `Aucun contrat avec le statut "${filterStatus}"`}
          </p>
        </div>

      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {filtered.map((c, i) => {
            const sc = statusConfig[c.status] || statusConfig['ACTIVE'];
            const contractNumber = `FP-${String(c.id).padStart(4,'0')}-${new Date(c.createdAt).getFullYear()}`;

            return (
              <div
                key={c.id}
                style={{
                  background: 'white', borderRadius: 16,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                  overflow: 'hidden',
                  transition: 'all 0.25s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(26,86,219,0.1)';
                  e.currentTarget.style.borderColor = '#bfdbfe';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                }}
              >
                {/* Barre colorée en haut */}
                <div style={{
                  height: 4,
                  background: c.status === 'ACTIVE'
                    ? 'linear-gradient(90deg,#1a56db,#3b82f6)'
                    : c.status === 'COMPLETED'
                    ? 'linear-gradient(90deg,#7c3aed,#a78bfa)'
                    : 'linear-gradient(90deg,#ef4444,#fca5a5)',
                }} />

                <div style={{ padding:'1.5rem' }}>
                  <div style={{ display:'flex', alignItems:'flex-start',
                    gap:'1.25rem', flexWrap:'wrap' }}>

                    {/* Icône */}
                    <div style={{
                      width: 52, height: 52, borderRadius: 14,
                      background: 'linear-gradient(135deg,#eff6ff,#dbeafe)',
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '1.4rem',
                      flexShrink: 0, border: '1px solid #bfdbfe',
                    }}>
                      📄
                    </div>

                    {/* Infos principales */}
                    <div style={{ flex:1, minWidth:200 }}>
                      <div style={{ display:'flex', alignItems:'center',
                        gap:8, flexWrap:'wrap', marginBottom:4 }}>
                        <span style={{
                          fontFamily: 'Syne,sans-serif', fontWeight: 800,
                          fontSize: '1rem', color: '#0f172a',
                        }}>
                          {c.projectTitle}
                        </span>
                        <span style={{
                          background: sc.bg, color: sc.color,
                          padding: '2px 10px', borderRadius: '100px',
                          fontSize: '0.72rem', fontWeight: 700,
                        }}>
                          {sc.label}
                        </span>
                      </div>

                      <div style={{ fontSize:'0.78rem', color:'#64748b',
                        marginBottom:'0.75rem' }}>
                        N° {contractNumber} · 📂 {c.projectCategory}
                      </div>

                      {/* Meta infos */}
                      <div style={{ display:'flex', gap:'1rem',
                        flexWrap:'wrap', fontSize:'0.82rem' }}>
                        <div style={{ display:'flex', alignItems:'center',
                          gap:4, color:'#64748b' }}>
                          🏢 <strong style={{ color:'#0f172a' }}>{c.clientName}</strong>
                        </div>
                        <div style={{ display:'flex', alignItems:'center',
                          gap:4, color:'#64748b' }}>
                          ⏱️ {c.duration || 'Durée non précisée'}
                        </div>
                        {c.startDate && (
                          <div style={{ display:'flex', alignItems:'center',
                            gap:4, color:'#64748b' }}>
                            📅 {new Date(c.startDate).toLocaleDateString('fr-FR', {
                              day:'numeric', month:'short', year:'numeric'
                            })}
                            {c.endDate && (
                              <> → {new Date(c.endDate).toLocaleDateString('fr-FR', {
                                day:'numeric', month:'short', year:'numeric'
                              })}</>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Prix + action */}
                    <div style={{ display:'flex', flexDirection:'column',
                      alignItems:'flex-end', gap:'0.75rem', flexShrink:0 }}>
                      <div style={{
                        fontFamily: 'Syne,sans-serif', fontWeight: 800,
                        fontSize: '1.3rem', color: '#16a34a',
                      }}>
                        {Number(c.price).toLocaleString('fr-FR')} DT
                      </div>
                      <button
                        onClick={() => setViewingContract(c.proposalId)}
                        style={{
                          padding: '0.6rem 1.25rem',
                          background: 'linear-gradient(135deg,#1a56db,#3b82f6)',
                          color: 'white', border: 'none', borderRadius: 8,
                          fontWeight: 700, cursor: 'pointer',
                          fontSize: '0.82rem', transition: 'all 0.2s',
                          display: 'flex', alignItems: 'center', gap: 6,
                          boxShadow: '0 2px 8px rgba(26,86,219,0.3)',
                        }}
                      >
                        📄 Voir le contrat
                      </button>
                    </div>
                  </div>

                  {/* Barre progression si actif */}
                  {c.status === 'ACTIVE' && c.startDate && c.endDate && (
                    <div style={{ marginTop:'1rem',
                      paddingTop:'1rem', borderTop:'1px solid #f1f5f9' }}>
                      <div style={{ display:'flex', justifyContent:'space-between',
                        fontSize:'0.75rem', color:'#64748b', marginBottom:6 }}>
                        <span>⏳ Progression de la mission</span>
                        <span style={{ fontWeight:600, color:'#1a56db' }}>
                          {(() => {
                            const start = new Date(c.startDate);
                            const end   = new Date(c.endDate);
                            const now   = new Date();
                            const total = end - start;
                            const done  = now - start;
                            const pct   = Math.min(100, Math.max(0,
                              Math.round((done / total) * 100)
                            ));
                            return pct + '%';
                          })()}
                        </span>
                      </div>
                      <div style={{ height:6, background:'#e2e8f0',
                        borderRadius:100, overflow:'hidden' }}>
                        <div style={{
                          height:'100%',
                          background:'linear-gradient(90deg,#1a56db,#3b82f6)',
                          borderRadius:100,
                          width: (() => {
                            const start = new Date(c.startDate);
                            const end   = new Date(c.endDate);
                            const now   = new Date();
                            const pct   = Math.min(100, Math.max(0,
                              Math.round(((now - start) / (end - start)) * 100)
                            ));
                            return pct + '%';
                          })(),
                          transition: 'width 1s ease',
                        }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}