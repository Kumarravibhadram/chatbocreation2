import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import InputBar from './components/InputBar';
import { useChat } from './hooks/useChat';
import './App.css';

export default function App() {
  const [theme, setTheme]           = useState('dark');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const chat = useChat();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    chat.refreshSessions();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleTheme   = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  const toggleSidebar = () => setSidebarOpen((o) => !o);

  return (
    <div className="app-layout">
      <Sidebar
        open={sidebarOpen}
        sessions={chat.sessions}
        currentSessionId={chat.currentSessionId}
        theme={theme}
        onNewChat={chat.newChat}
        onLoadSession={chat.loadSession}
        onDeleteSession={chat.deleteSession}
        onToggleTheme={toggleTheme}
      />

      <div className="app-main">
        {/* ── Top Bar ── */}
        <header className="topbar">
          <button className="icon-btn" onClick={toggleSidebar} title="Toggle sidebar">
            <MenuIcon />
          </button>
          <span className="topbar-title">{chat.sessionTitle}</span>
          <span className="model-badge">GPT-4o-mini</span>
          {chat.messages.length > 0 && (
            <button className="clear-btn" onClick={chat.clearSession} title="Clear chat">
              <TrashIcon /> Clear
            </button>
          )}
        </header>

        {/* ── Chat ── */}
        <ChatArea
          messages={chat.messages}
          isLoading={chat.isLoading}
          onSuggestion={chat.sendMessage}
        />

        {/* ── Input ── */}
        <InputBar onSend={chat.sendMessage} isLoading={chat.isLoading} />
      </div>
    </div>
  );
}

/* ── Inline micro-icons (no dependency needed) ──────────────────────────── */
function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6"  x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  );
}
