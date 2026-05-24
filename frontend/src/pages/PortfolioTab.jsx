// PortfolioTab.jsx
import React, { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Portfolio: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  ),
  Plus: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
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
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
    </svg>
  ),
  Link: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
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
};

const EMPTY_FORM = { title: '', description: '', technologies: '', projectUrl: '', imageUrl: '' };

export default function PortfolioTab() {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/portfolio/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [userId, token]);

  useEffect(() => { fetchPortfolio(); }, [fetchPortfolio]);

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const url = editItem ? `${API_URL}/api/portfolio/${editItem.id}` : `${API_URL}/api/portfolio`;
      const method = editItem ? 'PUT' : 'POST';
      await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, freelanceId: Number(userId) }),
      });
      setSuccess(editItem ? 'Projet modifié !' : 'Projet ajouté !');
      setTimeout(() => setSuccess(''), 3000);
      setShowForm(false);
      setEditItem(null);
      setForm(EMPTY_FORM);
      fetchPortfolio();
    } catch {
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce projet du portfolio ?')) return;
    await fetch(`${API_URL}/api/portfolio/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
    });
    setSuccess('Projet supprimé');
    setTimeout(() => setSuccess(''), 2000);
    fetchPortfolio();
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      title: item.title, description: item.description,
      technologies: item.technologies, projectUrl: item.projectUrl, imageUrl: item.imageUrl,
    });
    setShowForm(true);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '3rem', color: '#64748b' }}>
        <div style={{ width: 24, height: 24 }}><Icons.Loading /></div>
        <span>Chargement du portfolio...</span>
      </div>
    );
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Toast */}
      {success && (
        <div style={{ position: 'fixed', top: 80, right: 20, zIndex: 1000, background: '#16a34a', color: 'white', padding: '12px 20px', borderRadius: 12, fontWeight: 600, fontSize: '0.875rem', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
          ✅ {success}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 28, height: 28, color: '#d4af37' }}><Icons.Portfolio /></span>
            Mon Portfolio
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 4 }}>
            {items.length} projet(s) — Montrez vos réalisations aux clients
          </p>
        </div>
        <button
          onClick={() => { setEditItem(null); setForm(EMPTY_FORM); setShowForm(true); }}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 18px', background: 'linear-gradient(135deg,#1a365d,#2b4c7c)', color: 'white', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
        >
          <span style={{ width: 16, height: 16 }}><Icons.Plus /></span>
          Ajouter un projet
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setShowForm(false)}>
          <div style={{ background: 'white', borderRadius: 20, padding: '2rem', width: '100%', maxWidth: 560, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
            onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.5rem', color: '#0f172a' }}>
              {editItem ? '✏️ Modifier le projet' : '➕ Nouveau projet portfolio'}
            </h2>

            {[
              { label: 'Titre du projet *', key: 'title', placeholder: 'Ex: Application e-commerce React' },
              { label: 'URL du projet', key: 'projectUrl', placeholder: 'https://monprojet.com' },
              { label: "URL de l'image/capture", key: 'imageUrl', placeholder: 'https://image.com/screenshot.png' },
              { label: 'Technologies utilisées', key: 'technologies', placeholder: 'React, Node.js, MongoDB' },
            ].map(field => (
              <div key={field.key} style={{ marginBottom: '1rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6 }}>{field.label}</label>
                <input
                  value={form[field.key]}
                  onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                />
              </div>
            ))}

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6 }}>Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Décrivez le projet, les défis relevés, les résultats..."
                rows={3}
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #e2e8f0', borderRadius: 10, fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowForm(false)} style={{ padding: '0.65rem 1.25rem', background: 'transparent', border: '1.5px solid #e2e8f0', borderRadius: 8, color: '#64748b', cursor: 'pointer', fontWeight: 500 }}>
                Annuler
              </button>
              <button onClick={handleSave} disabled={saving || !form.title.trim()} style={{ padding: '0.65rem 1.4rem', background: saving ? '#94a3b8' : '#1a56db', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer' }}>
                {saving ? 'Sauvegarde...' : editItem ? 'Modifier' : 'Ajouter'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Grid */}
      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: 'white', borderRadius: 16, border: '1px solid #e2e8f0' }}>
          <div style={{ width: 48, height: 48, margin: '0 auto 1rem', color: '#94a3b8' }}><Icons.Inbox /></div>
          <h3 style={{ color: '#0f172a', marginBottom: '0.5rem' }}>Portfolio vide</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1rem' }}>Ajoutez vos meilleures réalisations pour impressionner les clients</p>
          <button onClick={() => { setEditItem(null); setForm(EMPTY_FORM); setShowForm(true); }}
            style={{ padding: '8px 18px', background: '#1a56db', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
            Ajouter mon premier projet
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {items.map(item => (
            <div key={item.id} style={{ background: 'white', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', transition: 'all 0.3s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = '#d4af37'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = '#e2e8f0'; }}>

              {/* Image */}
              {item.imageUrl ? (
                <div style={{ height: 180, overflow: 'hidden', background: '#f8fafc' }}>
                  <img src={item.imageUrl} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
                </div>
              ) : (
                <div style={{ height: 180, background: 'linear-gradient(135deg,#1e3a8a,#1a56db)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '3rem' }}>💼</span>
                </div>
              )}

              <div style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>{item.title}</h3>

                {item.description && (
                  <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5, marginBottom: '0.75rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {item.description}
                  </p>
                )}

                {item.technologies && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: '0.75rem' }}>
                    {item.technologies.split(',').map(t => t.trim()).filter(Boolean).map((tech, i) => (
                      <span key={i} style={{ background: '#eff6ff', color: '#1a56db', padding: '2px 8px', borderRadius: 100, fontSize: '0.7rem', fontWeight: 500 }}>{tech}</span>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
                  {item.projectUrl ? (
                    <a href={item.projectUrl} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: '#1a56db', textDecoration: 'none', fontWeight: 500 }}>
                      <span style={{ width: 14, height: 14 }}><Icons.Link /></span>Voir le projet
                    </a>
                  ) : <span />}

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => openEdit(item)}
                      style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#eff6ff', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#1a56db' }}>
                      <span style={{ width: 14, height: 14 }}><Icons.Edit /></span>
                    </button>
                    <button onClick={() => handleDelete(item.id)}
                      style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fef2f2', border: 'none', borderRadius: 8, cursor: 'pointer', color: '#dc2626' }}>
                      <span style={{ width: 14, height: 14 }}><Icons.Trash /></span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}