import { useState } from 'react';

const languages = ['general', 'python', 'javascript', 'typescript', 'java', 'cpp', 'go', 'rust', 'html', 'css', 'jsx'];

export default function App() {
  const [language, setLanguage] = useState('general');
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(event) {
    event.preventDefault();
    const text = prompt.trim();
    if (!text || busy) return;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((items) => [...items, { role: 'user', content: text }]);
    setPrompt(''); setError(''); setBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, language, history }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Request failed');
      setMessages((items) => [...items, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setError(`${err.message}. Check that the API is running and configured.`);
    } finally { setBusy(false); }
  }

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="logo">B</span><div><h1>Blue</h1><p>Your AI coding companion</p></div></div><label className="language">Language
      <select value={language} onChange={(e) => setLanguage(e.target.value)}>{languages.map((item) => <option key={item} value={item}>{item === 'cpp' ? 'C++' : item}</option>)}</select>
    </label></header>
    <section className="conversation" aria-live="polite">
      {messages.length === 0 && <div className="welcome"><span className="welcome-logo">B</span><h2>What can I help you build?</h2><p>Ask a question or request code in your chosen language.</p><div className="chips">{['Explain a concept', 'Build a small app', 'Debug my code'].map((x) => <button key={x} onClick={() => setPrompt(x)}>{x}</button>)}</div></div>}
      {messages.map((item, index) => <article className={`message ${item.role}`} key={index}><div className="role">{item.role === 'user' ? 'You' : 'Blue'}</div><pre>{item.content}</pre></article>)}
      {busy && <div className="message assistant"><div className="role">Blue</div><p className="typing">Thinking…</p></div>}
    </section>
    {error && <p className="error" role="alert">{error}</p>}
    <form className="composer" onSubmit={send}><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e); } }} placeholder="Message Blue…" rows="2" maxLength="20000" aria-label="Message Blue" /><button disabled={busy || !prompt.trim()}>{busy ? '…' : 'Send'}</button><small>Enter to send · Shift+Enter for a new line</small></form>
    <footer>AI responses can be inaccurate. Review generated code before using it.</footer>
  </main>;
}
