const nodemailer = require('nodemailer');

function getTransporter() {
  const user = process.env.SMTP_EMAIL;
  const pass = process.env.SMTP_APP_PASSWORD;

  if (
    !user ||
    !pass ||
    user === 'your_gmail@gmail.com' ||
    pass === 'your_16_char_app_password'
  ) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

function formatIST(dateValue) {
  const d = dateValue ? new Date(dateValue) : new Date();
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }) + ' IST';
}

function getAppUrl() {
  return process.env.FRONTEND_URL || 'http://localhost:3000';
}

/**
 * Sends a professional HTML welcome email on registration (never includes passwords).
 */
async function sendWelcomeEmail({ name, email, createdAt }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.log('SMTP not configured; skipping welcome email for', email);
    return false;
  }

  const timestampIST = formatIST(createdAt);
  const appUrl = getAppUrl();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; border-radius: 12px; overflow: hidden; border: 1px solid #1e293b;">
      <div style="background: linear-gradient(135deg, #10b981, #06b6d4); padding: 24px; text-align: center;">
        <h1 style="margin: 0; color: #0f172a; font-size: 24px;">Welcome to TradeSikho</h1>
        <p style="margin: 6px 0 0; color: #0f172a; font-size: 13px; font-weight: 600;">Learn Chart Reading, Risk Management &amp; Trading Discipline</p>
      </div>
      <div style="padding: 24px;">
        <p style="margin-top: 0; font-size: 15px;">Hi <strong>${name}</strong>,</p>
        <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1;">
          Your TradeSikho practice account has been created successfully. You start with <strong>₹1,00,000</strong> virtual capital, real NSE historical charts, and our AI Trading Educator.
        </p>
        <div style="background: #1e293b; border-radius: 8px; padding: 16px; margin: 18px 0; font-size: 13px;">
          <p style="margin: 4px 0;"><strong>Name:</strong> ${name}</p>
          <p style="margin: 4px 0;"><strong>Registered Email:</strong> ${email}</p>
          <p style="margin: 4px 0;"><strong>Registered At:</strong> ${timestampIST}</p>
        </div>
        <div style="text-align: center; margin: 24px 0 8px;">
          <a href="${appUrl}" style="display: inline-block; background: #10b981; color: #0f172a; text-decoration: none; font-weight: 700; padding: 12px 24px; border-radius: 8px; font-size: 14px;">
            Open TradeSikho Workspace
          </a>
        </div>
      </div>
      <div style="background: #020617; padding: 14px 24px; text-align: center; font-size: 11px; color: #64748b;">
        TradeSikho Education Platform • Practice Risk-Free Before Trading Live
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"TradeSikho" <${process.env.SMTP_EMAIL}>`,
    to: email,
    subject: 'Welcome to TradeSikho — Your Trading Practice Account is Ready',
    html,
  });

  return true;
}

/**
 * Sends a clean HTML payment receipt email after successful Pro upgrade.
 */
async function sendPaymentReceiptEmail({ name, email, payment, planExpiresAt }) {
  const transporter = getTransporter();
  if (!transporter) {
    console.log('SMTP not configured; skipping payment receipt email for', email);
    return false;
  }

  const paidAtIST = formatIST(payment.updatedAt || payment.createdAt);
  const expiresIST = formatIST(planExpiresAt);

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; border-radius: 12px; overflow: hidden; border: 1px solid #1e293b;">
      <div style="background: #10b981; padding: 20px; text-align: center;">
        <h2 style="margin: 0; color: #0f172a;">Payment Successful — TradeSikho Pro</h2>
      </div>
      <div style="padding: 24px; font-size: 14px;">
        <p style="margin-top: 0;">Hi <strong>${name}</strong>,</p>
        <p style="color: #cbd5e1;">Thank you for upgrading to TradeSikho Pro. Here is your payment receipt:</p>
        <div style="background: #1e293b; border-radius: 8px; padding: 16px; margin: 16px 0; font-size: 13px;">
          <p style="margin: 4px 0;"><strong>Order ID:</strong> ${payment.orderId}</p>
          <p style="margin: 4px 0;"><strong>Transaction Ref:</strong> ${payment.transactionRef}</p>
          <p style="margin: 4px 0;"><strong>Plan Tier:</strong> ${payment.planTier}</p>
          <p style="margin: 4px 0;"><strong>Amount Paid:</strong> ₹${payment.amount}</p>
          <p style="margin: 4px 0;"><strong>Method:</strong> ${payment.paymentMethod} (${payment.providerOrBank})</p>
          <p style="margin: 4px 0;"><strong>Account / Card:</strong> ${payment.maskedDetail}</p>
          <p style="margin: 4px 0;"><strong>Paid At:</strong> ${paidAtIST}</p>
          <p style="margin: 4px 0;"><strong>Valid Until:</strong> ${expiresIST}</p>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"TradeSikho Billing" <${process.env.SMTP_EMAIL}>`,
    to: email,
    subject: `TradeSikho Pro Receipt — Order ${payment.orderId}`,
    html,
  });

  return true;
}

module.exports = { sendWelcomeEmail, sendPaymentReceiptEmail };
