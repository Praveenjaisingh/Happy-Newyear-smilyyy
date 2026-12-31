# 💖 Magical New Year Surprise Website

Three animated pages for your bestie, all inside `public/index.html` so the music never stops between them.

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your SMTP host/port, email address, app password and notification email.
3. `npm run dev`, then open http://localhost:3000

## Music
Starts when she taps the first button and plays the audio file in `music/`. Replace that file and update its path in `public/script.js` to use a different song.

## Deploy on Vercel
Import the project and add SMTP_HOST, SMTP_PORT, MAIL_USER, MAIL_PASS and MAIL_TO under Environment Variables.
Never upload your `.env` file.
