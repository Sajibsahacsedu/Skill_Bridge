# Skill Bridge: setup and lab demo

## Run it

```bash
cd ~/Documents/skill/Skill_Bridge
./start.sh
```

The browser opens at **http://localhost:5173** (use Chrome). Press **Ctrl+C** to stop.
API docs: http://localhost:8000/docs. Logs: `logs/`.

You need Python 3.10–3.13 (`brew install python@3.13`) and Node.js (`brew install node`).
The script installs everything else on the first run.

## Settings: `BE/.env`

| Setting | Where to get it |
|---|---|
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey |
| `DATABASE_URL` | Supabase → your project → **Connect** → **Session pooler** → URI, with your database password in place of `[YOUR-PASSWORD]` |
| `SECRET_KEY` | any long random text |

**Wrong or forgotten Supabase password?** Supabase → Project Settings → Database → **Reset database password**
(letters and numbers only), put it in `DATABASE_URL`, and run `./start.sh` again.

If Supabase can't be reached, `start.sh` prints a warning and uses a local file, `BE/skillbridge.db`.
Accounts in that file and accounts in Supabase are separate.

## Logins

| Role | Email | Password |
|---|---|---|
| Admin | `dibbyoroy7@gmail.com` | `1234` |
| Job seeker (test) | `playwright.test@example.com` | `PwTest-local-1` |
| Job seeker | Register a new account and upload a PDF CV | your choice |

## Demo plan

1. **Register** as a job seeker with a PDF CV, then log in.
2. **Match Job**: match % for each job, plus missing skills.
3. **Generate Assessment**: the AI writes a quiz; take it and see the score.
4. **Career Roadmap**: e.g. "Backend Developer", 3 months.
5. **Mentor Assistant**: ask "What should I learn next?"
6. **CV Generate**: an AI-written CV.
7. Log in as **admin**: post a job, manage roles and permissions.

The free Gemini tier allows about 15 AI requests a minute per model. If you go over it, some pages
show simple built-in content instead of AI content. Wait a minute and try again.

## How it works

```
Browser: React + Vite (:5173)
   │
FastAPI backend (:8000) ──► Google Gemini (BE/llm.py)
   │
PostgreSQL on Supabase (or the local SQLite file)
```

| Folder / file | What it does |
|---|---|
| `FE/src/pages/` | The website's pages |
| `BE/router/` | API endpoints: login, users, roles, jobs, chat, CV |
| `BE/llm.py` | The only file that calls the AI |
| `BE/models.py`, `BE/migration/` | Database tables |
| `BE/seed_demo.py` | Adds 6 sample jobs |
