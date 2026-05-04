import React, { useState, useEffect, useCallback, useRef } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

export default function MessagesTab() {
  const token  = localStorage.getItem('token');
  const userId = Number(localStorage.getItem('userId'));
  const firstName = localStorage.getItem('firstName') || '';

  const [conversations,    setConversations]    = useState([]);
  const [activeConv,       setActiveConv]       = useState(null);
  const [messages,         setMessages]         = useState([]);
  const [input,            setInput]            = useState('');
  const [loadingConvs,     setLoadingConvs]     = useState(true);
  const [loadingMsgs,      setLoadingMsgs]      = useState(false);
  const [sending,          setSending]          = useState(false);
  const [unreadCount,      setUnreadCount]      = useState(0);
  const messagesEndRef = useRef(null);

  // ── Charger toutes les conversations ────────────────────
  const fetchConversations = useCallback(async () => {
    try {
      const res  = await fetch(`/api/messages/conversations/${userId}`, {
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

  // ── Charger messages d'une conversation ─────────────────
  const fetchMessages = useCallback(async (conv) => {
    if (!conv) return;
    setLoadingMsgs(true);
    try {
      const res  = await fetch(
        `/api/messages/${userId}/${conv.otherUserId}/${conv.projectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);

      // Marque comme lu
      await fetch(
        `/api/messages/read/${userId}/${conv.otherUserId}/${conv.projectId}`,
        { method: 'PUT', headers: { Authorization: `Bearer ${token}` } }
      );

      // Met à jour la conv comme lue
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

  // Polling messages actifs toutes les 5s
  useEffect(() => {
    if (!activeConv) return;
    fetchMessages(activeConv);
    const interval = setInterval(() => fetchMessages(activeConv), 5000);
    return () => clearInterval(interval);
  }, [activeConv, fetchMessages]);

  // Scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Envoyer un message ───────────────────────────────────
  const sendMessage = async () => {
    if (!input.trim() || sending || !activeConv) return;
    setSending(true);
    const content = input.trim();
    setInput('');
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderId:   userId,
          receiverId: activeConv.otherUserId,
          projectId:  activeConv.projectId,
          content,
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, data]);

      // Met à jour le dernier message dans la liste
      setConversations(prev =>
        prev.map(c =>
          c.otherUserId === activeConv.otherUserId && c.projectId === activeConv.projectId
            ? { ...c, lastMessage: content, lastMessageAt: new Date().toISOString(), isMine: true }
            : c
        )
      );
    } catch {
      setInput(content);
      alert('Erreur envoi message.');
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
    if (diff < 60)    return 'À l\'instant';
    if (diff < 3600)  return `${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return new Date(dateStr).toLocaleDateString('fr-FR');
  };

  const getInitials = (name) =>
    (name || '?').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const getColor = (id) => {
    const colors = ['#1a56db','#7c3aed','#16a34a','#f59e0b','#ef4444','#06b6d4'];
    return colors[(id || 0) % colors.length];
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '300px 1fr',
      height: 'calc(100vh - 130px)',
      background: 'white',
      borderRadius: 16,
      overflow: 'hidden',
      border: '1px solid #e2e8f0',
      boxShadow: '0 4px 16px rgba(26,86,219,0.08)',
    }}>

      {/* ════ SIDEBAR CONVERSATIONS ════ */}
      <div style={{
        borderRight: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>

        {/* Header sidebar */}
        <div style={{
          padding: '1.25rem',
          borderBottom: '1px solid #e2e8f0',
          background: 'linear-gradient(135deg,#1e3a8a,#1a56db)',
        }}>
          <h2 style={{
            fontFamily: 'Syne,sans-serif',
            fontWeight: 800, fontSize: '1rem',
            color: 'white', marginBottom: 4,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            💬 Messages
            {unreadCount > 0 && (
              <span style={{
                background: '#ef4444', color: 'white',
                borderRadius: '100px', padding: '1px 8px',
                fontSize: '0.7rem', fontWeight: 700,
              }}>
                {unreadCount}
              </span>
            )}
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.78rem' }}>
            {conversations.length} conversation(s)
          </p>
        </div>

        {/* Liste conversations */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loadingConvs ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              <div className="cd-spinner" style={{ margin: '0 auto 0.5rem' }} />
              Chargement…
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>💬</div>
              <div style={{ fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
                Aucune conversation
              </div>
              <div style={{ fontSize: '0.78rem' }}>
                Vos échanges apparaîtront ici
              </div>
            </div>
          ) : (
            conversations.map((conv, i) => {
              const isActive = activeConv?.otherUserId === conv.otherUserId
                            && activeConv?.projectId   === conv.projectId;
              const hasUnread = !conv.isRead && !conv.isMine;
              const color = getColor(conv.otherUserId);

              return (
                <button
                  key={i}
                  onClick={() => { setActiveConv(conv); fetchMessages(conv); }}
                  style={{
                    width: '100%', textAlign: 'left',
                    padding: '1rem 1.25rem',
                    background: isActive ? '#eff6ff' : 'transparent',
                    borderLeft: isActive ? '3px solid #1a56db' : '3px solid transparent',
                    border: 'none', borderBottom: '1px solid #f1f5f9',
                    cursor: 'pointer', transition: 'all 0.2s',
                    display: 'flex', gap: '0.75rem', alignItems: 'center',
                  }}
                >
                  {/* Avatar */}
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: color, color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'Syne,sans-serif', fontWeight: 700,
                    fontSize: '0.9rem', flexShrink: 0, position: 'relative',
                  }}>
                    {conv.otherPhoto ? (
                      <img
                        src={`${API_URL}${conv.otherPhoto}`}
                        alt={conv.otherName}
                        style={{ width: '100%', height: '100%',
                          objectFit: 'cover', borderRadius: '50%' }}
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                    ) : getInitials(conv.otherName)}
                    {hasUnread && (
                      <div style={{
                        position: 'absolute', top: 0, right: 0,
                        width: 12, height: 12, borderRadius: '50%',
                        background: '#ef4444', border: '2px solid white',
                      }} />
                    )}
                  </div>

                  {/* Infos */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'center', marginBottom: 2,
                    }}>
                      <span style={{
                        fontWeight: hasUnread ? 700 : 600,
                        fontSize: '0.875rem',
                        color: isActive ? '#1a56db' : '#0f172a',
                        whiteSpace: 'nowrap', overflow: 'hidden',
                        textOverflow: 'ellipsis', maxWidth: 130,
                      }}>
                        {conv.otherName}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8', flexShrink: 0 }}>
                        {getTimeAgo(conv.lastMessageAt)}
                      </span>
                    </div>
                    <div style={{
                      fontSize: '0.75rem', color: '#64748b',
                      whiteSpace: 'nowrap', overflow: 'hidden',
                      textOverflow: 'ellipsis', marginBottom: 2,
                    }}>
                      📋 {conv.projectTitle}
                    </div>
                    <div style={{
                      fontSize: '0.78rem',
                      color: hasUnread ? '#0f172a' : '#94a3b8',
                      fontWeight: hasUnread ? 600 : 400,
                      whiteSpace: 'nowrap', overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {conv.isMine ? '✓ Vous : ' : ''}{conv.lastMessage}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ════ ZONE CHAT ════ */}
      {!activeConv ? (
        <div style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          color: '#94a3b8', gap: '0.75rem',
          background: '#f8fafc',
        }}>
          <div style={{ fontSize: '4rem' }}>💬</div>
          <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700,
            fontSize: '1.1rem', color: '#64748b' }}>
            Sélectionnez une conversation
          </div>
          <div style={{ fontSize: '0.85rem' }}>
            Choisissez un contact à gauche pour démarrer
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Header chat */}
          <div style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
            background: 'white', flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{
                width: 42, height: 42, borderRadius: '50%',
                background: getColor(activeConv.otherUserId),
                color: 'white', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontFamily: 'Syne,sans-serif', fontWeight: 700,
                fontSize: '0.9rem',
              }}>
                {activeConv.otherPhoto ? (
                  <img
                    src={`${API_URL}${activeConv.otherPhoto}`}
                    alt={activeConv.otherName}
                    style={{ width: '100%', height: '100%',
                      objectFit: 'cover', borderRadius: '50%' }}
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                ) : getInitials(activeConv.otherName)}
              </div>
              <div>
                <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700,
                  fontSize: '0.95rem', color: '#0f172a' }}>
                  {activeConv.otherName}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b',
                  display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%',
                    background: '#16a34a', display: 'inline-block' }} />
                  En ligne · 📋 {activeConv.projectTitle}
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '1.25rem',
            display: 'flex', flexDirection: 'column', gap: '0.85rem',
            background: '#f8fafc',
          }}>
            {loadingMsgs ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                <div className="cd-spinner" style={{ margin: '0 auto 0.5rem' }} />
                Chargement…
              </div>
            ) : messages.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>👋</div>
                <div style={{ fontWeight: 600, color: '#64748b', marginBottom: 4 }}>
                  Démarrez la conversation !
                </div>
                <div style={{ fontSize: '0.82rem' }}>
                  Envoyez votre premier message à {activeConv.otherName}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => {
                const isMe = Number(msg.senderId) === userId;
                const showDate = i === 0 || (
                  new Date(msg.createdAt).toDateString() !==
                  new Date(messages[i-1]?.createdAt).toDateString()
                );
                return (
                  <React.Fragment key={msg.id || i}>
                    {showDate && (
                      <div style={{
                        textAlign: 'center', fontSize: '0.72rem',
                        color: '#94a3b8', padding: '0.5rem 0',
                      }}>
                        {new Date(msg.createdAt).toLocaleDateString('fr-FR', {
                          weekday: 'long', day: 'numeric', month: 'long'
                        })}
                      </div>
                    )}
                    <div style={{
                      display: 'flex',
                      justifyContent: isMe ? 'flex-end' : 'flex-start',
                      alignItems: 'flex-end', gap: '0.5rem',
                    }}>
                      {!isMe && (
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%',
                          background: getColor(activeConv.otherUserId),
                          color: 'white', display: 'flex',
                          alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.7rem', fontWeight: 700, flexShrink: 0,
                        }}>
                          {getInitials(activeConv.otherName)}
                        </div>
                      )}
                      <div style={{ maxWidth: '70%' }}>
                        <div style={{
                          background: isMe
                            ? 'linear-gradient(135deg,#1a56db,#3b82f6)'
                            : 'white',
                          color: isMe ? 'white' : '#0f172a',
                          padding: '0.7rem 1rem',
                          borderRadius: isMe
                            ? '18px 18px 4px 18px'
                            : '18px 18px 18px 4px',
                          fontSize: '0.875rem', lineHeight: 1.5,
                          boxShadow: isMe
                            ? '0 2px 8px rgba(26,86,219,0.25)'
                            : '0 1px 4px rgba(0,0,0,0.06)',
                        }}>
                          {msg.content}
                        </div>
                        <div style={{
                          fontSize: '0.65rem', color: '#94a3b8',
                          marginTop: 3, textAlign: isMe ? 'right' : 'left',
                          paddingLeft: isMe ? 0 : '0.5rem',
                        }}>
                          {msg.createdAt
                            ? new Date(msg.createdAt).toLocaleTimeString('fr-FR', {
                                hour: '2-digit', minute: '2-digit'
                              })
                            : 'À l\'instant'}
                          {isMe && ' ✓'}
                        </div>
                      </div>
                      {isMe && (
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%',
                          background: 'linear-gradient(135deg,#1a56db,#3b82f6)',
                          color: 'white', display: 'flex',
                          alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.7rem', fontWeight: 700, flexShrink: 0,
                        }}>
                          {getInitials(firstName)}
                        </div>
                      )}
                    </div>
                  </React.Fragment>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '1rem 1.25rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex', gap: '0.75rem',
            alignItems: 'flex-end', background: 'white',
            flexShrink: 0,
          }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder={`Message à ${activeConv.otherName}…`}
              rows={2}
              style={{
                flex: 1, padding: '0.7rem 1rem',
                border: '1.5px solid #e2e8f0', borderRadius: 12,
                fontFamily: 'DM Sans,sans-serif', fontSize: '0.875rem',
                color: '#0f172a', outline: 'none', resize: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = '#1a56db'}
              onBlur={e => e.target.style.borderColor = '#e2e8f0'}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || sending}
              style={{
                width: 46, height: 46, borderRadius: '50%',
                background: !input.trim() || sending
                  ? '#e2e8f0' : 'linear-gradient(135deg,#1a56db,#3b82f6)',
                border: 'none',
                cursor: !input.trim() || sending ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.1rem', transition: 'all 0.2s', flexShrink: 0,
                boxShadow: !input.trim() || sending
                  ? 'none' : '0 4px 12px rgba(26,86,219,0.3)',
              }}
            >
              {sending ? '⏳' : '🚀'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}