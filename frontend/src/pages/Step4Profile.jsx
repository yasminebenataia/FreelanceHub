import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
const EXP = ['Débutant (0–1 an)', 'Junior (1–3 ans)', 'Intermédiaire (3–5 ans)', 'Senior (5–8 ans)', 'Expert (8+ ans)'];
const DOMAINS = ['Développement Web', 'Mobile', 'Data / IA', 'DevOps / Cloud', 'Design UI/UX', 'Cybersécurité', 'Gestion de projet', 'Autre'];
const AVAILABILITY = ['Temps plein', 'Mi-temps', 'Week-ends', 'Soir uniquement', 'Projet par projet'];
const WORK_MODE = ['100% Remote', 'Hybride', 'Sur site', 'Peu importe'];
const PROJECT_TYPES = ['Startup / Innovation', 'Entreprise & Corporate', 'ONG / Impact social', 'Administration', 'Tout type'];
const DURATIONS = ['< 1 mois', '1–3 mois', '3–6 mois', '6–12 mois', 'Long terme'];

function ChipGroup({ options, value, onChange, multi }) {
  const toggle = (opt) => {
    if (multi) {
      onChange(value.includes(opt) ? value.filter((x) => x !== opt) : [...value, opt]);
    } else {
      onChange(opt);
    }
  };
  const isSelected = (opt) => (multi ? value.includes(opt) : value === opt);
  return (
    <div className="chips">
      {options.map((opt) => (
        <span key={opt} className={`chip${isSelected(opt) ? ' selected' : ''}`} onClick={() => toggle(opt)}>{opt}</span>
      ))}
    </div>
  );
}

export default function Step4Profile({ formData, updateData, onNext, onBack }) {
  const navigate = useNavigate(); // ✅ ajoute ça
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!formData.experienceLevel || !formData.mainDomain || !formData.availability) {
      setError('Veuillez remplir les champs obligatoires (*)');
      return;
    }
    setLoading(true);
    try {
      await axios.post('/api/freelance/profile', {
        userId: formData.userId,
        skills: formData.skills,
        experienceLevel: formData.experienceLevel,
        mainDomain: formData.mainDomain,
        availability: formData.availability,
        workMode: formData.workMode,
        tjm: formData.tjm,
        projectTypes: formData.projectType,
        missionDuration: formData.missionDuration,
        bio: formData.bio,
      }, { headers: { Authorization: `Bearer ${formData.token}` } });

      // ✅ Redirection vers login après succès
      navigate('/login');

    } catch {
      setError('Erreur lors de la sauvegarde. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step-card" style={{ maxWidth: 620 }}>
      <h1>Complétez votre profil ✏️</h1>
      <p className="subtitle">Ces informations vous permettront d'être mieux mis en avant</p>

      {error && <p className="error-msg" style={{ marginBottom: '1rem' }}>{error}</p>}

      <div className="section-label">PARCOURS</div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>Niveau d'expérience *</label>
        <ChipGroup options={EXP} value={formData.experienceLevel} onChange={(v) => updateData({ experienceLevel: v })} />
      </div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>Domaine principal *</label>
        <ChipGroup options={DOMAINS} value={formData.mainDomain} onChange={(v) => updateData({ mainDomain: v })} />
      </div>

      <div className="section-label">DISPONIBILITÉS</div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>Disponibilité *</label>
        <ChipGroup options={AVAILABILITY} value={formData.availability} onChange={(v) => updateData({ availability: v })} />
      </div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>Mode de travail préféré</label>
        <ChipGroup options={WORK_MODE} value={formData.workMode} onChange={(v) => updateData({ workMode: v })} />
      </div>

      <div className="section-label">TARIFICATION</div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>TJM (Tarif Journalier Moyen) en DT</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <input
            type="range" min={50} max={3000} step={50}
            value={formData.tjm}
            onChange={(e) => updateData({ tjm: Number(e.target.value) })}
            style={{ flex: 1, accentColor: '#6366f1' }}
          />
          <span style={{ fontWeight: 700, color: '#6366f1', minWidth: 90 }}>{formData.tjm} DT/jour</span>
        </div>
      </div>

      <div className="section-label">PRÉFÉRENCES</div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>Type de projet préféré</label>
        <ChipGroup options={PROJECT_TYPES} value={formData.projectType} onChange={(v) => updateData({ projectType: v })} multi />
      </div>

      <div className="field" style={{ marginBottom: '1.25rem' }}>
        <label>Durée de mission préférée</label>
        <ChipGroup options={DURATIONS} value={formData.missionDuration} onChange={(v) => updateData({ missionDuration: v })} />
      </div>

      <div className="section-label">PRÉSENTATION</div>

      <div className="field" style={{ marginBottom: '1.5rem' }}>
        <label>Bio professionnelle (optionnel)</label>
        <textarea
          rows={4}
          placeholder="Ex : Développeur Full Stack avec 5 ans d'expérience en React et Spring Boot..."
          value={formData.bio}
          onChange={(e) => updateData({ bio: e.target.value })}
          style={{ resize: 'vertical' }}
        />
      </div>

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? 'Finalisation...' : 'Finaliser mon inscription 🚀'}
      </button>
      <button className="btn-secondary" onClick={onBack}>← Retour</button>
    </div>
  );
}