# QUILLORA

QUILLORA is a literary community for publishing and discovering writing. The web
app is built with Next.js, Firebase Authentication, and Cloud Firestore. Its
writing assistant is a separate FastAPI service backed by Google Gemini.

## Requirements

- Node.js 20.9 or later
- Python 3.10 or later
- A Firebase project with Email/Password and Google sign-in enabled
- A Google Gemini API key to use the AI writing tools

## Configure Firebase

1. Copy `.env.local.example` to `.env.local`.
2. Set the `NEXT_PUBLIC_FIREBASE_*` values from your Firebase web app.
3. Create a Firebase service account and set `FIREBASE_CLIENT_EMAIL` and
   `FIREBASE_PRIVATE_KEY` for the server-side Firebase Admin SDK. Store the
   private key with newlines escaped as `\n`.
4. Deploy `firestore.rules` and `firestore.indexes.json` to your Firebase
   project.
5. Add `localhost` to the Firebase Authentication authorized domains.

The public landing page runs without Firebase credentials. Sign-in, publishing,
social features, and server-backed pages require valid Firebase configuration.

## Run locally

In one terminal, start the AI service:

```powershell
cd ..\ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `GEMINI_API_KEY` and a long random `AI_SERVICE_SECRET` in `ai-service/.env`.
Use the same secret for `AI_SERVICE_SECRET` in `quillora-web/.env.local`, then
start the service:

```powershell
python run.py
```

In another terminal:

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The AI service health
endpoint is [http://localhost:8000/health](http://localhost:8000/health), and
its OpenAPI documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

## Checks

```powershell
npm run lint
npm run build
```

## Main routes

- `/` — public introduction
- `/explore` — browse and filter publications
- `/signup` and `/login` — create an account or sign in
- `/home` — latest, following, and trending feeds
- `/studio` — manage drafts and publications
- `/studio/new` — create a publication
- `/post/[postId]` — read and discuss a publication
- `/profile/[username]` — writer profile and publications
- `/library` — saved publications
- `/notifications` — likes, comments, and follows
- `/admin` — moderation dashboard for administrators
