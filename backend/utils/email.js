const nodemailer = require('nodemailer');

const sendEmail = async ({ email, subject, html, text }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: { user: process.env.SMTP_EMAIL, pass: process.env.SMTP_PASSWORD }
  });
  await transporter.sendMail({
    from: `"${process.env.FROM_NAME || 'EMS'}" <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: email, subject, html, text
  });
};

module.exports = { sendEmail };
