// AiCoachTab.jsx - AI Coach pour les freelances (SUITE)
import React, { useState, useEffect, useRef } from 'react';
import './AiCoachTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Bot: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M12 3v5" />
      <circle cx="12" cy="3" r="1" />
      <circle cx="8.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <path d="M8 18h8" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  Sparkles: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3L14 8L19 10L14 12L12 17L10 12L5 10L10 8L12 3Z" />
      <path d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" />
    </svg>
  ),
  Lightbulb: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 21h6M12 3a6 6 0 0 1 6 6c0 2.5-1.5 4.5-3 6H9c-1.5-1.5-3-3.5-3-6a6 6 0 0 1 6-6z" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Brain: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 12h8M12 8v8" />
      <path d="M12 2a10 10 0 0 1 10 10 10 10 0 0 1-10 10 10 10 0 0 1-10-10 10 10 0 0 1 10-10z" />
    </svg>
  ),
  ThumbsUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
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

const QUICK_QUESTIONS = [
  "Comment améliorer mon profil pour attirer plus de clients ?",
  "Quels conseils pour bien rédiger une candidature ?",
  "Comment négocier mon TJM ?",
  "Comment gérer un client difficile ?",
  "Quelles compétences développer pour progresser ?",
  "Comment obtenir de bonnes évaluations ?",
  "Comment augmenter mon taux de réussite ?"
];

export default function AiCoachTab() {
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Bonjour ! Je suis votre coach IA personnel 🎯\n\nJe suis ici pour vous aider à progresser dans votre carrière freelance. Vous pouvez me poser des questions sur :\n• Améliorer votre profil\n• Rédiger de meilleures candidatures\n• Négocier vos tarifs\n• Gérer vos clients\n• Développer vos compétences\n\nComment puis-je vous aider aujourd'hui ?",
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [tips, setTips] = useState([]);
  const [loadingTips, setLoadingTips] = useState(true);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    fetchTips();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchTips = async () => {
    setLoadingTips(true);
    try {
      const res = await fetch(`${API_URL}/api/ai-coach/tips/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setTips(data.tips || [
        "Complétez votre profil pour être mieux visible",
        "Postulez régulièrement à des projets dans votre domaine",
        "Répondez rapidement aux invitations des clients"
      ]);
    } catch {
      setTips([
        "Complétez votre profil pour être mieux visible",
        "Postulez régulièrement à des projets dans votre domaine",
        "Répondez rapidement aux invitations des clients"
      ]);
    } finally {
      setLoadingTips(false);
    }
  };

  const sendMessage = async (question = null) => {
    const content = question || input.trim();
    if (!content || loading) return;

    const userMsg = {
      role: 'user',
      content,
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/ai-coach/advice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ userId: Number(userId), question: content })
      });
      const data = await res.json();

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.advice || "Je suis là pour vous aider dans votre parcours freelance !",
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Désolé, je ne suis pas disponible pour le moment. Réessayez dans quelques instants.",
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="ai-coach-tab">
      <div className="ai-coach-header">
        <div>
          <h1 className="ai-coach-header__title">
            <Icons.Bot />
            Coach IA
          </h1>
          <p className="ai-coach-header__sub">Votre assistant personnel pour progresser dans votre carrière freelance</p>
        </div>
        <div className="ai-coach-header__badge">
          <Icons.Sparkles />
          <span>Propulsé par Groq AI</span>
        </div>
      </div>

      <div className="ai-coach-layout">
        <div className="ai-coach-chat">
          <div className="ai-coach-chat__header">
            <div className="ai-coach-chat__avatar">
              <Icons.Bot />
            </div>
            <div>
              <div className="ai-coach-chat__name">Coach IA FreelanceHub</div>
              <div className="ai-coach-chat__status">
                <span className="ai-coach-status-dot" />
                En ligne
              </div>
            </div>
            <button className="ai-coach-chat__refresh" onClick={fetchTips} title="Rafraîchir les conseils">
              <Icons.Refresh />
            </button>
          </div>

          <div className="ai-coach-chat__messages">
            {messages.map((msg, i) => {
              const isBot = msg.role === 'assistant';
              return (
                <div key={i} className={`ai-coach-message ai-coach-message--${isBot ? 'bot' : 'user'}`}>
                  {isBot && (
                    <div className="ai-coach-message__avatar">
                      <Icons.Bot />
                    </div>
                  )}
                  <div className="ai-coach-message__bubble">
                    <div className="ai-coach-message__content">{msg.content}</div>
                    <div className="ai-coach-message__time">{msg.time}</div>
                  </div>
                </div>
              );
            })}
            {loading && (
              <div className="ai-coach-message ai-coach-message--bot">
                <div className="ai-coach-message__avatar">
                  <Icons.Bot />
                </div>
                <div className="ai-coach-message__bubble ai-coach-message__bubble--typing">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="ai-coach-chat__input">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Posez votre question au coach... (Entrée pour envoyer)"
              rows={1}
              className="ai-coach-textarea"
            />
            <button
              className="ai-coach-send-btn"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              {loading ? <Icons.Loading /> : <Icons.Send />}
            </button>
          </div>
          <p className="ai-coach-hint">
            Entrée pour envoyer · Shift+Entrée pour nouvelle ligne
          </p>
        </div>

        <div className="ai-coach-sidebar">
          <div className="ai-coach-card ai-coach-card--tips">
            <div className="ai-coach-card__header">
              <Icons.Lightbulb />
              <h3>Conseils personnalisés</h3>
            </div>
            {loadingTips ? (
              <div className="ai-coach-loading">
                <Icons.Loading />
                <span>Analyse en cours...</span>
              </div>
            ) : (
              <div className="ai-coach-tips-list">
                {tips.map((tip, i) => (
                  <div key={i} className="ai-coach-tip">
                    <span className="ai-coach-tip__icon">{i === 0 ? '💡' : i === 1 ? '🚀' : '⭐'}</span>
                    <p className="ai-coach-tip__text">{tip}</p>
                  </div>
                ))}
              </div>
            )}
            <button className="ai-coach-refresh-tips" onClick={fetchTips}>
              <Icons.Refresh />
              Actualiser les conseils
            </button>
          </div>

          <div className="ai-coach-card ai-coach-card--questions">
            <div className="ai-coach-card__header">
              <Icons.Target />
              <h3>Questions fréquentes</h3>
            </div>
            <div className="ai-coach-questions-list">
              {QUICK_QUESTIONS.map((q, i) => (
                <button key={i} className="ai-coach-question-btn" onClick={() => sendMessage(q)} disabled={loading}>
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-coach-card ai-coach-card--about">
            <div className="ai-coach-card__header">
              <Icons.Brain />
              <h3>À propos du Coach</h3>
            </div>
            <p className="ai-coach-about-text">
              Votre coach IA analyse votre profil, vos projets et vos performances pour vous donner des conseils personnalisés et actionnables.
            </p>
            <div className="ai-coach-features-list">
              <div className="ai-coach-feature">
                <Icons.ThumbsUp />
                <span>Propulsé par Groq Llama 3</span>
              </div>
              <div className="ai-coach-feature">
                <Icons.Message />
                <span>Conseils en français</span>
              </div>
              <div className="ai-coach-feature">
                <Icons.Target />
                <span>Contexte personnalisé</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}