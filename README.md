# QUILLORA

QUILLORA is a literary community where readers discover writing and writers
publish their work. The project includes a Next.js web app and a separate
FastAPI service for AI-assisted writing.

## What you can do

- Explore and filter publications.
- Publish writing, manage drafts, and build a writer profile.
- Follow writers, save publications, and join conversations with likes and comments.
- Use AI tools for ideas, titles, rewrites, grammar, continuations, summaries, and feedback.

## Built with

- **Web:** Next.js, React, TypeScript, and Tailwind CSS
- **Data and authentication:** Firebase Authentication and Cloud Firestore
- **Writing assistant:** FastAPI and Google Gemini

## Get started

### Requirements

- Node.js 20.9 or later
- Python 3.10 or later
- A Firebase project for sign-in and app data
- A Google Gemini API key for AI writing tools

### Start the web app

```powershell
cd quillora-web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The public landing page
works without Firebase credentials. Sign-in and app features need Firebase
configuration. Follow the [web setup guide](./quillora-web/README.md) for
environment variables, Firestore rules, and local configuration.

### Start the AI writing service

In a second terminal:

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python run.py
```

Set `GEMINI_API_KEY` and a long random `AI_SERVICE_SECRET` in `ai-service/.env`.
Set the same `AI_SERVICE_SECRET` in `quillora-web/.env.local` so the web app can
call the service. See the [AI service guide](./ai-service/README.md) for its
endpoints and API details.

## Explore the app

| Route | Description |
| --- | --- |
| `/` | Project introduction |
| `/explore` | Browse publications |
| `/signup` and `/login` | Create an account or sign in |
| `/home` | Latest, following, and trending feeds |
| `/studio` | Manage drafts and publications |
| `/studio/new` | Create a publication |
| `/post/[postId]` | Read and discuss a publication |
| `/profile/[username]` | View a writer profile and their work |
| `/library` | View saved publications |
| `/notifications` | View likes, comments, and follows |

## Development

From `quillora-web`, run the available frontend checks:

```powershell
npm run lint
npm run build
```

For setup details and project-specific configuration, see the READMEs in
[`quillora-web`](./quillora-web/README.md) and
[`ai-service`](./ai-service/README.md).
