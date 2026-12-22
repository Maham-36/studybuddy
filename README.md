# StudyBuddy

StudyBuddy is a virtual study space where you can set a focus timer, mix background sounds, and ask an AI tutor for help without leaving the room. As you finish sessions, your garden grows and new places to study open up.

**[Try StudyBuddy](https://studybuddy-7lz7.vercel.app/)** · [Open AI Buddy](https://studybuddy-7lz7.vercel.app/ai-buddy) · [Setup and deployment](SETUP.md)

![StudyBuddy home with a personalized greeting, focus shortcuts and a growing garden](docs/home.jpg)

## Your first study session

1. **Pick a room.** Open **Study** and choose from eight video rooms. Try mixing rain and piano under **Sounds**, then save the mix for next time.
2. **Set a goal.** Add a task and start the Pomodoro timer. You can track time with or without a subject.
3. **Ask Buddy for help.** Try “Explain photosynthesis with an everyday example, then quiz me one question at a time.”
4. **Take a break.** After 25 total focus minutes, your garden sprouts and Petal Café unlocks. Visit **More → Sanctuary** to adopt Plum, Maple or Mochi.

![Petal Café with a running Pomodoro timer, a study list and Plum reading a book](docs/room.jpg)

## Explore the app

| Feature | What you can do |
| --- | --- |
| AI study tools | Turn notes or text-based PDFs into flashcards, quizzes and exam plans. Mark difficult questions to revisit after ten minutes. |
| Planner | Organize subjects and tasks, schedule events by local date and see weekly focus time. |
| Sound mixer | Blend seven ambient recordings with piano and brown noise. Tap a sound name to hear it alone. |
| Garden and companions | Unlock six illustrated rooms over 20 hours of study. Your companion plays, reads and naps alongside you. |
| Appearance | Switch between light and dark modes. Accent colors change with the time of day. |

## Run locally

Use Node.js 22.13+ and npm. The repository includes the room videos, so the initial download is about 340 MB.

```sh
git clone https://github.com/Maham-36/studybuddy.git
cd studybuddy
npm ci
npm run dev
```

Open the local URL printed by Vite. You can use the rooms, timer, planner and garden without an API key.

### Enable AI tutoring

Create a [Gemini API key](https://aistudio.google.com/apikey) and set `GEMINI_API_KEY` in the server environment before starting Vite. For example, in Bash you can enter the key privately at the prompt.

```bash
read -rsp "Gemini API key: " GEMINI_API_KEY
export GEMINI_API_KEY
npm run dev
```

On Vercel, add the key to the project's environment variables and redeploy. Keep the key server-side and never prefix it with `VITE_`. The tutor needs the `/api/chat` function, so serving only the static build leaves AI features offline.

### Build and test

```sh
npm run build
node --test tests/chat.test.mjs
```

The chat tests use simulated Gemini responses and require no credentials.

## Data and privacy

StudyBuddy saves progress, calendar events, review questions and preferences in the current browser. They do not sync across devices. Clearing site data removes those records.

PDF.js extracts text locally. When you request an AI activity, StudyBuddy sends up to 5,100 characters of the selected material to Google Gemini. Chat requests include study preferences and up to 12 recent messages. Avoid sharing private information. Gemini usage limits and [data terms](https://ai.google.dev/gemini-api/terms) apply.

## Built with

React, Vite, React Router, Motion and Lucide React power the interface. The app uses the Web Audio API for sound mixing, PDF.js for document processing and a Vercel function for Google Gemini.

[Sound sources and licenses](public/sounds/credits.txt) · Created by [Maham](https://github.com/Maham-36)
