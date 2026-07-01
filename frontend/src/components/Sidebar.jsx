import './Sidebar.css';

const SUGGESTIONS = [
  'What is LangChain?',
  'Explain RAG architecture',
  'What is a vector database?',
  'How do LLMs work?',
  'What is LangSmith?',
  'Explain prompt engineering',
];

export default function Sidebar({
  open,
  sessions,
  currentSessionId,
  theme,
  onNewChat,
  onLoadSession,
  onDeleteSession,
  onToggleTheme,
}) {
  return (
    <aside className={`sidebar${open ? '' : ' sidebar--closed'}`}>
      {/* Header */}
      <div className="sidebar__header">
        <div className="sidebar__logo">🤖</div>
        <span className="sidebar__brand">AI Engineer</span>
      </div>

      {/* New Chat */}
      <button className="sidebar__new-chat" onClick={onNewChat}>
        <PlusIcon /> New Chat
      </button>

      {/* Session List */}
      <p className="sidebar__label">Chat History</p>
      <div className="sidebar__sessions">
        {sessions.length === 0 && (
          <p className="sidebar__empty">No chats yet. Start one!</p>
        )}
        {sessions.map((s) => (
          <div
            key={s.session_id}
            className={`sidebar__session${s.session_id === currentSessionId ? ' sidebar__session--active' : ''}`}
            onClick={() => onLoadSession(s.session_id)}
          >
            <ChatIcon />
            <span className="sidebar__session-title">{s.title}</span>
            <button
              className="sidebar__delete"
              title="Delete chat"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteSession(s.session_id);
              }}
            >
              <XIcon />
            </button>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="sidebar__footer">
        <button className="icon-btn-sm" onClick={onToggleTheme} title="Toggle theme">
          {theme === 'dark' ? <MoonIcon /> : <SunIcon />}
        </button>
        <span className="sidebar__model">gpt-4o-mini</span>
      </div>
    </aside>
  );
}

/* ── SVG Icons ───────────────────────────────────────────────────────────── */
function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: 'var(--text-muted)' }}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}
function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}
