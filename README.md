# English Coach

A free, offline-friendly practice app (PWA) for freelancers who want to speak English on client calls.
The interface is in Urdu; the lessons are short dialogues with a US/UK client.

**Open it:** https://mkaku2400-lang.github.io/english-coach/

## What it does
- 8 lessons: first hello, understanding the task, asking questions, giving a price, a demo on screen share,
  a progress update, handling a delay, ending the call. Each line has its Urdu meaning and a pronunciation hint.
- **Listen:** the phone reads the sentence aloud (browser `speechSynthesis`), slow or normal speed.
- **Speak:** you repeat it; Chrome's speech recognition hears it and the app marks each word right or wrong.
- Progress (streak, lessons done, sentences practised) is kept only on your own device (`localStorage`).
- **AI client role-play:** Google Gemini (free tier, your own API key, stored only on your phone) plays a friendly US client and asks one simple question at a time; after each spoken answer you get short feedback in Urdu and a better sentence to listen to. Free-tier content may be used by Google to improve its products, so never use real client details.
- Installs to the home screen and opens offline (manifest + service worker).

## Notes
- Speaking practice needs Google Chrome (Android or desktop) and an internet connection.
- No accounts, no tracking, no paid APIs. Plain HTML, CSS and JavaScript.

Run locally: `node serve.js`, then open http://localhost:8130
