import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export default function ContractPage({ proposalId, onBack }) {
  const token = localStorage.getItem('token');
  const [contract, setContract] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  useEffect(() => {
    fetch(`/api/contracts/proposal/${proposalId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => {
        if (data.id) setContract(data);
        else setError('Contrat introuvable.');
      })
      .catch(() => setError('Erreur chargement contrat.'))
      .finally(() => setLoading(false));
  }, [proposalId, token]);

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center',
      gap:12, padding:'4rem', color:'#64748b' }}>
      <div className="cd-spinner" />
      <span>Chargement du contrat…</span>
    </div>
  );

  if (error) return (
    <div style={{ textAlign:'center', padding:'4rem', color:'#dc2626' }}>
      <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>⚠️</div>
      <p>{error}</p>
      <button onClick={onBack} style={{ marginTop:'1rem',
        padding:'0.65rem 1.4rem', background:'#1a56db', color:'white',
        border:'none', borderRadius:8, cursor:'pointer', fontWeight:600 }}>
        ← Retour
      </button>
    </div>
  );

  if (!contract) return null;

  const statusConfig = {
    ACTIVE:    { bg:'#dcfce7', color:'#16a34a', label:'✅ Actif'    },
    COMPLETED: { bg:'#dbeafe', color:'#1a56db', label:'🏆 Terminé'  },
    CANCELLED: { bg:'#fef2f2', color:'#dc2626', label:'❌ Annulé'   },
  };
  const sc = statusConfig[contract.status] || statusConfig['ACTIVE'];

  const contractNumber = `FP-${String(contract.id).padStart(4, '0')}-${new Date(contract.createdAt).getFullYear()}`;

  return (
    <div style={{ maxWidth:860, margin:'0 auto', animation:'pageIn 0.35s ease both' }}>

      {/* ── Bouton retour ── */}
      <div style={{ marginBottom:'1.5rem' }}>
        <button
          onClick={onBack}
          style={{ background:'none', border:'none', color:'#1a56db',
            cursor:'pointer', fontWeight:600, fontSize:'0.875rem',
            display:'flex', alignItems:'center', gap:6 }}
        >
          ← Retour à mes proposals
        </button>
      </div>

      {/* ════ CONTRAT ════ */}
      <div style={{
        background:'white', borderRadius:20,
        boxShadow:'0 8px 40px rgba(26,86,219,0.12)',
        overflow:'hidden', border:'1px solid #e2e8f0',
      }}>

        {/* ── Header contrat ── */}
        <div style={{
          background:'linear-gradient(135deg,#1e3a8a 0%,#1a56db 50%,#3b82f6 100%)',
          padding:'2.5rem',
          position:'relative', overflow:'hidden',
        }}>
          {/* Décoration */}
          <div style={{ position:'absolute', top:-40, right:-40,
            width:200, height:200, borderRadius:'50%',
            background:'rgba(255,255,255,0.05)' }} />
          <div style={{ position:'absolute', bottom:-60, left:-20,
            width:150, height:150, borderRadius:'50%',
            background:'rgba(255,255,255,0.04)' }} />

          <div style={{ position:'relative', zIndex:1 }}>
            <div style={{ display:'flex', justifyContent:'space-between',
              alignItems:'flex-start', flexWrap:'wrap', gap:'1rem' }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:12,
                  marginBottom:'0.75rem' }}>
                  <div style={{ background:'rgba(255,255,255,0.15)',
                    borderRadius:12, padding:'10px 14px',
                    fontSize:'1.5rem' }}>
                    📄
                  </div>
                  <div>
                    <div style={{ color:'rgba(255,255,255,0.7)',
                      fontSize:'0.78rem', fontWeight:600,
                      textTransform:'uppercase', letterSpacing:'0.1em' }}>
                      Contrat de prestation
                    </div>
                    <div style={{ color:'white', fontFamily:'Syne,sans-serif',
                      fontWeight:800, fontSize:'1.4rem', marginTop:2 }}>
                      FreelancePro
                    </div>
                  </div>
                </div>
                <div style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.82rem' }}>
                  N° {contractNumber}
                </div>
              </div>

              <div style={{ textAlign:'right' }}>
                <span style={{
                  background: sc.bg, color: sc.color,
                  padding:'6px 16px', borderRadius:'100px',
                  fontSize:'0.82rem', fontWeight:700,
                }}>
                  {sc.label}
                </span>
                <div style={{ color:'rgba(255,255,255,0.6)',
                  fontSize:'0.78rem', marginTop:8 }}>
                  Signé le {new Date(contract.createdAt).toLocaleDateString('fr-FR', {
                    day:'numeric', month:'long', year:'numeric'
                  })}
                </div>
              </div>
            </div>

            {/* Titre projet */}
            <div style={{ marginTop:'1.5rem', padding:'1rem 1.25rem',
              background:'rgba(255,255,255,0.1)', borderRadius:12,
              borderLeft:'4px solid rgba(255,255,255,0.4)' }}>
              <div style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.75rem',
                fontWeight:600, marginBottom:4, textTransform:'uppercase',
                letterSpacing:'0.05em' }}>
                Projet
              </div>
              <div style={{ color:'white', fontFamily:'Syne,sans-serif',
                fontWeight:700, fontSize:'1.1rem' }}>
                {contract.projectTitle}
              </div>
              <div style={{ color:'rgba(255,255,255,0.6)', fontSize:'0.82rem', marginTop:3 }}>
                📂 {contract.projectCategory}
              </div>
            </div>
          </div>
        </div>

        {/* ── Corps du contrat ── */}
        <div style={{ padding:'2rem' }}>

          {/* Parties */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr',
            gap:'1.25rem', marginBottom:'2rem' }}>

            {/* Client */}
            <div style={{ background:'#f8fafc', borderRadius:14,
              padding:'1.25rem', border:'1px solid #e2e8f0' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8,
                marginBottom:'0.85rem' }}>
                <div style={{ background:'#1a56db', borderRadius:8,
                  padding:'6px 8px', fontSize:'0.9rem' }}>
                  🏢
                </div>
                <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700,
                  fontSize:'0.82rem', color:'#64748b',
                  textTransform:'uppercase', letterSpacing:'0.05em' }}>
                  Le Client
                </div>
              </div>
              <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800,
                fontSize:'1rem', color:'#0f172a', marginBottom:4 }}>
                {contract.clientName}
              </div>
              <div style={{ fontSize:'0.82rem', color:'#64748b',
                display:'flex', alignItems:'center', gap:6 }}>
                ✉️ {contract.clientEmail}
              </div>
            </div>

            {/* Freelance */}
            <div style={{ background:'#f0fdf4', borderRadius:14,
              padding:'1.25rem', border:'1px solid #bbf7d0' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8,
                marginBottom:'0.85rem' }}>
                <div style={{ background:'#16a34a', borderRadius:8,
                  padding:'6px 8px', fontSize:'0.9rem' }}>
                  👨‍💻
                </div>
                <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700,
                  fontSize:'0.82rem', color:'#16a34a',
                  textTransform:'uppercase', letterSpacing:'0.05em' }}>
                  Le Freelance
                </div>
              </div>
              <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800,
                fontSize:'1rem', color:'#0f172a', marginBottom:4 }}>
                {contract.freelanceName}
              </div>
              <div style={{ fontSize:'0.82rem', color:'#64748b',
                display:'flex', alignItems:'center', gap:6 }}>
                ✉️ {contract.freelanceEmail}
              </div>
            </div>
          </div>

          {/* Détails financiers et durée */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)',
            gap:'1rem', marginBottom:'2rem' }}>

            {/* Prix */}
            <div style={{ background:'linear-gradient(135deg,#eff6ff,#dbeafe)',
              borderRadius:14, padding:'1.25rem',
              border:'1px solid #bfdbfe', textAlign:'center' }}>
              <div style={{ fontSize:'1.5rem', marginBottom:6 }}>💰</div>
              <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800,
                fontSize:'1.4rem', color:'#1a56db' }}>
                {Number(contract.price).toLocaleString('fr-FR')} DT
              </div>
              <div style={{ fontSize:'0.78rem', color:'#64748b',
                fontWeight:600, marginTop:4 }}>
                Montant total
              </div>
            </div>

            {/* Durée */}
            <div style={{ background:'linear-gradient(135deg,#faf5ff,#ede9fe)',
              borderRadius:14, padding:'1.25rem',
              border:'1px solid #ddd6fe', textAlign:'center' }}>
              <div style={{ fontSize:'1.5rem', marginBottom:6 }}>⏱️</div>
              <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800,
                fontSize:'1rem', color:'#7c3aed' }}>
                {contract.duration || 'Non précisé'}
              </div>
              <div style={{ fontSize:'0.78rem', color:'#64748b',
                fontWeight:600, marginTop:4 }}>
                Durée estimée
              </div>
            </div>

            {/* Dates */}
            <div style={{ background:'linear-gradient(135deg,#f0fdf4,#dcfce7)',
              borderRadius:14, padding:'1.25rem',
              border:'1px solid #bbf7d0', textAlign:'center' }}>
              <div style={{ fontSize:'1.5rem', marginBottom:6 }}>📅</div>
              <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800,
                fontSize:'0.9rem', color:'#16a34a' }}>
                {contract.startDate
                  ? new Date(contract.startDate).toLocaleDateString('fr-FR', {
                      day:'numeric', month:'short'
                    })
                  : '—'}
                {contract.endDate && (
                  <> → {new Date(contract.endDate).toLocaleDateString('fr-FR', {
                    day:'numeric', month:'short', year:'numeric'
                  })}</>
                )}
              </div>
              <div style={{ fontSize:'0.78rem', color:'#64748b',
                fontWeight:600, marginTop:4 }}>
                Période de mission
              </div>
            </div>
          </div>

          {/* Description projet */}
          {contract.projectDescription && (
            <div style={{ marginBottom:'2rem' }}>
              <h3 style={{ fontFamily:'Syne,sans-serif', fontWeight:700,
                fontSize:'0.95rem', color:'#0f172a', marginBottom:'0.85rem',
                display:'flex', alignItems:'center', gap:8 }}>
                📋 Description du projet
              </h3>
              <div style={{ background:'#f8fafc', borderRadius:12,
                padding:'1.25rem', fontSize:'0.875rem', color:'#374151',
                lineHeight:1.7, border:'1px solid #e2e8f0' }}>
                {contract.projectDescription}
              </div>
            </div>
          )}

          {/* Conditions */}
          {contract.terms && (
            <div style={{ marginBottom:'2rem' }}>
              <h3 style={{ fontFamily:'Syne,sans-serif', fontWeight:700,
                fontSize:'0.95rem', color:'#0f172a', marginBottom:'0.85rem',
                display:'flex', alignItems:'center', gap:8 }}>
                ⚖️ Conditions du contrat
              </h3>
              <div style={{ background:'#fffbeb', borderRadius:12,
                padding:'1.25rem', fontSize:'0.875rem', color:'#374151',
                lineHeight:1.8, border:'1px solid #fde68a',
                borderLeft:'4px solid #f59e0b' }}>
                {contract.terms}
              </div>
            </div>
          )}

          {/* Engagements */}
          <div style={{ marginBottom:'2rem' }}>
            <h3 style={{ fontFamily:'Syne,sans-serif', fontWeight:700,
              fontSize:'0.95rem', color:'#0f172a', marginBottom:'0.85rem',
              display:'flex', alignItems:'center', gap:8 }}>
              🤝 Engagements mutuels
            </h3>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
              <div style={{ background:'#f8fafc', borderRadius:12,
                padding:'1.25rem', border:'1px solid #e2e8f0' }}>
                <div style={{ fontWeight:700, fontSize:'0.85rem',
                  color:'#1a56db', marginBottom:'0.75rem',
                  display:'flex', alignItems:'center', gap:6 }}>
                  🏢 Engagements du client
                </div>
                {[
                  '✅ Payer le montant convenu à la livraison',
                  '✅ Fournir les ressources nécessaires',
                  '✅ Valider les livrables dans les délais',
                  '✅ Respecter les droits du freelance',
                ].map((item, i) => (
                  <div key={i} style={{ fontSize:'0.82rem', color:'#374151',
                    padding:'0.35rem 0', borderBottom: i < 3 ? '1px solid #f1f5f9' : 'none' }}>
                    {item}
                  </div>
                ))}
              </div>
              <div style={{ background:'#f0fdf4', borderRadius:12,
                padding:'1.25rem', border:'1px solid #bbf7d0' }}>
                <div style={{ fontWeight:700, fontSize:'0.85rem',
                  color:'#16a34a', marginBottom:'0.75rem',
                  display:'flex', alignItems:'center', gap:6 }}>
                  👨‍💻 Engagements du freelance
                </div>
                {[
                  '✅ Livrer le projet dans les délais',
                  '✅ Respecter les spécifications',
                  '✅ Assurer un suivi régulier',
                  '✅ Garantir la confidentialité',
                ].map((item, i) => (
                  <div key={i} style={{ fontSize:'0.82rem', color:'#374151',
                    padding:'0.35rem 0', borderBottom: i < 3 ? '1px solid #dcfce7' : 'none' }}>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Signature */}
          <div style={{ background:'linear-gradient(135deg,#f8fafc,#eff6ff)',
            borderRadius:16, padding:'1.5rem',
            border:'1px solid #dbeafe', marginBottom:'1.5rem' }}>
            <h3 style={{ fontFamily:'Syne,sans-serif', fontWeight:700,
              fontSize:'0.9rem', color:'#0f172a', marginBottom:'1rem',
              textAlign:'center' }}>
              ✍️ Signatures électroniques
            </h3>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem' }}>
              {[
                { name: contract.clientName,   role: 'Client',   color: '#1a56db', bg: '#eff6ff' },
                { name: contract.freelanceName, role: 'Freelance', color: '#16a34a', bg: '#f0fdf4' },
              ].map((party, i) => (
                <div key={i} style={{ textAlign:'center' }}>
                  <div style={{ background: party.bg, borderRadius:10,
                    padding:'1rem', border:`1px dashed ${party.color}40`,
                    marginBottom:'0.5rem' }}>
                    <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700,
                      fontSize:'1.1rem', color: party.color,
                      fontStyle:'italic', letterSpacing:'0.05em' }}>
                      {party.name}
                    </div>
                  </div>
                  <div style={{ fontSize:'0.75rem', color:'#64748b' }}>
                    {party.role} · Signé électroniquement
                  </div>
                  <div style={{ fontSize:'0.72rem', color:'#94a3b8', marginTop:2 }}>
                    {new Date(contract.createdAt).toLocaleDateString('fr-FR', {
                      day:'numeric', month:'long', year:'numeric'
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div style={{ textAlign:'center', padding:'1rem',
            borderTop:'1px solid #e2e8f0' }}>
            <div style={{ fontSize:'0.75rem', color:'#94a3b8', marginBottom:'1rem' }}>
              Ce contrat a été généré automatiquement par FreelancePro · N° {contractNumber}
            </div>
            <div style={{ display:'flex', gap:'0.75rem',
              justifyContent:'center', flexWrap:'wrap' }}>
              <button
                onClick={() => window.print()}
                style={{ padding:'0.65rem 1.4rem', background:'#1a56db',
                  color:'white', border:'none', borderRadius:8,
                  fontWeight:600, cursor:'pointer', fontSize:'0.875rem',
                  display:'flex', alignItems:'center', gap:6 }}
              >
                🖨️ Imprimer le contrat
              </button>
              <button
                onClick={onBack}
                style={{ padding:'0.65rem 1.4rem', background:'transparent',
                  color:'#64748b', border:'1.5px solid #e2e8f0',
                  borderRadius:8, fontWeight:500, cursor:'pointer',
                  fontSize:'0.875rem' }}
              >
                ← Retour
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}