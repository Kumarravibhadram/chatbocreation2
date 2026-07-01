import './WelcomeScreen.css';

const SUGGESTIONS = [
  'What is LangChain?',
  'Explain RAG architecture',
  'What is a vector database?',
  'How do LLMs work?',
  'What is LangSmith?',
  'Explain prompt engineering',
];

export default function WelcomeScreen({ onSuggestion }) {
  return (
    <div className="welcome">
      <div className="welcome__icon">🤖</div>
      <h1 className="welcome__title">AI Engineer Assistant</h1>
      <p className="welcome__sub">
        Powered by <strong>LangChain</strong> &amp; <strong>OpenAI</strong>.
        Ask me anything about AI, ML, LLMs, or software engineering.
      </p>
      <div className="welcome__chips">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            className="welcome__chip"
            onClick={() => onSuggestion(s)}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
