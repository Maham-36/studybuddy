# StudyBuddy

Use Node 22.12+ and run `npm ci`, then `npm run dev`. Set GEMINI_API_KEY in the server environment before starting Vite to enable tutoring locally. Build with `npm run build`.

For Vercel, import the repository as a Vite project. Add GEMINI_API_KEY under Project Settings → Environment Variables for the desired environments and redeploy. Never use a VITE_ prefix for secrets. GEMINI_MODEL defaults to gemini-3.1-flash-lite. The static dist folder alone cannot serve /api/chat.

The tutor sends the most recent 12 messages and study preferences to Google Gemini. Chat history stays in component memory. Calendar dates and study records use browser local storage. Before opening the API to public traffic, configure a shared rate limit on /api/chat in Vercel Firewall and monitor provider spending. The function only limits bursts per running instance.

Create a key in https://aistudio.google.com/apikey for an eligible free-tier project. Leave billing disabled to avoid paid usage. Free quotas vary and Google may use free-tier interactions to improve products. Avoid personal or confidential details. No OpenAI key is used. For a smoke test ask Buddy to teach fractions, then ask for a quiz in the same chat.
