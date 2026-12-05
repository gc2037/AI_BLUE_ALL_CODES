import { useState } from 'react';

const languages = ['general', 'python', 'javascript', 'typescript', 'java', 'cpp', 'go', 'rust', 'html', 'css', 'jsx'];
const starter = {
  html: '<main class="card">\n  <h1>Hello, Blue!</h1>\n  <p>Edit the HTML, CSS, and JavaScript, then run it.</p>\n  <button id="hello">Click me</button>\n  <p id="message"></p>\n</main>',
  css: 'body {\n  font-family: system-ui, sans-serif;\n  background: #f0f3ff;\n  padding: 2rem;\n}\n.card {\n  max-width: 420px;\n  margin: 3rem auto;\n  padding: 2rem;\n  border-radius: 18px;\n  background: white;\n  box-shadow: 0 12px 40px #25315b22;\n}\nbutton { padding: .7rem 1rem; cursor: pointer; }',
  javascript: "document.querySelector('#hello').addEventListener('click', () => {\n  document.querySelector('#message').textContent = 'It works!';\n});",
};

function makeDocument(code) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${code.css}</style></head><body>${code.html}<script>${code.javascript}\\n<\\/script></body></html>`;
}

export default function App() {
  const [tab, setTab] = useState('playground');
  const [language, setLanguage] = useState('general');
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState(starter);
  const [preview, setPreview] = useState(makeDocument(starter));
  const [runError, setRunError] = useState('');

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

  function updateCode(key, value) {
    setCode((current) => ({ ...current, [key]: value }));
    setRunError('');
  }

  function runCode() {
    setRunError('');
    setPreview(makeDocument(code));
  }

  return <main className="shell app-shell">
    <header className="topbar">
      <div className="brand"><span className="logo">B</span><div><h1>Blue</h1><p>Your AI coding companion</p></div></div>
      <nav className="app-tabs" aria-label="Workspace">
        <button className={tab === 'playground' ? 'selected' : ''} onClick={() => setTab('playground')}>Playground</button>
        <button className={tab === 'chat' ? 'selected' : ''} onClick={() => setTab('chat')}>AI Chat</button>
      </nav>
    </header>

    {tab === 'playground' ? <section className="playground" aria-label="HTML CSS JavaScript playground">
      <div className="playground-heading"><div><h2>Web playground</h2><p>Write HTML, CSS, and JavaScript together and preview your page.</p></div>
        <div className="playground-actions"><button className="reset-button" onClick={() => { setCode(starter); setPreview(makeDocument(starter)); setRunError(''); }}>Reset</button><button className="run-button" onClick={runCode}>▶ Run</button></div>
      </div>
      <div className="playground-grid">
        <div className="editors">
          {[['html', 'HTML', 'markup'], ['css', 'CSS', 'styles'], ['javascript', 'JavaScript', 'logic']].map(([key, title, label]) => <section className={`editor-panel ${key}`} key={key}>
            <label htmlFor={`editor-${key}`}><span className={`language-dot ${key}`}></span>{title}<span className="file-name">{key === 'javascript' ? 'script.js' : `index.${key}`}</span></label>
            <textarea id={`editor-${key}`} spellCheck="false" autoCapitalize="off" autoComplete="off" autoCorrect="off" value={code[key]} onChange={(event) => updateCode(key, event.target.value)} aria-label={`${title} editor`} />
          </section>)}
        </div>
        <section className="preview-panel"><div className="preview-title"><span>Preview</span><span className="preview-status">● Live sandbox</span></div>
          {runError && <p className="playground-error" role="alert">{runError}</p>}
          <iframe title="HTML CSS JavaScript output" className="preview-frame" sandbox="allow-scripts" srcDoc={preview} />
        </section>
      </div>
      <p className="sandbox-note">Preview code runs in an isolated browser sandbox. It does not have access to your Blue account or API keys.</p>
    </section> : <>
      <div className="chat-toolbar"><label className="language">Language<select value={language} onChange={(e) => setLanguage(e.target.value)}>{languages.map((item) => <option key={item} value={item}>{item === 'cpp' ? 'C++' : item}</option>)}</select></label></div>
      <section className="conversation" aria-live="polite">
        {messages.length === 0 && <div className="welcome"><span className="welcome-logo">B</span><h2>What can I help you build?</h2><p>Ask a question or request code in your chosen language.</p><div className="chips">{['Explain a concept', 'Build a small app', 'Debug my code'].map((x) => <button key={x} onClick={() => setPrompt(x)}>{x}</button>)}</div></div>}
        {messages.map((item, index) => <article className={`message ${item.role}`} key={index}><div className="role">{item.role === 'user' ? 'You' : 'Blue'}</div><pre>{item.content}</pre></article>)}
        {busy && <div className="message assistant"><div className="role">Blue</div><p className="typing">Thinking…</p></div>}
      </section>
      {error && <p className="error" role="alert">{error}</p>}
      <form className="composer" onSubmit={send}><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e); } }} placeholder="Message Blue…" rows="2" maxLength="20000" aria-label="Message Blue" /><button disabled={busy || !prompt.trim()}>{busy ? '…' : 'Send'}</button><small>Enter to send · Shift+Enter for a new line</small></form>
      <footer>AI responses can be inaccurate. Review generated code before using it.</footer>
    </>}
  </main>;
}
