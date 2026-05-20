import nodemailer from 'nodemailer';

let transporter;

function createTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.FROM_EMAIL || (user ? user : undefined);

  if (host && port && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for other ports
      auth: { user, pass }
    });
    return transporter;
  }

  // No SMTP configured - fallback to a noop transporter that logs to console
  transporter = {
    sendMail: async (mail) => {
      console.warn('SMTP not configured. OTP email not sent. Suppressing sensitive content in logs.');
      console.log('--- OTP Email (suppressed) ---');
      console.log('To:', mail.to);
      console.log('Subject:', mail.subject);
      console.log('-----------------');
      return { accepted: [mail.to] };
    }
  };
  return transporter;
}

export async function sendOtpEmail(to, otp, opts = {}) {
  const tr = createTransporter();
  const from = process.env.FROM_EMAIL || process.env.SMTP_USER || 'no-reply@example.com';
  const subject = opts.subject || 'Your verification code';
  const text = `Your verification code is ${otp}. It expires in 15 minutes.`;
  const html = opts.html || `<p>Your verification code is <strong>${otp}</strong>. It expires in 15 minutes.</p>`;

  try {
    const info = await tr.sendMail({ from, to, subject, text, html });
    return info;
  } catch (err) {
    console.error('Failed to send OTP email', err);
    throw err;
  }
}
