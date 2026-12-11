# QuizDesk

**Your Claude writes the quiz. QuizDesk runs the class test.**

A teacher asks Claude for a quiz. Claude writes it and saves it into QuizDesk over MCP.
QuizDesk gives a public test link that students open on any phone, grades each attempt,
and keeps a gradebook the teacher can edit and export. Claude can also read the results
back and suggest what to re-teach.

**No AI inside.** There are no OpenAI, Anthropic or other AI keys anywhere in this code. The app only stores, serves and grades.

## Stack
- Next.js 16 (App Router) on Vercel
- Postgres on Neon (free tier); tables are created on first request
- MCP: official `@modelcontextprotocol/sdk`, Streamable HTTP, stateless, at `/mcp/<teacher-key>`

## MCP tools
| Tool | What it does |
|---|---|
| `create_quiz` | Save a new quiz (questions, options, correct answer, explanation, marks, time limit). Returns the student link and edit link. |
| `list_quizzes` | All quizzes with attempt counts and averages |
| `get_quiz` | Full quiz, including the teacher's manual edits |
| `update_quiz` | Rename, open/close, change the time limit, add or replace questions |
| `get_results` | Every student's score, plus per-question accuracy and which wrong options were picked |

## Deploy (about 10 minutes)
1. Push this folder to a new GitHub repo:
   ```
   git init && git add . && git commit -m "QuizDesk"
   git branch -M main
   git remote add origin https://github.com/<you>/quizdesk.git
   git push -u origin main
   ```
2. On vercel.com, click **Add New → Project** and import the repo. Leave the defaults (Next.js is detected).
3. Before or after the first deploy, open the project's **Storage** tab and choose **Create Database → Neon (Postgres)**.
   Connect it to the project. This adds `DATABASE_URL` automatically.
4. Optional: in **Settings → Environment Variables**, set `DEMO_KEY` to the reviewer login key you want (defaults to `volopay-demo`).
5. Redeploy (**Deployments → … → Redeploy**) so the database variable is picked up.
6. Open `https://<your-app>.vercel.app`. It should load, and `/login` with key `volopay-demo` should open the demo dashboard.

If anything fails, check **Deployments → Logs**. The usual cause is that `DATABASE_URL` is missing.

## Connect it to Claude (what reviewers do)
1. Open the app and log in with the test key **`volopay-demo`** (or click *Create free workspace*).
2. On the dashboard, open **Connect QuizDesk to Claude** and copy the MCP link
   (`https://<your-app>.vercel.app/mcp/volopay-demo`).
3. In Claude (claude.ai or the desktop app), go to **Settings → Connectors → Add custom connector**,
   name it QuizDesk, paste the link, and click **Add**.
4. In a new chat, make sure QuizDesk is on in the tools menu, then ask:
   *"Make a 5-question quiz on fractions for Class 6 in QuizDesk with a 10 minute limit."*
5. Open the edit link Claude returns, change a question, and click **Save**. Then open the student link, take the quiz, and watch the result appear.

## Run locally
```
npm install
npm run dev      # with no DATABASE_URL, it uses an embedded Postgres (PGlite) in ./.pglite
```
MCP URL locally: `http://localhost:3000/mcp/volopay-demo`

## Security notes (v1)
- Each teacher's MCP link and login key are the same secret. Anyone with it can manage that workspace, so keep it private.
  The next step would be OAuth for the connector.
- Students never receive correct answers before they submit. Grading happens on the server.
