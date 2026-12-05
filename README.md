# Blue — AI chat, coding playground, and learning path

Blue is an original starter application for chatting with a configured AI model and learning web development through HTML, CSS, and JavaScript exercises. The code playground lets you edit the three files together and preview the page in an isolated browser iframe.

**Important:** this repository does not contain a trained AI model and cannot directly access GitHub Copilot's private model runtime. The API forwards chat requests to an OpenAI-compatible provider that you configure. Keep provider keys on the server; never put them in the browser.

The beginner lessons use an original interface and curriculum inspired by bite-sized coding education apps. Blue is not affiliated with or endorsed by Mimo.

## Project

- `blue/api/` — Python FastAPI service and CLI
- `blue/web/` — React web app with Learn, Playground, and AI Chat sections
- `blue/examples/` — starter examples in requested programming languages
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

Open the local URL printed by Vite. Choose **Learn** for short lessons and progress, **Playground** to experiment freely, or **AI Chat** to ask coding questions. The preview runs in a sandboxed iframe and generated code is not sent to the server unless included in a chat prompt.

## Run the CLI

With the API running, from `blue/api`:

```bash
python cli.py "Write a small Go HTTP server"
```

Or use interactive mode with `python cli.py`.

## Configuration and safety

See [`blue/docs/CONFIGURATION.md`](blue/docs/CONFIGURATION.md). Blue generates code as text and does not compile or execute generated code on the server. Review generated code before using it. Do not send secrets or sensitive data to an AI provider unless you understand its data handling terms.
