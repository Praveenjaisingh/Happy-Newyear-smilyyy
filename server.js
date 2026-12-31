require('dotenv').config();
const path = require('path');
const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.use('/music', express.static(path.join(__dirname, 'music'), {
  setHeaders: res => res.setHeader('Content-Type', 'audio/mpeg'),
}));

let lastSent = 0;
app.post('/api/unlock', async (req, res) => {
  const {
    SMTP_HOST,
    SMTP_PORT,
    MAIL_USER,
    MAIL_PASS,
    MAIL_TO,
    EMAIL_USER,
    EMAIL_PASS,
    NOTIFY_EMAIL,
  } = process.env;
  const emailUser = MAIL_USER || EMAIL_USER;
  const emailPass = MAIL_PASS || EMAIL_PASS;
  const notifyEmail = MAIL_TO || NOTIFY_EMAIL;
  const smtpPort = SMTP_PORT ? Number(SMTP_PORT) : 587;
  const missingSettings = [];
  if (!emailUser) missingSettings.push('MAIL_USER (or EMAIL_USER)');
  if (!emailPass) missingSettings.push('MAIL_PASS (or EMAIL_PASS)');
  if (!notifyEmail) missingSettings.push('MAIL_TO (or NOTIFY_EMAIL)');
  if (missingSettings.length) {
    console.warn(`Email settings are missing (${missingSettings.join(', ')}), so no email was sent.`);
    return res.status(503).json({ ok: false });
  }
  if (SMTP_HOST && (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)) {
    console.warn('SMTP_PORT must be a valid port number, so no email was sent.');
    return res.status(503).json({ ok: false });
  }
  if (Date.now() - lastSent < 60_000) return res.json({ ok: true, sent: false });
  try {
    const mailer = nodemailer.createTransport(SMTP_HOST
      ? {
          host: SMTP_HOST,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: { user: emailUser, pass: emailPass },
        }
      : { service: 'gmail', auth: { user: emailUser, pass: emailPass } });
    await mailer.sendMail({
      from: emailUser,
      to: notifyEmail,
      subject: '🎉 Your bestie unlocked the surprise!',
      text: `The surprise was unlocked on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}.`,
    });
    lastSent = Date.now();
    res.json({ ok: true, sent: true });
  } catch (err) {
    console.error('Email failed:', err.message);
    res.status(500).json({ ok: false });
  }
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Open http://localhost:${port}`));
}
module.exports = app;
