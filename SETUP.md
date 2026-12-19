# StudyBuddy

Use Node 22.12+ and run `npm ci`, then `npm run dev`. Set OPENAI_API_KEY in the server environment before starting Vite to enable tutoring locally. Build with `npm run build`.

For Vercel, import the repository as a Vite project. Add OPENAI_API_KEY under Project Settings → Environment Variables for the desired environments and redeploy. Never use a VITE_ prefix for secrets. OPENAI_MODEL defaults to gpt-4.1-mini. The static dist folder alone cannot serve /api/chat.

The tutor sends the most recent 12 messages and study preferences to OpenAI. Chat history stays in component memory. Calendar dates and study records use browser local storage. Before opening the API to public traffic, configure a shared rate limit on /api/chat in Vercel Firewall and monitor provider spending. The function only limits bursts per running instance.
