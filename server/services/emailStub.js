// Email service - stub version. In production, wire up nodemailer.
// Example production config:
//   const nodemailer = require('nodemailer');
//   const transporter = nodemailer.createTransport({
//     service: 'gmail',
//     auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
//   });

async function sendEmail(to, subject, body) {
  console.log('📧 Email stub:', { to, subject, bodyPreview: body.substring(0, 100) + '...' });

  // In production, send real email:
  // await transporter.sendMail({ from: 'noreply@lifeadmin.local', to, subject, html: body });

  return { ok: true, provider: 'stub' };
}

module.exports = { sendEmail };

