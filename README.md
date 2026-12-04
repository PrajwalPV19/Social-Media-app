# QUILLORA

QUILLORA is a literary social platform with a Next.js web app and a FastAPI
writing-assistant service.

## Run the web app

See [quillora-web/README.md](./quillora-web/README.md) for Firebase setup,
environment variables, available routes, and frontend checks.

```powershell
cd quillora-web
npm install
npm run dev
```

## Run the AI service

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python run.py
```

Configure the Gemini API key and a shared `AI_SERVICE_SECRET` in both service
environment files before using AI writing tools.
