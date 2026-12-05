import { useState } from 'react';

const languages = ['general', 'python', 'javascript', 'typescript', 'java', 'cpp', 'go', 'rust', 'html', 'css', 'jsx'];
const starter = {
  html: '<main class="card">\n  <h1>Hello, Blue!</h1>\n  <p>Edit the HTML, CSS, and JavaScript, then run it.</p>\n  <button id="hello">Click me</button>\n  <p id="message"></p>\n</main>',
  css: 'body {\n  font-family: system-ui, sans-serif;\n  background: #f0f3ff;\n  padding: 2rem;\n}\n.card {\n  max-width: 420px;\n  margin: 3rem auto;\n  padding: 2rem;\n  border-radius: 18px;\n  background: white;\n  box-shadow: 0 12px 40px #25315b22;\n}\nbutton { padding: .7rem 1rem; cursor: pointer; }',
  javascript: "document.querySelector('#hello').addEventListener('click', () => {\n  document.querySelector('#message').textContent = 'It works!';\n});",
};

const lessons = [
  { id: 'structure', title: 'Build your first page', unit: '01 · HTML foundations', duration: '5 min', description: 'Give your page a heading and a paragraph.', hint: 'Add an <h1> and a <p> element inside the main element.', code: { html: '<main>\n  <!-- Add your heading and paragraph -->\n</main>', css: 'body { font-family: system-ui, sans-serif; padding: 2rem; }', javascript: '' }, check: (code) => /<h1\b[^>]*>.+<\/h1>/is.test(code.html) && /<p\b[^>]*>.+<\/p>/is.test(code.html), success: 'Great start! Your page has a heading and paragraph.' },
  { id: 'style', title: 'Make it colorful', unit: '02 · CSS styling', duration: '6 min', description: 'Style a card with a background color and rounded corners.', hint: 'Create a .card rule with a background color and border-radius.', code: { html: '<main class="card">\n  <h1>Colorful cards</h1>\n  <p>CSS makes pages feel alive.</p>\n</main>', css: 'body { font-family: system-ui, sans-serif; padding: 2rem; }\n/* Style .card here */', javascript: '' }, check: (code) => /\.card\s*\{[^}]*background\s*:/is.test(code.css) && /\.card\s*\{[^}]*border-radius\s*:/is.test(code.css), success: 'Nice styling! Your card has color and rounded corners.' },
  { id: 'events', title: 'Make a button work', unit: '03 · JavaScript basics', duration: '7 min', description: 'Use JavaScript to update the message when the button is clicked.', hint: 'Select #hello, listen for a click, and change #message textContent.', code: { html: '<main class="card">\n  <h1>Make it interactive</h1>\n  <button id="hello">Click me</button>\n  <p id="message">Waiting for a click…</p>\n</main>', css: 'body { font-family: system-ui, sans-serif; padding: 2rem; }\nbutton { padding: .7rem 1rem; cursor: pointer; }', javascript: '// Add a click event listener here' }, check: (code) => /addEventListener\s*\(\s*['"]click['"]/.test(code.javascript) && /textContent\s*=/.test(code.javascript), success: 'It works! You connected a click event to the page.' },
  { id: 'combine', title: 'Create a profile card', unit: '04 · Put it together', duration: '8 min', description: 'Combine structure, styling, and behavior in one mini project.', hint: 'Add a heading, style .card, and give the button a click handler.', code: { html: '<main class="card">\n  <h1>My profile</h1>\n  <p>A little about me.</p>\n  <button id="hello">Say hello</button>\n  <p id="message"></p>\n</main>', css: 'body { font-family: system-ui, sans-serif; padding: 2rem; background: #f0f3ff; }\n.card { padding: 2rem; background: white; border-radius: 18px; }', javascript: "document.querySelector('#hello').addEventListener('click', () => {\n  document.querySelector('#message').textContent = 'Hello there!';\n});" }, check: (code) => /<h1\b/i.test(code.html) && /\.card\s*\{[^}]*background\s*:/is.test(code.css) && /addEventListener\s*\(\s*['"]click['"]/.test(code.javascript), success: 'Project complete! You combined HTML, CSS, and JavaScript.' },
];

function makeDocument(code) {
  const closeScript = '</scr' + 'ipt>';
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${code.css}</style></head><body>${code.html}<script>${code.javascript}\n${closeScript}</body></html>`;
}

function loadProgress() {
  try { return JSON.parse(localStorage.getItem('blue-learning-progress') || '[]'); }
  catch { return []; }
}

export default function App() {
  const [tab, setTab] = useState('learn');
  const [language, setLanguage] = useState('general');
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [code, setCode] = useState(starter);
  const [preview, setPreview] = useState(makeDocument(starter));
  const [runError, setRunError] = useState('');
  const [lessonIndex, setLessonIndex] = useState(0);
  const [lessonCode, setLessonCode] = useState(lessons[0].code);
  const [completed, setCompleted] = useState(loadProgress);
  const [lessonMessage, setLessonMessage] = useState('');

  async function send(event) {
    event.preventDefault();
    const text = prompt.trim();
    if (!text || busy) return;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((items) => [...items, { role: 'user', content: text }]);
    setPrompt(''); setError(''); setBusy(true);
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, language, history }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Request failed');
      setMessages((items) => [...items, { role: 'assistant', content: data.reply }]);
    } catch (err) { setError(`${err.message}. Check that the API is running and configured.`); }
    finally { setBusy(false); }
  }

  function updateCode(key, value, isLesson = false) {
    if (isLesson) setLessonCode((current) => ({ ...current, [key]: value }));
    else setCode((current) => ({ ...current, [key]: value }));
    setRunError('');
  }

  function openLesson(index) {
    setLessonIndex(index);
    setLessonCode(lessons[index].code);
    setLessonMessage('');
  }

  function checkLesson() {
    const lesson = lessons[lessonIndex];
    if (!lesson.check(lessonCode)) { setLessonMessage(`Not quite yet. ${lesson.hint}`); return; }
    const next = [...new Set([...completed, lesson.id])];
    setCompleted(next);
    try { localStorage.setItem('blue-learning-progress', JSON.stringify(next)); } catch { /* Progress remains for this session. */ }
    setLessonMessage(lesson.success);
  }

  function nextLesson() {
    if (lessonIndex < lessons.length - 1) openLesson(lessonIndex + 1);
    else setTab('playground');
  }

  const activeLesson = lessons[lessonIndex];
  const lessonPreview = makeDocument(lessonCode);
  const progress = Math.round((completed.length / lessons.length) * 100);

  return <main className="shell app-shell">
    <header className="topbar">
      <div className="brand"><span className="logo">B</span><div><h1>Blue</h1><p>Your AI coding companion</p></div></div>
      <nav className="app-tabs" aria-label="Workspace">
        <button className={tab === 'learn' ? 'selected' : ''} onClick={() => setTab('learn')}>Learn</button>
        <button className={tab === 'playground' ? 'selected' : ''} onClick={() => setTab('playground')}>Playground</button>
        <button className={tab === 'chat' ? 'selected' : ''} onClick={() => setTab('chat')}>AI Chat</button>
      </nav>
    </header>

    {tab === 'learn' ? <section className="learn-page">
      <aside className="lesson-sidebar">
        <div className="course-title"><span className="course-icon">&lt;/&gt;</span><div><strong>Web Development</strong><small>Beginner path</small></div></div>
        <div className="progress-block"><div className="progress-label"><span>Your progress</span><strong>{progress}%</strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><small>{completed.length} of {lessons.length} lessons complete</small></div>
        <div className="lesson-list">{lessons.map((lesson, index) => <button key={lesson.id} className={`lesson-item ${lessonIndex === index ? 'active' : ''} ${completed.includes(lesson.id) ? 'done' : ''}`} onClick={() => openLesson(index)}><span className="lesson-number">{completed.includes(lesson.id) ? '✓' : String(index + 1).padStart(2, '0')}</span><span className="lesson-text"><small>{lesson.unit}</small><strong>{lesson.title}</strong><small>{lesson.duration}</small></span></button>)}</div>
        <p className="learning-disclaimer">An original Blue learning path; not affiliated with Mimo.</p>
      </aside>
      <div className="lesson-workspace">
        <div className="lesson-heading"><div><span className="lesson-kicker">{activeLesson.unit} · LESSON {lessonIndex + 1} OF {lessons.length}</span><h2>{activeLesson.title}</h2><p>{activeLesson.description}</p></div><button className="next-lesson" onClick={nextLesson}>{lessonIndex === lessons.length - 1 ? 'Open playground →' : 'Next lesson →'}</button></div>
        <div className="lesson-task"><span className="task-spark">✦</span><div><strong>Your challenge</strong><p>{activeLesson.hint}</p></div></div>
        <div className="lesson-coding-grid">
          <div className="editors lesson-editors">{[['html', 'HTML'], ['css', 'CSS'], ['javascript', 'JavaScript']].map(([key, title]) => <section className={`editor-panel ${key}`} key={key}><label htmlFor={`lesson-${key}`}><span className={`language-dot ${key}`}></span>{title}<span className="file-name">{key === 'javascript' ? 'script.js' : `index.${key}`}</span></label><textarea id={`lesson-${key}`} spellCheck="false" autoCapitalize="off" autoComplete="off" autoCorrect="off" value={lessonCode[key]} onChange={(event) => updateCode(key, event.target.value, true)} aria-label={`${title} lesson editor`} /></section>)}</div>
          <section className="preview-panel lesson-preview"><div className="preview-title"><span>Preview</span><span className="preview-status">● Sandbox</span></div><iframe title="Lesson code preview" className="preview-frame" sandbox="allow-scripts" srcDoc={lessonPreview} /></section>
        </div>
        <div className="lesson-footer"><p className={lessonMessage.startsWith('Not quite') ? 'lesson-feedback retry' : 'lesson-feedback'} role="status">{lessonMessage || 'Your work is saved in this browser when you complete the lesson.'}</p><button className="run-button" onClick={checkLesson}>Check answer</button></div>
      </div>
    </section> : tab === 'playground' ? <section className="playground" aria-label="HTML CSS JavaScript playground">
      <div className="playground-heading"><div><h2>Web playground</h2><p>Write HTML, CSS, and JavaScript together and preview your page.</p></div><div className="playground-actions"><button className="reset-button" onClick={() => { setCode(starter); setPreview(makeDocument(starter)); setRunError(''); }}>Reset</button><button className="run-button" onClick={() => { setRunError(''); setPreview(makeDocument(code)); }}>▶ Run</button></div></div>
      <div className="playground-grid"><div className="editors">{[['html', 'HTML'], ['css', 'CSS'], ['javascript', 'JavaScript']].map(([key, title]) => <section className={`editor-panel ${key}`} key={key}><label htmlFor={`editor-${key}`}><span className={`language-dot ${key}`}></span>{title}<span className="file-name">{key === 'javascript' ? 'script.js' : `index.${key}`}</span></label><textarea id={`editor-${key}`} spellCheck="false" autoCapitalize="off" autoComplete="off" autoCorrect="off" value={code[key]} onChange={(event) => updateCode(key, event.target.value)} aria-label={`${title} editor`} /></section>)}</div><section className="preview-panel"><div className="preview-title"><span>Preview</span><span className="preview-status">● Live sandbox</span></div>{runError && <p className="playground-error" role="alert">{runError}</p>}<iframe title="HTML CSS JavaScript output" className="preview-frame" sandbox="allow-scripts" srcDoc={preview} /></section></div>
      <p className="sandbox-note">Preview code runs in an isolated browser sandbox. It does not have access to your Blue account or API keys.</p>
    </section> : <>
      <div className="chat-toolbar"><label className="language">Language<select value={language} onChange={(e) => setLanguage(e.target.value)}>{languages.map((item) => <option key={item} value={item}>{item === 'cpp' ? 'C++' : item}</option>)}</select></label></div>
      <section className="conversation" aria-live="polite">{messages.length === 0 && <div className="welcome"><span className="welcome-logo">B</span><h2>What can I help you build?</h2><p>Ask a question or request code in your chosen language.</p><div className="chips">{['Explain a concept', 'Build a small app', 'Debug my code'].map((x) => <button key={x} onClick={() => setPrompt(x)}>{x}</button>)}</div></div>}{messages.map((item, index) => <article className={`message ${item.role}`} key={index}><div className="role">{item.role === 'user' ? 'You' : 'Blue'}</div><pre>{item.content}</pre></article>)}{busy && <div className="message assistant"><div className="role">Blue</div><p className="typing">Thinking…</p></div>}</section>
      {error && <p className="error" role="alert">{error}</p>}<form className="composer" onSubmit={send}><textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e); } }} placeholder="Message Blue…" rows="2" maxLength="20000" aria-label="Message Blue" /><button disabled={busy || !prompt.trim()}>{busy ? '…' : 'Send'}</button><small>Enter to send · Shift+Enter for a new line</small></form><footer>AI responses can be inaccurate. Review generated code before using it.</footer>
    </>}
  </main>;
}
