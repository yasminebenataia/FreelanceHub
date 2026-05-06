// src/pages/components/messages/MessagesTab.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import './MessagesTab.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const Icons = {
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Message: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Loading: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" strokeDasharray="60" strokeDashoffset="20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/>
      </circle>
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Inbox: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  )
};

export default function MessagesTab() {
  const token = localStorage.getItem('token');
  const userId = Number(localStorage.getItem('userId'));
  const firstName = localStorage.getItem('firstName') || '';

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/messages/conversations/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const convs = Array.isArray(data) ? data : [];
      setConversations(convs);
      setUnreadCount(convs.filter(c => !c.isRead && !c.isMine).length);
    } catch {
      setConversations([]);
    } finally {
      setLoadingConvs(false);
    }
  }, [userId, token]);

  const fetchMessages = useCallback(async (conv) => {
    if (!conv) return;
    setLoadingMsgs(true);
    try {
      const res = await fetch(
        `${API_URL}/api/messages/${userId}/${conv.otherUserId}/${conv.projectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);

      await fetch(
        `${API_URL}/api/messages/read/${userId}/${conv.otherUserId}/${conv.projectId}`,
        { method: 'PUT', headers: { Authorization: `Bearer ${token}` } }
      );

      setConversations(prev =>
        prev.map(c =>
          c.otherUserId === conv.otherUserId && c.projectId === conv.projectId
            ? { ...c, isRead: true }
            : c
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {
      setMessages([]);
    } finally {
      setLoadingMsgs(false);
    }
  }, [userId, token]);

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 10000);
    return () => clearInterval(interval);
  }, [fetchConversations]);

  useEffect(() => {
    if (!activeConv) return;
    fetchMessages(activeConv);
    const interval = setInterval(() => fetchMessages(activeConv), 5000);
    return () => clearInterval(interval);
  }, [activeConv, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || sending || !activeConv) return;
    setSending(true);
    const content = input.trim();
    setInput('');
    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderId: userId,
          receiverId: activeConv.otherUserId,
          projectId: activeConv.projectId,
          content,
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, data]);

      setConversations(prev =>
        prev.map(c =>
          c.otherUserId === activeConv.otherUserId && c.projectId === activeConv.projectId
            ? { ...c, lastMessage: content, lastMessageAt: new Date().toISOString(), isMine: true }
            : c
        )
      );
    } catch {
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getTimeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diff < 60) return 'À l\'instant';
    if (diff < 3600) return `${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return new Date(dateStr).toLocaleDateString('fr-FR');
  };

  const getInitials = (name) =>
    (name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const getColor = (id) => {
    const colors = ['#1a56db', '#7c3aed', '#16a34a', '#f59e0b', '#ef4444', '#06b6d4'];
    return colors[(id || 0) % colors.length];
  };

  return (
    <div className="messages-tab">
      <div className="messages-container">
        {/* Sidebar conversations */}
        <div className="messages-sidebar">
          <div className="messages-sidebar__header">
            <h2 className="messages-sidebar__title">
              <Icons.Message />
              Messages
              {unreadCount > 0 && (
                <span className="messages-sidebar__badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </h2>
            <p className="messages-sidebar__count">{conversations.length} conversation(s)</p>
          </div>

          <div className="messages-conversations">
            {loadingConvs ? (
              <div className="messages-loading"><Icons.Loading /><span>Chargement...</span></div>
            ) : conversations.length === 0 ? (
              <div className="messages-empty-small">
                <Icons.Inbox />
                <p>Aucune conversation</p>
              </div>
            ) : (
              conversations.map((conv, i) => {
                const isActive = activeConv?.otherUserId === conv.otherUserId &&
                                activeConv?.projectId === conv.projectId;
                const hasUnread = !conv.isRead && !conv.isMine;
                const color = getColor(conv.otherUserId);
                return (
                  <button
                    key={i}
                    className={`messages-conv-item ${isActive ? 'messages-conv-item--active' : ''}`}
                    onClick={() => { setActiveConv(conv); fetchMessages(conv); }}
                  >
                    <div className="messages-conv-avatar" style={{ backgroundColor: color }}>
                      {getInitials(conv.otherName)}
                      {hasUnread && <div className="messages-conv-unread-dot" />}
                    </div>
                    <div className="messages-conv-info">
                      <div className="messages-conv-name">{conv.otherName}</div>
                      <div className="messages-conv-project">📋 {conv.projectTitle}</div>
                      <div className="messages-conv-last">{conv.isMine ? '✓ Vous : ' : ''}{conv.lastMessage}</div>
                    </div>
                    <div className="messages-conv-time">{getTimeAgo(conv.lastMessageAt)}</div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Zone chat */}
        {!activeConv ? (
          <div className="messages-empty">
            <Icons.Message />
            <h3>Sélectionnez une conversation</h3>
            <p>Choisissez un contact à gauche pour démarrer</p>
          </div>
        ) : (
          <div className="messages-chat">
            <div className="messages-chat__header">
              <div className="messages-chat__avatar" style={{ backgroundColor: getColor(activeConv.otherUserId) }}>
                {getInitials(activeConv.otherName)}
              </div>
              <div className="messages-chat__info">
                <div className="messages-chat__name">{activeConv.otherName}</div>
                <div className="messages-chat__project">📋 {activeConv.projectTitle}</div>
              </div>
            </div>

            <div className="messages-chat__messages">
              {loadingMsgs ? (
                <div className="messages-loading"><Icons.Loading /><span>Chargement...</span></div>
              ) : messages.length === 0 ? (
                <div className="messages-chat-empty">
                  <Icons.Message />
                  <p>Démarrez la conversation !</p>
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMe = Number(msg.senderId) === userId;
                  const showDate = i === 0 || (
                    new Date(msg.createdAt).toDateString() !==
                    new Date(messages[i - 1]?.createdAt).toDateString()
                  );
                  return (
                    <React.Fragment key={msg.id || i}>
                      {showDate && (
                        <div className="messages-date-sep">
                          {new Date(msg.createdAt).toLocaleDateString('fr-FR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long'
                          })}
                        </div>
                      )}
                      <div className={`messages-msg messages-msg--${isMe ? 'me' : 'other'}`}>
                        <div className="messages-msg__bubble">
                          <div className="messages-msg__text">{msg.content}</div>
                          <div className="messages-msg__time">
                            {new Date(msg.createdAt).toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                            {isMe && <Icons.Check />}
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="messages-chat__input">
              <textarea
                className="messages-chat__textarea"
                placeholder={`Message à ${activeConv.otherName}... (Entrée pour envoyer)`}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                rows={1}
              />
              <button
                className={`messages-chat__send ${!input.trim() || sending ? 'disabled' : ''}`}
                onClick={sendMessage}
                disabled={!input.trim() || sending}
              >
                {sending ? <Icons.Loading /> : <Icons.Send />}
              </button>
            </div>
            <p className="messages-chat__hint">
              Entrée pour envoyer · Shift+Entrée pour nouvelle ligne
            </p>
          </div>
        )}
      </div>
    </div>
  );
}