import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useChatConversations, useChatMessages, useSendMessage } from '../hooks/useChat';
import { useMyBookings } from '../hooks/useBookings';
import { Loader } from '../components/Loader';
import { PortalLayout } from '../components/PortalLayout';
import { 
  Send, 
  MessageSquare, 
  Search, 
  ShieldCheck, 
  CheckCheck, 
  Clock 
} from 'lucide-react';
import './pages.css';

export const Chat: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const stateWorker = (location.state as any)?.worker;

  const { data: conversationsData, isLoading: convsLoading } = useChatConversations();
  const { data: bookingsData } = useMyBookings();

  const [activeUserId, setActiveUserId] = useState<number | null>(stateWorker?.id || null);
  const [activeUserName, setActiveUserName] = useState<string>(stateWorker?.name || '');
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messagesData, isLoading: msgsLoading } = useChatMessages(activeUserId || 0);
  const { mutateAsync: sendMsg, isPending: sending } = useSendMessage();

  const rawConvos = Array.isArray(conversationsData) ? conversationsData : [];
  const rawBookings = Array.isArray(bookingsData) ? bookingsData : (bookingsData as any)?.results || [];
  const rawMessages = Array.isArray(messagesData) ? messagesData : (messagesData as any)?.results || [];

  // Build a list of unique contacts combining active conversations & booked workers
  const contactsMap = new Map<number, { user_id: number; name: string; last_message?: string; created_at?: string }>();

  rawConvos.forEach((c: any) => {
    contactsMap.set(c.user_id, {
      user_id: c.user_id,
      name: c.name || `User ${c.user_id}`,
      last_message: c.last_message,
      created_at: c.created_at
    });
  });

  rawBookings.forEach((b: any) => {
    const wId = b.worker || b.worker_id;
    const wName = b.worker_name || b.workerName;
    if (wId && !contactsMap.has(wId)) {
      contactsMap.set(wId, {
        user_id: wId,
        name: wName || `Assigned Worker (${b.service_name || 'Pro'})`,
        last_message: `Booking ${b.booking_id || b.service_name}`
      });
    }
  });

  if (stateWorker && stateWorker.id && !contactsMap.has(stateWorker.id)) {
    contactsMap.set(stateWorker.id, {
      user_id: stateWorker.id,
      name: stateWorker.name || 'Service Worker'
    });
  }

  const contactsList = Array.from(contactsMap.values());

  // Auto-select first contact if none active
  useEffect(() => {
    if (!activeUserId && contactsList.length > 0) {
      setActiveUserId(contactsList[0].user_id);
      setActiveUserName(contactsList[0].name);
    }
  }, [contactsList, activeUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [rawMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeUserId) return;
    const textToSend = messageText.trim();
    setMessageText('');

    try {
      await sendMsg({ receiver: activeUserId, message: textToSend });
    } catch (err) {
      console.error('Failed to send chat message:', err);
    }
  };

  if (convsLoading) return <Loader />;

  const isWorker = location.pathname.startsWith('/worker');

  return (
    <PortalLayout role={isWorker ? 'worker' : 'customer'}>
      <Link 
            to={location.pathname.startsWith('/worker/') ? "/worker/dashboard" : "/customer/dashboard"} 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px', 
              color: '#64748b', 
              textDecoration: 'none', 
              fontSize: '0.85rem', 
              fontWeight: 700,
              padding: '8px 16px',
              borderRadius: '10px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              width: 'fit-content',
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
              transition: 'all 0.15s ease'
            }}
            className="back-btn-hover"
          >
            <span>← Back to Dashboard</span>
          </Link>
          
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
                Messages & Chat
              </h1>
              <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
                {location.pathname.startsWith('/worker/') 
                  ? 'Communicate directly with your customers regarding your bookings.' 
                  : 'Communicate directly with your assigned technicians and workers.'}
              </p>
            </div>
          </div>

          {/* 2-COLUMN CHAT INTERFACE */}
          <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '20px', display: 'grid', gridTemplateColumns: '320px 1fr', minHeight: '650px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
            
            {/* LEFT SIDEBAR: CONVERSATIONS / CONTACTS LIST */}
            <div style={{ borderRight: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                <div style={{ background: '#f1f5f9', borderRadius: '10px', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Search size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder={location.pathname.startsWith('/worker/') ? "Search customers or messages..." : "Search workers or messages..."}
                    style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.88rem', width: '100%', color: '#0f172a' }}
                  />
                </div>
              </div>

              {/* Contacts Scroll */}
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {contactsList.length > 0 ? (
                  contactsList.map((contact) => {
                    const isSelected = activeUserId === contact.user_id;

                    return (
                      <div
                        key={contact.user_id}
                        onClick={() => {
                          setActiveUserId(contact.user_id);
                          setActiveUserName(contact.name);
                        }}
                        style={{
                          padding: '16px',
                          borderBottom: '1px solid #f1f5f9',
                          cursor: 'pointer',
                          background: isSelected ? '#ffffff' : 'transparent',
                          borderLeft: isSelected ? '4px solid #008080' : '4px solid transparent',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.1rem' }}>
                            {contact.name ? contact.name.charAt(0).toUpperCase() : 'W'}
                          </div>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {contact.name}
                              </h4>
                            </div>

                            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '2px 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {contact.last_message || 'Click to view conversation'}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '32px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '0.88rem' }}>
                    <MessageSquare size={32} style={{ margin: '0 auto 8px auto', display: 'block', opacity: 0.4 }} />
                    <span>No active conversations. Book a worker to start chatting!</span>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT CHAT WINDOW */}
            <div style={{ display: 'flex', flexDirection: 'column', background: '#ffffff' }}>
              {activeUserId ? (
                <>
                  {/* Chat Top Header */}
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ffffff' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#008080', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                        {activeUserName ? activeUserName.charAt(0).toUpperCase() : 'W'}
                      </div>

                      <div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                          {activeUserName}
                        </h3>
                        <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <ShieldCheck size={12} /> WorkMatch Verified Pro
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Messages Body */}
                  <div style={{ flex: 1, padding: '24px', overflowY: 'auto', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {msgsLoading ? (
                      <div style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>Loading messages...</div>
                    ) : rawMessages.length > 0 ? (
                      rawMessages.map((msg: any) => {
                        const isMe = msg.sender === user?.id || msg.sender_id === user?.id;

                        return (
                          <div
                            key={msg.id}
                            style={{
                              alignSelf: isMe ? 'flex-end' : 'flex-start',
                              maxWidth: '65%',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: isMe ? 'flex-end' : 'flex-start'
                            }}
                          >
                            <div
                              style={{
                                background: isMe ? '#008080' : '#ffffff',
                                color: isMe ? '#ffffff' : '#0f172a',
                                border: isMe ? 'none' : '1px solid #e2e8f0',
                                padding: '12px 18px',
                                borderRadius: isMe ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                                fontSize: '0.92rem',
                                lineHeight: 1.5,
                                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                              }}
                            >
                              {msg.message}
                            </div>

                            <span style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                              {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                              {isMe && <CheckCheck size={13} color="#008080" />}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        <Clock size={36} style={{ margin: '0 auto 8px auto', display: 'block', opacity: 0.4 }} />
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>No messages yet. Send a greeting to start the conversation!</p>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Bar */}
                  <form onSubmit={handleSendMessage} style={{ padding: '16px 24px', borderTop: '1px solid #e2e8f0', background: '#ffffff', display: 'flex', gap: '12px' }}>
                    <input
                      type="text"
                      placeholder="Type your message to technician..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      style={{ flex: 1, padding: '12px 18px', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '0.92rem', outline: 'none', color: '#0f172a' }}
                    />

                    <button
                      type="submit"
                      className="btn btn-teal"
                      disabled={sending || !messageText.trim()}
                      style={{ padding: '12px 24px', borderRadius: '12px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <span>{sending ? 'Sending...' : 'Send'}</span>
                      <Send size={16} />
                    </button>
                  </form>
                </>
              ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#94a3b8', padding: '40px' }}>
                  <MessageSquare size={48} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>Select a Conversation</h3>
                  <p style={{ fontSize: '0.9rem' }}>Choose a worker from the sidebar to view chat messages.</p>
                </div>
              )}
            </div>

          </div>

    </PortalLayout>
  );
};
