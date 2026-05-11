// PostProjectTab.jsx - Version Ultra Moderne avec IA
import React, { useState, useEffect, useRef } from 'react';
import './PostProjectTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

// ==================== SVG ICONS ====================
const Icons = {
  Rocket: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2L15 5H9L12 2Z" />
      <path d="M12 8V2" />
      <path d="M4 22L8 18" />
      <path d="M20 22L16 18" />
      <path d="M12 22V16" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  ),
  Briefcase: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Price: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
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
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </circle>
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Award: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="6" />
      <path d="M6 8h12v6H6z" />
      <path d="M8 14v8l4-2 4 2v-8" />
    </svg>
  ),
  Shield: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2L3 7v6c0 5.55 9 9 9 9s9-3.45 9-9V7l-9-5z" />
      <path d="M12 8v4" />
      <circle cx="12" cy="16" r="0.5" fill="currentColor" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Brain: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10 10 10 0 0 1-10-10 10 10 0 0 1 10-10z" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  ),
  Target: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
};

// ==================== OPTIONS ====================
const CATEGORIES = [
  'Développement Web', 'Application Mobile', 'Data / IA', 'Design UI/UX',
  'DevOps / Cloud', 'Cybersécurité', 'Marketing Digital', 'Rédaction / Contenu',
  'Support technique', 'Consulting', 'Autre'
];

const DURATIONS = [
  'Moins d\'1 mois', '1-3 mois', '3-6 mois', '6-12 mois', 'Long terme'
];

const BUDGET_RANGES = [
  { min: 0, max: 1000, label: '< 1 000 DT' },
  { min: 1000, max: 3000, label: '1 000 - 3 000 DT' },
  { min: 3000, max: 8000, label: '3 000 - 8 000 DT' },
  { min: 8000, max: 20000, label: '8 000 - 20 000 DT' },
  { min: 20000, max: 100000, label: '> 20 000 DT' }
];

// ==================== COMPOSANT PRINCIPAL ====================
export default function PostProjectTab({ onSuccess, navigate }) {
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const firstName = localStorage.getItem('firstName') || '';

  const [form, setForm] = useState({
    title: '',
    category: 'Développement Web',
    budget: '',
    deadline: '',
    duration: '1-3 mois',
    description: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [publishing, setPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const textareaRef = useRef(null);

  // Mise à jour du compteur de caractères
  useEffect(() => {
    setCharacterCount(form.description.length);
  }, [form.description]);

  // Validation des champs
  const validateField = (name, value) => {
    switch (name) {
      case 'title':
        if (!value.trim()) return 'Le titre est requis';
        if (value.trim().length < 5) return 'Le titre doit contenir au moins 5 caractères';
        if (value.trim().length > 100) return 'Le titre ne peut pas dépasser 100 caractères';
        return '';
      case 'budget':
        if (!value) return 'Le budget est requis';
        if (isNaN(Number(value)) || Number(value) <= 0) return 'Budget invalide';
        if (Number(value) > 1000000) return 'Budget trop élevé (max 1 000 000 DT)';
        return '';
      case 'description':
        if (!value.trim()) return 'La description est requise';
        if (value.trim().length < 20) return 'Décrivez votre projet avec au moins 20 caractères';
        if (value.trim().length > 5000) return 'La description ne peut pas dépasser 5000 caractères';
        return '';
      case 'deadline':
        if (value && new Date(value) < new Date()) return 'La date doit être dans le futur';
        return '';
      default:
        return '';
    }
  };

  const validateForm = () => {
    const newErrors = {
      title: validateField('title', form.title),
      budget: validateField('budget', form.budget),
      description: validateField('description', form.description),
      deadline: validateField('deadline', form.deadline)
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(e => e);
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, value);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const error = validateField(field, form[field]);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  // Génération IA du projet
  // Dans PostProjectTab.jsx, remplacer la fonction generateWithAI par :

  const generateWithAI = async () => {
    // Vérifier les champs requis
    if (!form.title && !form.description) {
      setErrors({ ai: 'Veuillez remplir au moins le titre ou la description pour que l\'IA puisse vous aider' });
      setTimeout(() => setErrors(prev => ({ ...prev, ai: '' })), 3000);
      return;
    }

    setGenerating(true);
    setErrors(prev => ({ ...prev, ai: '' }));

    try {
      const res = await fetch(`${API_URL}/api/project-builder/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          projectType: form.category,
          description: form.description || form.title,
          budget: form.budget || '5000',
          deadline: form.deadline || 'Non spécifiée',
          level: 'Intermédiaire'
        })
      });

      const data = await res.json();

      if (res.ok && !data.error) {
        setAiSuggestions({
          title: data.title,
          fullDescription: data.fullDescription,
          technologies: data.technologies,
          duration: data.duration,
          requiredSkills: data.requiredSkills
        });

        // Optionnel : auto-remplir certains champs
        if (data.title && !form.title) {
          handleChange('title', data.title);
        }
        if (data.fullDescription && (!form.description || form.description.length < 50)) {
          handleChange('description', data.fullDescription);
        }

      } else {
        setErrors({ ai: data.error || 'Erreur lors de la génération IA' });
        setTimeout(() => setErrors(prev => ({ ...prev, ai: '' })), 3000);
      }
    } catch (err) {
      console.error('Erreur IA:', err);
      setErrors({ ai: 'Erreur de connexion au service IA' });
      setTimeout(() => setErrors(prev => ({ ...prev, ai: '' })), 3000);
    } finally {
      setGenerating(false);
    }
  };

  const applyAISuggestion = (field, value) => {
    handleChange(field, value);
    setAiSuggestions(null);
  };

  // Publication du projet
  const handlePublish = async () => {
    if (!validateForm()) {
      // Scroll vers le premier champ en erreur
      const firstError = document.querySelector('.form-group--error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setPublishing(true);
    try {
      const res = await fetch(`${API_URL}/api/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          clientId: Number(userId),
          status: 'OUVERT',
          budget: Number(form.budget)
        })
      });

      if (!res.ok) throw new Error();

      setPublishSuccess(true);
      setForm({
        title: '',
        category: 'Développement Web',
        budget: '',
        deadline: '',
        duration: '1-3 mois',
        description: ''
      });
      setTouched({});
      setErrors({});

      setTimeout(() => {
        setPublishSuccess(false);
        if (onSuccess) onSuccess();
      }, 3000);

    } catch (err) {
      setErrors({ submit: 'Erreur lors de la publication. Réessayez plus tard.' });
    } finally {
      setPublishing(false);
    }
  };

  // Suggestions de titre
  const suggestedTitles = [
    'Application e-commerce complète avec dashboard admin',
    'Refonte UI/UX d\'application mobile',
    'Migration infrastructure vers AWS/GCP',
    'Site vitrine avec WordPress/Elementor',
    'Bot automatisé pour gestion CRM',
    'Dashboard analytics avec GraphQL'
  ];

  return (
    <div className="post-project-tab">
      {/* Header Section */}
      <div className="post-header">
        <div className="post-header__content">
          <div className="post-header__badge">
            <Icons.Sparkles />
            <span>Nouveau projet</span>
          </div>
          <h1 className="post-header__title">
            Publiez votre <span className="highlight">projet</span>
          </h1>
          <p className="post-header__subtitle">
            Décrivez votre besoin et recevez des candidatures de freelances qualifiés sous 24h
          </p>
        </div>
      </div>

      {/* Success Toast */}
      {publishSuccess && (
        <div className="post-toast post-toast--success">
          <Icons.Check />
          <div>
            <strong>Projet publié avec succès !</strong>
            <p>Vous allez recevoir des candidatures sous peu.</p>
          </div>
        </div>
      )}

      <div className="post-container">
        {/* Main Form */}
        <div className="post-form-card">
          <div className="post-form-card__header">
            <div className="post-form-card__icon">
              <Icons.Rocket />
            </div>
            <div>
              <h2>Détails du projet</h2>
              <p>Remplissez les informations ci-dessous avec précision</p>
            </div>
          </div>

          <div className="post-form">
            {/* Titre du projet */}
            <div className={`form-group ${touched.title && errors.title ? 'form-group--error' : ''}`}>
              <label className="form-label">
                <Icons.Briefcase />
                Titre du projet
                <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  placeholder="Ex: Développement d'une application mobile de livraison"
                  value={form.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  onBlur={() => handleBlur('title')}
                  className="form-input form-input--large"
                />
                {form.title && !errors.title && (
                  <div className="input-validation input-validation--success">
                    <Icons.Check />
                  </div>
                )}
              </div>
              {touched.title && errors.title && (
                <span className="form-error">{errors.title}</span>
              )}
              <div className="form-hint">
                <Icons.Sparkles /> 5-100 caractères · Soignez votre titre pour attirer plus de freelances
              </div>

              {/* Suggestions de titre */}
              <div className="suggestions">
                <span className="suggestions-label">💡 Idées de titres :</span>
                <div className="suggestions-list">
                  {suggestedTitles.slice(0, 3).map((title, i) => (
                    <button
                      key={i}
                      className="suggestion-chip"
                      onClick={() => handleChange('title', title)}
                    >
                      {title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Catégorie & Budget */}
            <div className="form-row">
              <div className={`form-group ${touched.category && errors.category ? 'form-group--error' : ''}`}>
                <label className="form-label">
                  <Icons.Target />
                  Catégorie
                  <span className="required">*</span>
                </label>
                <div className="category-select">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      className={`category-chip ${form.category === cat ? 'active' : ''}`}
                      onClick={() => handleChange('category', cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`form-group ${touched.budget && errors.budget ? 'form-group--error' : ''}`}>
                <label className="form-label">
                  <Icons.Price />
                  Budget (TND)
                  <span className="required">*</span>
                </label>
                <div className="budget-input-wrapper">
                  <span className="budget-currency">DT</span>
                  <input
                    type="number"
                    placeholder="Ex: 5000"
                    value={form.budget}
                    onChange={(e) => handleChange('budget', e.target.value)}
                    onBlur={() => handleBlur('budget')}
                    className="form-input"
                  />
                </div>
                {touched.budget && errors.budget && (
                  <span className="form-error">{errors.budget}</span>
                )}
                <div className="budget-ranges">
                  {BUDGET_RANGES.map(range => (
                    <button
                      key={range.label}
                      type="button"
                      className={`budget-range-chip ${form.budget >= range.min && form.budget <= range.max ? 'active' : ''}`}
                      onClick={() => handleChange('budget', range.max)}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Deadline & Durée */}
            <div className="form-row">
              <div className={`form-group ${touched.deadline && errors.deadline ? 'form-group--error' : ''}`}>
                <label className="form-label">
                  <Icons.Calendar />
                  Date limite (optionnel)
                </label>
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => handleChange('deadline', e.target.value)}
                  onBlur={() => handleBlur('deadline')}
                  className="form-input"
                  min={new Date().toISOString().split('T')[0]}
                />
                {touched.deadline && errors.deadline && (
                  <span className="form-error">{errors.deadline}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Icons.Clock />
                  Durée estimée
                </label>
                <div className="duration-select">
                  {DURATIONS.map(duration => (
                    <button
                      key={duration}
                      type="button"
                      className={`duration-chip ${form.duration === duration ? 'active' : ''}`}
                      onClick={() => handleChange('duration', duration)}
                    >
                      {duration}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className={`form-group ${touched.description && errors.description ? 'form-group--error' : ''}`}>
              <label className="form-label">
                <Icons.Sparkles />
                Description du projet
                <span className="required">*</span>
              </label>
              <textarea
                ref={textareaRef}
                placeholder="Décrivez votre projet en détail : objectifs, fonctionnalités attendues, stack technique souhaitée, livrables, etc."
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                onBlur={() => handleBlur('description')}
                className="form-textarea"
                rows={6}
              />
              <div className="textarea-footer">
                <div className={`character-count ${characterCount < 20 ? 'character-count--warning' : characterCount > 5000 ? 'character-count--error' : ''}`}>
                  {characterCount} / 5000 caractères
                </div>
                {touched.description && !errors.description && characterCount >= 20 && (
                  <div className="validation-badge">
                    <Icons.Check /> Description valide
                  </div>
                )}
              </div>
              {touched.description && errors.description && (
                <span className="form-error">{errors.description}</span>
              )}
            </div>

            {/* AI Suggestions Panel */}
            {aiSuggestions && !generating && (
              <div className="ai-suggestions">
                <div className="ai-suggestions__header">
                  <Icons.Brain />
                  <span>Suggestions IA</span>
                  <button className="close-suggestions" onClick={() => setAiSuggestions(null)}>✕</button>
                </div>
                <div className="ai-suggestions__content">
                  {aiSuggestions.title && (
                    <div className="ai-suggestion-item">
                      <span className="suggestion-label">Titre suggéré :</span>
                      <span className="suggestion-value">{aiSuggestions.title}</span>
                      <button onClick={() => applyAISuggestion('title', aiSuggestions.title)}>Appliquer</button>
                    </div>
                  )}
                  {aiSuggestions.fullDescription && (
                    <div className="ai-suggestion-item">
                      <span className="suggestion-label">Description améliorée :</span>
                      <span className="suggestion-value">{aiSuggestions.fullDescription}</span>
                      <button onClick={() => applyAISuggestion('description', aiSuggestions.fullDescription)}>Appliquer</button>
                    </div>
                  )}
                  {aiSuggestions.technologies && (
                    <div className="ai-suggestion-item">
                      <span className="suggestion-label">Technologies :</span>
                      <span className="suggestion-value">{aiSuggestions.technologies}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Boutons d'action */}
            <div className="form-actions">
              <button
                type="button"
                className="btn-ai"
                onClick={generateWithAI}
                disabled={generating}
              >
                {generating ? <Icons.Loading /> : <Icons.Brain />}
                {generating ? 'Génération...' : 'Améliorer avec IA'}
              </button>

              <button
                type="button"
                className="btn-cancel"
                onClick={() => {
                  setForm({
                    title: '',
                    category: 'Développement Web',
                    budget: '',
                    deadline: '',
                    duration: '1-3 mois',
                    description: ''
                  });
                  setTouched({});
                  setErrors({});
                }}
              >
                <Icons.ArrowLeft />
                Réinitialiser
              </button>

              <button
                type="button"
                className="btn-publish"
                onClick={handlePublish}
                disabled={publishing}
              >
                {publishing ? <Icons.Loading /> : <Icons.Send />}
                {publishing ? 'Publication...' : 'Publier le projet'}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar - Conseils */}
        <div className="post-sidebar">
          <div className="sidebar-card">
            <div className="sidebar-card__icon">
              <Icons.Award />
            </div>
            <h3>Pourquoi bien rédiger son projet ?</h3>
            <ul className="tips-list">
              <li><Icons.Check /> +70% de candidatures qualifiées</li>
              <li><Icons.Check /> Réponses plus rapides (moyenne 24h)</li>
              <li><Icons.Check /> Freelances mieux adaptés à vos besoins</li>
              <li><Icons.Check /> Négociations simplifiées</li>
            </ul>
          </div>

          <div className="sidebar-card">
            <div className="sidebar-card__icon">
              <Icons.Shield />
            </div>
            <h3>Garanties FreelanceHub</h3>
            <ul className="tips-list">
              <li><Icons.Check /> Paiement sécurisé séquentiel</li>
              <li><Icons.Check /> Freelances vérifiés</li>
              <li><Icons.Check /> Support dédié 7j/7</li>
              <li><Icons.Check /> Contrat légal inclus</li>
            </ul>
          </div>

          <div className="sidebar-card sidebar-card--stats">
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-value">24h</div>
                <div className="stat-label">Délai moyen réponse</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">10k+</div>
                <div className="stat-label">Freelances disponibles</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">98%</div>
                <div className="stat-label">Satisfaction client</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}