import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // ✅ ajoute cet import
/* ── Options ── */
const COMPANY_TYPES = ['Startup', 'PME', 'Grande entreprise', 'Agence', 'Association', 'Indépendant'];
const TEAM_SIZES    = ['Solo', '2–10', '11–50', '51–200', '200+'];
const TALENT_TYPES  = ['Développeur', 'Designer', 'Data Scientist', 'Chef de projet', 'Consultant', 'Autre'];
const BUDGETS       = ['< 1 000 DT', '1 000 – 3 000 DT', '3 000 – 8 000 DT', '8 000 – 20 000 DT', '> 20 000 DT'];
const URGENCIES     = ['Immédiatement', 'Dans 2 semaines', 'Dans 1 mois', 'Pas urgent'];

function ChipGroup({ options, selected, onToggle }) {
  return (
    <div className="chip-group">
      {options.map(opt => (
        <button
          key={opt}
          className={`chip${selected === opt ? ' selected' : ''}`}
          onClick={() => onToggle(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

export default function Step2ProfileClient({ data, update, onNext, onBack }) {
  const navigate = useNavigate(); // ✅ ajoute ça
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async () => {
    if (!data.companyType || !data.talentType) {
      setError('Veuillez remplir les champs obligatoires (*)');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const token  = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');

      const res = await fetch('/api/client/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          userId,
          companyName: data.companyName,
          companyType: data.companyType,
          teamSize:    data.teamSize,
          talentType:  data.talentType,
          budget:      data.budget,
          urgency:     data.urgency,
          description: data.description,
        }),
      });

      if (!res.ok) throw new Error();
      navigate('/login'); // ✅ redirection vers login
    } catch {
      // Mode démo — passe quand même
       navigate('/login'); // ✅ mode démo — redirige quand même
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="step-title">Parlez-nous de vous 🏢</h1>
      <p className="step-sub">Ces informations nous permettront de vous proposer les meilleurs talents</p>

      {error && (
        <div className="alert-error">
          ⚠️ {error}
        </div>
      )}

      {/* ── ENTREPRISE ── */}
      <div className="profile-section">
        <div className="profile-section-label">ENTREPRISE</div>

        {/* Nom de l'entreprise */}
        <div className="form-group">
          <label className="form-label">Nom de l'entreprise</label>
          <input
            type="text"
            className="form-input"
            placeholder="Ex : Acme Corp, TechVision…"
            value={data.companyName}
            onChange={e => update({ companyName: e.target.value })}
          />
        </div>

        <div className="profile-field">
          <div className="profile-field-label">
            Type d'entreprise <span>*</span>
          </div>
          <ChipGroup
            options={COMPANY_TYPES}
            selected={data.companyType}
            onToggle={v => { update({ companyType: v }); setError(''); }}
          />
        </div>

        <div className="profile-field">
          <div className="profile-field-label">Taille de l'équipe</div>
          <ChipGroup
            options={TEAM_SIZES}
            selected={data.teamSize}
            onToggle={v => update({ teamSize: v })}
          />
        </div>
      </div>

      {/* ── BESOINS ── */}
      <div className="profile-section">
        <div className="profile-section-label">BESOINS</div>

        <div className="profile-field">
          <div className="profile-field-label">
            Type de talent recherché <span>*</span>
          </div>
          <ChipGroup
            options={TALENT_TYPES}
            selected={data.talentType}
            onToggle={v => { update({ talentType: v }); setError(''); }}
          />
        </div>

        <div className="profile-field">
          <div className="profile-field-label">Budget mensuel approximatif</div>
          <ChipGroup
            options={BUDGETS}
            selected={data.budget}
            onToggle={v => update({ budget: v })}
          />
        </div>

        <div className="profile-field">
          <div className="profile-field-label">Urgence du recrutement</div>
          <ChipGroup
            options={URGENCIES}
            selected={data.urgency}
            onToggle={v => update({ urgency: v })}
          />
        </div>
      </div>

      {/* ── DESCRIPTION ── */}
      <div className="profile-section">
        <div className="profile-section-label">DESCRIPTION DU BESOIN</div>

        <div className="profile-field">
          <div className="profile-field-label">Décrivez votre projet (optionnel)</div>
          <textarea
            className="form-textarea"
            placeholder="Ex : Nous cherchons un développeur Full Stack pour refondre notre plateforme e-commerce en React + Spring Boot. Mission de 3 mois, démarrage immédiat…"
            value={data.description}
            onChange={e => update({ description: e.target.value })}
            rows={4}
          />
        </div>
      </div>

      <button
        className="btn-primary green"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? 'Enregistrement…' : 'Finaliser mon inscription 🚀'}
      </button>

      <button className="btn-secondary" onClick={onBack}>
        ← Retour
      </button>
    </>
  );
}