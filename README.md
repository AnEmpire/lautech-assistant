# LAUTECH Study Assistant

An AI chat assistant for LAUTECH students — built on Next.js, Groq (free LLM API), and a simple document-based knowledge system you control.

## What this is

- A chat website where students ask questions and get answers in either **Tutor mode** (guided, explains rather than hands over final answers) or **Helper mode** (direct answers).
- Answers are grounded in documents YOU upload (course outlines, past questions, project guidelines) via a simple search step (RAG) before the AI responds.
- **Reliable math**: questions that need calculation are automatically routed through Groq's `compound-mini` system with code execution enabled, so the model computes the answer with real code rather than guessing arithmetic. Answers that used this show a small "⚙ computed, not estimated" tag.
- **File upload**: students can attach `.txt`, `.md`, or `.csv` files (e.g. pasted assignment text, data tables) and ask questions about them.
- Every question + answer is logged so you can review what students ask most and decide what material to add next.

## What this does NOT do (be upfront with students about this)

- **No photo/image upload yet.** Reading handwritten work, diagrams, or scanned PDFs needs a vision-capable model, which isn't free. This is the natural Phase 2 paid-tier feature.
- **No PDF/Word file reading yet** — only plain text files for now. Students can copy-paste text from a PDF/Word doc into the chat as a workaround.
- **Does not generate full submittable projects, essays, or assignments wholesale.** Tutor mode is deliberately built to guide and explain rather than hand over a finished 60-page project a student could submit as their own work. This is intentional — it protects students from academic integrity consequences and protects you as the builder. The assistant will help structure, explain, and draft *sections* collaboratively, not produce a complete document end to end.

## Cost reality (read this before launching to real students)

The free Groq tier is genuinely good, but it has rate limits (requests per minute/day). If usage grows past a few hundred students actively chatting, you may hit those limits and need to either wait, upgrade Groq's paid tier, or switch some traffic to a paid model. The README's Phase 2 notes (further down) cover this.

## Before you start: what you need

1. **Node.js** installed on your computer (v18 or newer). Check with `node --version` in your terminal. If you don't have it: https://nodejs.org
2. **A free Groq API key** — go to https://console.groq.com/keys, sign up, click "Create API Key", copy it somewhere safe.
3. **A GitHub account** (free) — needed to deploy to Vercel.
4. **A Vercel account** (free) — sign up at https://vercel.com using your GitHub account.

## Step 1: Get the project running on your computer

1. Unzip/open this project folder in a terminal (or open it in VS Code and use its terminal).
2. Install dependencies:
   ```
   npm install
   ```
3. Create your local environment file:
   ```
   cp .env.local.example .env.local
   ```
4. Open `.env.local` in a text editor and paste in your real Groq API key:
   ```
   GROQ_API_KEY=gsk_your_actual_key_here
   ```
5. Start the app:
   ```
   npm run dev
   ```
6. Open http://localhost:3000 in your browser. You should see the chat interface. Try asking a question.

If you get an error about a missing key, double check `.env.local` has the exact variable name `GROQ_API_KEY` with no quotes around the value.

## Step 2: Add your own LAUTECH course material

Open the `data/uploads/` folder. You'll see `example-course.json` — that's a template.

To add real material:
1. Create a new file, e.g. `data/uploads/eee401.json`
2. Follow this format (you can have multiple entries in one file):
   ```json
   [
     {
       "id": "eee401-motors",
       "code": "EEE401",
       "title": "Electric Motors — Synchronous vs Induction",
       "content": "Paste your actual notes/content here as plain text..."
     }
   ]
   ```
3. Save the file, restart `npm run dev` (Ctrl+C then run it again) to pick up the new content.
4. Delete `example-course.json` once you've added real material (it's just a placeholder).

**Tip:** if you have PDFs or Word docs of course outlines or past questions, open them, copy the text, and paste it into the `content` field. Break large documents into multiple smaller entries (one per topic/chapter) rather than one giant blob — this helps the search step find the right section to answer from.

## Step 3: Deploy it live (so students can actually use it)

1. Push this project to a GitHub repository (create a new repo on GitHub, then follow GitHub's instructions to push this folder to it — or ask me for the exact git commands when you're ready).
2. Go to https://vercel.com/new and import that GitHub repo.
3. Vercel will detect it's a Next.js app automatically.
4. Before clicking deploy, add an Environment Variable:
   - Name: `GROQ_API_KEY`
   - Value: your real Groq key
5. Click Deploy. Vercel gives you a live URL (e.g. `lautech-assistant.vercel.app`) within a minute or two.

## Step 4: Review usage and improve the knowledge base

Visit `your-deployed-url.vercel.app/api/insights` (or `localhost:3000/api/insights` locally) to see:
- The most frequently asked questions
- A log of recent exchanges

**Important caveat:** on Vercel's free tier, the filesystem is not persistent between deployments — so the chat log resets periodically. This is fine for an early pilot to get a feel for what students ask, but if you want permanent logging once this is in real use, you'll want to swap the simple file-based logger (`lib/logger.js`) for a real database. Good free options: Vercel Postgres, Supabase, or even a Google Sheet via API. Come back and ask me to wire this up when you're ready to scale past the pilot stage.

## Things to know

- **Model**: most questions use Llama 3.3 70B via Groq's free tier. Math/calculation questions automatically route through `groq/compound-mini` with code execution enabled, so numbers are computed rather than guessed. Free tier has rate limits — if you get heavy usage, you may need to add a paid tier or switch providers. The code is structured so swapping providers (e.g. to Claude, OpenAI, or another Groq model) only requires editing `app/api/chat/route.js`.
- **Academic integrity**: Tutor mode is designed to guide rather than hand over final answers for assignment-style questions, and the assistant is explicitly instructed not to generate complete, submittable projects or essays. You can adjust the strictness of this in the system prompts inside `app/api/chat/route.js` — but think carefully before loosening it, since a tool that visibly helps students submit work that isn't theirs is a real liability for both them and you.
- **Knowledge limits**: if no matching course document is found, the assistant is instructed to say so rather than invent LAUTECH-specific facts (like exam dates or lecturer names) it wasn't given. This is intentional — it's safer for it to admit it doesn't know than to confidently make something up.

## On monetizing this

A few honest things worth thinking through before charging students:

- **Free tier now, paid tier later is the right sequence** — prove students actually use and like this before asking anyone to pay.
- **What would justify a paid tier**: image/photo upload (vision model), reading PDF/Word files directly, higher-quality reasoning on harder problems, priority/faster responses if free tier rate limits become an issue.
- **What to be careful about advertising**: don't market this as something that "writes your project" or "does your assignment" — beyond the ethical issue, it's also a fast way to get the tool banned by lecturers/department heads, which kills your user base. Position it as a study and research aid, which is both honest and a real, lasting value proposition.
- **Realistic costs once you add a paid tier**: budget roughly $0.01–$0.05 per question for a frontier vision/reasoning model, so price accordingly (e.g. a monthly student subscription, or a small number of free questions/day with a paid tier for more).

## Folder structure

```
app/
  page.js              -- the chat UI
  layout.js            -- page wrapper
  globals.css          -- styles
  api/chat/route.js     -- calls Groq, does the RAG lookup, logs the exchange
  api/insights/route.js -- lets you review trending questions
data/
  knowledge-base.json   -- seed general LAUTECH facts (don't need to touch)
  uploads/              -- YOUR course material goes here
lib/
  retrieval.js          -- simple keyword search over your documents
  logger.js             -- saves and reads the chat log
```
