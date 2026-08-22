const nodemailer = require("nodemailer");

const isConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter = null;
if (isConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendEmail({ to, subject, html }) {
  if (!isConfigured) {
    // Local/dev fallback: log instead of failing so the app is usable without SMTP set up.
    console.log(`[email:skipped - SMTP not configured] to=${to} subject="${subject}"`);
    return { skipped: true };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "Society Maintenance <no-reply@society.local>",
      to,
      subject,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error(`[email:failed] to=${to} subject="${subject}"`, err.message);
    return { sent: false, error: err.message };
  }
}

function statusChangeEmail({ residentName, complaintId, category, fromStatus, toStatus, note }) {
  return {
    subject: `Complaint #${complaintId.slice(0, 8)} status updated: ${toStatus.replace("_", " ")}`,
    html: `
      <p>Hi ${residentName},</p>
      <p>Your complaint (<strong>${category}</strong>) has changed status:</p>
      <p><strong>${fromStatus ? fromStatus.replace("_", " ") : "New"} &rarr; ${toStatus.replace("_", " ")}</strong></p>
      ${note ? `<p>Note from admin: ${note}</p>` : ""}
      <p>Complaint ID: ${complaintId}</p>
    `,
  };
}

function importantNoticeEmail({ residentName, title, content }) {
  return {
    subject: `[Important Notice] ${title}`,
    html: `
      <p>Hi ${residentName},</p>
      <p>A new important notice has been posted on the society notice board:</p>
      <h3>${title}</h3>
      <p>${content}</p>
    `,
  };
}

module.exports = { sendEmail, statusChangeEmail, importantNoticeEmail, isConfigured };
