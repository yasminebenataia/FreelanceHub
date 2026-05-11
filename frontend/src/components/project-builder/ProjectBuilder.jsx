// src/components/project-builder/ProjectBuilder.jsx
import React, { useState } from 'react';
import { generateProjectWithAI } from '../../services/projectBuilderApi';
import './ProjectBuilder.css';

const PROJECT_TYPES = [
  'Développement Web',
  'Application Mobile',
  'Data Science / IA',
  'Design UI/UX',
  'Marketing Digital',
  'DevOps / Cloud',
  'Cybersécurité',
  'E-commerce',
  'Automatisation',
  'Autre'
];

const EXPERIENCE_LEVELS = [
  { value: 'Junior', label: 'Junior (< 2 ans)', color: '#22c55e' },
  { value: 'Intermédiaire', label: 'Intermédiaire (2-5 ans)', color: '#3b82f6' },
  { value: 'Expert', label: 'Expert (> 5 ans)', color: '#a855f7' }
];

export default function ProjectBuilder({ onProjectGenerated, onCancel }) {
  const [form, setForm] = useState({
    projectType: 'Développement Web',
    description: '',
    budget: '',
    deadline: '',
    level: 'Intermédiaire'
  });

  const [loading, setLoading] = useState(false);
  const [generatedProject, setGeneratedProject] = useState(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: Formulaire, 2: Résultat, 3: Édition

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleGenerate = async () => {
    // Validation
    if (!form.description.trim() || form.description.length < 20) {
      setError('Veuillez décrire votre projet en au moins 20 caractères');
      return;
    }
    if (!form.budget || isNaN(form.budget) || Number(form.budget) <= 0) {
      setError('Veuillez entrer un budget valide');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await generateProjectWithAI({
        projectType: form.projectType,
        description: form.description,
        budget: form.budget,
        deadline: form.deadline || 'Non spécifiée',
        level: form.level
      });

      setGeneratedProject(result);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Erreur de génération. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseProject = () => {
    if (onProjectGenerated) {
      onProjectGenerated({
        ...generatedProject,
        // Conversion pour le format ProjectDTO du backend
        title: generatedProject.title,
        category: form.projectType,
        budget: Number(form.budget),
        description: generatedProject.fullDescription,
        duration: generatedProject.duration,
        requiredSkills: generatedProject.requiredSkills
          ? generatedProject.requiredSkills.split(',').map(s => s.trim())
          : []
      });
    }
  };

  const handleRegenerate = () => {
    setGeneratedProject(null);
    setStep(1);
    handleGenerate();
  };

  // ─── ÉTAPE 1 : Formulaire ─────────────────────────────
  if (step === 1) {
    return (
      <div className="project-builder">
        <div className="pb-header">
          <div className="pb-icon">✨</div>
          <h2>Générateur de projet IA</h2>
          <p>Décrivez votre besoin, notre IA structurera un projet professionnel</p>
        </div>

        <div className="pb-form">
          <div className="pb-field">
            <label>Type de projet *</label>
            <select
              value={form.projectType}
              onChange={e => handleChange('projectType', e.target.value)}
            >
              {PROJECT_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="pb-field">
            <label>Description de votre besoin *</label>
            <textarea
              value={form.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder="Ex: Je veux une application web de e-commerce avec panier, paiement Stripe, et tableau de bord admin..."
              rows={5}
            />
            <span className="pb-hint">{form.description.length} caractères (min. 20)</span>
          </div>

          <div className="pb-row">
            <div className="pb-field">
              <label>Budget (DT) *</label>
              <input
                type="number"
                value={form.budget}
                onChange={e => handleChange('budget', e.target.value)}
                placeholder="5000"
              />
            </div>

            <div className="pb-field">
              <label>Deadline souhaitée</label>
              <input
                type="text"
                value={form.deadline}
                onChange={e => handleChange('deadline', e.target.value)}
                placeholder="Ex: 2 mois"
              />
            </div>
          </div>

          <div className="pb-field">
            <label>Niveau freelance requis *</label>
            <div className="pb-levels">
              {EXPERIENCE_LEVELS.map(lvl => (
                <button
                  key={lvl.value}
                  className={`pb-level ${form.level === lvl.value ? 'active' : ''}`}
                  onClick={() => handleChange('level', lvl.value)}
                  style={{ '--level-color': lvl.color }}
                >
                  <span className="pb-level-dot" style={{ background: lvl.color }} />
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="pb-error">⚠️ {error}</div>}

          <div className="pb-actions">
            <button className="pb-btn-secondary" onClick={onCancel}>
              Annuler
            </button>
            <button
              className="pb-btn-primary"
              onClick={handleGenerate}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="pb-spinner" />
                  L'IA analyse votre besoin...
                </>
              ) : (
                <>
                  ✨ Générer le projet
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── ÉTAPE 2 : Résultat généré ────────────────────────
  if (step === 2 && generatedProject) {
    return (
      <div className="project-builder">
        <div className="pb-header">
          <div className="pb-icon success">🎉</div>
          <h2>Projet généré avec succès</h2>
          <p>L'IA a structuré votre projet selon les meilleures pratiques</p>
        </div>

        <div className="pb-result">
          <div className="pb-result-card">
            <div className="pb-result-section">
              <label>Titre professionnel</label>
              <h3>{generatedProject.title}</h3>
            </div>

            <div className="pb-result-section">
              <label>Description détaillée</label>
              <p className="pb-description">{generatedProject.fullDescription}</p>
            </div>

            <div className="pb-result-grid">
              <div className="pb-result-section">
                <label>🛠 Technologies recommandées</label>
                <div className="pb-tags">
                  {generatedProject.technologies?.split(',').map((tech, i) => (
                    <span key={i} className="pb-tag tech">{tech.trim()}</span>
                  ))}
                </div>
              </div>

              <div className="pb-result-section">
                <label>⏱ Durée estimée</label>
                <span className="pb-highlight">{generatedProject.duration}</span>
              </div>
            </div>

            <div className="pb-result-section">
              <label>🎯 Compétences requises</label>
              <div className="pb-tags">
                {generatedProject.requiredSkills?.split(',').map((skill, i) => (
                  <span key={i} className="pb-tag skill">{skill.trim()}</span>
                ))}
              </div>
            </div>

            <div className="pb-result-meta">
              <span>💰 Budget: {form.budget} DT</span>
              <span>📅 Deadline: {form.deadline || 'Non spécifiée'}</span>
              <span>👤 Niveau: {form.level}</span>
            </div>
          </div>

          <div className="pb-actions">
            <button className="pb-btn-secondary" onClick={handleRegenerate}>
              🔄 Régénérer
            </button>
            <button className="pb-btn-outline" onClick={() => setStep(1)}>
              ✏️ Modifier
            </button>
            <button className="pb-btn-primary success" onClick={handleUseProject}>
              ✅ Utiliser ce projet
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}