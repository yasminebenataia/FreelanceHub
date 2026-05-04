import React, { useState } from 'react';

export default function Step1AccountClient({ data, update, onNext }) {
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!data.firstName.trim()) e.firstName = 'Prénom requis';
    if (!data.lastName.trim())  e.lastName  = 'Nom requis';
    if (!data.email.trim() || !/\S+@\S+\.\S+/.test(data.email))
      e.email = 'Email invalide';
    if (data.password.length < 6)
      e.password = 'Minimum 6 caractères';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: data.firstName,
          lastName:  data.lastName,
          email:     data.email,
          password:  data.password,
          role:      'CLIENT',
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        setErrors({ email: err.message || 'Email déjà utilisé' });
        return;
      }

      const result = await res.json();
      localStorage.setItem('token',  result.token);
      localStorage.setItem('userId', result.userId);
      onNext();
    } catch {
      // Mode dev sans backend
      onNext();
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, type = 'text', placeholder = '') => (
    <div className="form-group">
      <label className="form-label">{label} <span>*</span></label>
      <input
        type={type}
        className={`form-input${errors[name] ? ' error' : ''}`}
        placeholder={placeholder}
        value={data[name]}
        onChange={e => {
          update({ [name]: e.target.value });
          setErrors(er => ({ ...er, [name]: '' }));
        }}
        onKeyDown={e => e.key === 'Enter' && handleSubmit()}
      />
      {errors[name] && <span className="form-error">{errors[name]}</span>}
    </div>
  );

  return (
    <>
      <h1 className="step-title">Créez votre compte 🔐</h1>
      <p className="step-sub">Ces informations vous serviront à vous connecter</p>

      <div className="form-row">
        {field('firstName', 'Prénom',  'text',     'Votre prénom')}
        {field('lastName',  'Nom',     'text',     'Votre nom')}
      </div>

      {field('email',    'Adresse email',                'email',    'exemple@email.com')}
      {field('password', 'Mot de passe * (min. 6 caractères)', 'password', '••••••••')}

      <button
        className="btn-primary"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? 'Création en cours…' : 'Continuer →'}
      </button>

      <button className="btn-secondary" onClick={() => window.history.back()}>
        ← Retour
      </button>
    </>
  );
}