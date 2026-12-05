# Blue — AI chat and coding assistant

Blue is a starter application for chatting with a configured AI model and requesting code in Python, JavaScript, TypeScript, Java, C++, Go, Rust, HTML, CSS, and JSX.

**Important:** this repository does not contain a trained AI model and cannot directly access GitHub Copilot's private model runtime. The API forwards chat requests to an OpenAI-compatible provider that you configure. Keep provider keys on the server; never put them in the browser.

## Project

- `blue/api/` — Python FastAPI service and CLI
- `blue/web/` — React + JSX chat interface with HTML/CSS
- `blue/examples/` — small starter examples in each requested language
- `blue/docs/` — configuration and language notes

## Run the API

```bash
cd blue/api
python -m venv .venv
# macOS/Linux: source .venv/bin/activate
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
cp .env.example .env  # Windows: copy .env.example .env
```

Edit `.env` and set `AI_API_KEY`, `AI_API_URL` (the provider's OpenAI-compatible base URL), and `AI_MODEL`. Then start the API:

```bash
uvicorn app:app --reload --host 127.0.0.1 --port 8080
```

API docs are available at `http://127.0.0.1:8080/docs`.

## Run the web app

In another terminal:

```bash
cd blue/web
npm install
npm run dev
```

Open the local URL printed by Vite. The web app calls the API at `http://127.0.0.1:8080` by default; set `VITE_API_URL` if needed.

## Run the CLI

With the API running, from `blue/api`:

```bash
python cli.py "Write a small Go HTTP server"
```

Or use interactive mode:

```bash
python cli.py
```

## Configuration and safety

See [`blue/docs/CONFIGURATION.md`](blue/docs/CONFIGURATION.md). The examples are illustrative source files; Blue generates text and does not compile or execute generated code. Do not send secrets or sensitive data to an AI provider unless you understand its data handling terms.
