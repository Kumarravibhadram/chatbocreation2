import { useState, useCallback } from 'react';
import * as api from '../api/chatApi';

export function useChat() {
  const [sessions, setSessions]               = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [messages, setMessages]               = useState([]);
  const [isLoading, setIsLoading]             = useState(false);
  const [sessionTitle, setSessionTitle]       = useState('AI Engineer Chatbot');

  const refreshSessions = useCallback(async () => {
    const data = await api.listSessions();
    setSessions([...data].reverse());
  }, []);

  const newChat = useCallback(async () => {
    const session = await api.createSession();
    setCurrentSessionId(session.session_id);
    setMessages([]);
    setSessionTitle('New Chat');
    await refreshSessions();
    return session.session_id;
  }, [refreshSessions]);

  const loadSession = useCallback(async (sessionId) => {
    const data = await api.getHistory(sessionId);
    setCurrentSessionId(sessionId);
    setMessages(data.messages);
    setSessionTitle(data.title || 'New Chat');
    await refreshSessions();
  }, [refreshSessions]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;

    let sessionId = currentSessionId;
    if (!sessionId) {
      const session = await api.createSession();
      sessionId = session.session_id;
      setCurrentSessionId(sessionId);
    }

    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setIsLoading(true);

    try {
      const data = await api.sendMessage(sessionId, text);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
      const title = text.length > 50 ? text.substring(0, 50) + '...' : text;
      setSessionTitle(title);
      await refreshSessions();
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `⚠️ **Error:** ${error.message}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [currentSessionId, isLoading, refreshSessions]);

  const deleteSession = useCallback(async (sessionId) => {
    await api.deleteSession(sessionId);
    if (currentSessionId === sessionId) {
      setCurrentSessionId(null);
      setMessages([]);
      setSessionTitle('AI Engineer Chatbot');
    }
    await refreshSessions();
  }, [currentSessionId, refreshSessions]);

  const clearSession = useCallback(async () => {
    if (!currentSessionId) return;
    await api.clearSession(currentSessionId);
    setMessages([]);
    setSessionTitle('New Chat');
    await refreshSessions();
  }, [currentSessionId, refreshSessions]);

  return {
    sessions,
    currentSessionId,
    messages,
    isLoading,
    sessionTitle,
    refreshSessions,
    newChat,
    loadSession,
    sendMessage,
    deleteSession,
    clearSession,
  };
}
