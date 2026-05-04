import React, { useState } from 'react';

export default function Step3Skills({ formData, updateData, onNext, onBack }) {
  const [input, setInput] = useState('');
  const skills = formData.skills || [];

  const addSkill = (s) => {
    const val = s.trim();
    if (val && !skills.includes(val) && skills.length < 30) {
      updateData({ skills: [...skills, val] });
    }
    setInput('');
  };

  const removeSkill = (s) => updateData({ skills: skills.filter((x) => x !== s) });

  const handleKey = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addSkill(input); }
  };

  return (
    <div className="step-card">
      <h1>Vos compétences 🛠️</h1>
      <p className="subtitle">
        {skills.length > 0
          ? `✨ ${skills.length} compétence${skills.length > 1 ? 's' : ''} détectée${skills.length > 1 ? 's' : ''} · modifiez si besoin`
          : 'Ajoutez vos compétences techniques'}
      </p>

      <div className="chips">
        {skills.map((s) => (
          <span key={s} className="chip selected">
            {s} <span onClick={() => removeSkill(s)} style={{ marginLeft: 6, cursor: 'pointer', opacity: 0.7 }}>×</span>
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.5rem' }}>
        <div className="field" style={{ flex: 1, marginBottom: 0 }}>
          <input
            placeholder="Ex : React, Python, Figma..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
          />
        </div>
        <button
          onClick={() => addSkill(input)}
          style={{
            background: '#6366f1', color: '#fff', border: 'none',
            borderRadius: 10, padding: '0 1.25rem', fontWeight: 700,
            cursor: 'pointer', fontSize: '1.1rem',
          }}
        >
          +
        </button>
      </div>
      <p style={{ fontSize: '0.78rem', color: '#9ca3af', marginBottom: '1.5rem' }}>
        Appuyez sur Entrée pour ajouter rapidement · jusqu'à 30 compétences
      </p>

      <button className="btn-primary" onClick={onNext} disabled={skills.length === 0}>
        Continuer →
      </button>
      <button className="btn-secondary" onClick={onBack}>← Retour</button>
    </div>
  );
}