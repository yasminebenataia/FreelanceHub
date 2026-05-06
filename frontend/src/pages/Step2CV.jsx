import React, { useState, useRef } from 'react';
import axios from 'axios';

export default function Step2CV({ formData, updateData, onNext, onBack }) {
  const [file, setFile]         = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const inputRef = useRef();

  const handleFile = (f) => {
    if (f && f.type === 'application/pdf' && f.size <= 5 * 1024 * 1024) {
      setFile(f);
      setError('');
    } else {
      setError('PDF uniquement, max 5MB');
    }
  };

  const handleAnalyze = async () => {
    if (!file) { setError('Veuillez sélectionner un CV'); return; }
    setLoading(true);
    setError('');

    try {
      const fd = new FormData();
      fd.append('file', file);

      // ✅ FIX : userId depuis localStorage en priorité
      const userId = formData.userId || localStorage.getItem('userId');
      const token  = formData.token  || localStorage.getItem('token');

      if (userId && userId !== 'null' && userId !== 'undefined') {
        fd.append('userId', userId);
      }

      const headers = { 'Content-Type': 'multipart/form-data' };
      if (token && token !== 'null') {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await axios.post('/api/freelance/analyze-cv', fd, { headers });
      updateData({ skills: res.data.skills || [] });
      onNext();

    } catch (err) {
      console.error('Erreur CV:', err.response?.data || err.message);
      setError("Erreur lors de l'analyse. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step-card">
      <h1>Importez votre CV 📄</h1>
      <p className="subtitle">Notre IA analysera vos compétences automatiquement</p>

      <div
        className={`cv-dropzone${dragging ? ' dragging' : ''}${file ? ' has-file' : ''}`}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
        style={{
          border: `2px dashed ${file ? '#6366f1' : '#d1d5db'}`,
          borderRadius: 16,
          padding: '2.5rem',
          textAlign: 'center',
          cursor: 'pointer',
          background: file ? '#f5f3ff' : '#fafafa',
          marginBottom: '1.5rem',
          transition: 'all 0.2s',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          style={{ display: 'none' }}
          onChange={(e) => handleFile(e.target.files[0])}
        />
        <div style={{ fontSize: 36, marginBottom: 12 }}>{file ? '✅' : '⬇️'}</div>
        <p style={{ fontWeight: 700, color: '#111827', marginBottom: 4 }}>
          {file ? file.name : 'Sélectionner un C.V.'}
        </p>
        <p style={{ fontSize: '0.82rem', color: '#9ca3af' }}>
          {file ? `${(file.size / 1024).toFixed(0)} KB` : 'Glissez-déposez ou cliquez · PDF · max 5MB'}
        </p>
      </div>

      {error && <p className="error-msg" style={{ marginBottom: '1rem' }}>{error}</p>}

      <button className="btn-primary" onClick={handleAnalyze} disabled={loading || !file}>
        {loading ? '⏳ Analyse en cours...' : '🔍 Analyser mon CV'}
      </button>

      <div style={{ textAlign: 'center', margin: '1rem 0', color: '#9ca3af', fontSize: '0.85rem' }}>ou</div>

      <button className="btn-secondary" onClick={() => { updateData({ skills: [] }); onNext(); }}>
        SAISIR MANUELLEMENT MES COMPÉTENCES
      </button>

      <button className="btn-secondary" onClick={onBack}>← Retour</button>
    </div>
  );
}