const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Initialize Twilio
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID || 'AC_MOCK_SID', 
  process.env.TWILIO_AUTH_TOKEN || 'MOCK_TOKEN'
);

const app = express();
app.use(cors());
app.use(express.json());

let transporter;

async function initMailer() {
  const testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  console.log('✅ Test Mailer Initialized! Ready to send test emails.');
}

initMailer();

app.post('/api/send-email', async (req, res) => {
  const { to, subject, text, html } = req.body;
  
  if (!transporter) {
    return res.status(500).json({ error: "Mailer not initialized yet" });
  }

  try {
    let info = await transporter.sendMail({
      from: '"TaxPilot Auto-Pilot" <noreply@taxpilot.app>',
      to: to || "client@example.com",
      subject: subject || "Important Document Reminder",
      text: text,
      html: html || `<p>${text}</p>`,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log("Mail sent! Preview here: ", previewUrl);
    res.json({ success: true, previewUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/send-sms', async (req, res) => {
  const { to, message } = req.body;
  try {
    const twilioResponse = await twilioClient.messages.create({
      body: message,
      from: '+14155238886',
      to: to.startsWith('+') ? to : `+${to}`
    });
    console.log("Twilio SMS sent successfully! SID:", twilioResponse.sid);
    res.json({ success: true, sid: twilioResponse.sid });
  } catch (error) {
    console.error("Twilio Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = 5177;
app.listen(PORT, () => {
  console.log(`TaxPilot Mock Email Server running on http://localhost:${PORT}`);
});
