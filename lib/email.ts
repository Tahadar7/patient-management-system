import nodemailer from "nodemailer";
import { formatDateTime } from "./utils";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER!,
    pass: process.env.EMAIL_PASS!,
  },
});

type BaseEmailParams = {
  patientEmail: string;
  patientName?: string;
  schedule: string | Date;
  doctorName?: string;
  timeZone: string;
};

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!options.to) return;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.EMAIL_USER,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });
  } catch (error) {
    console.error("Error sending email:", error);
  }
}

function emailWrapper(content: string) {
  return `
  <div style="
    background-color:#1a1d21;
    padding:24px;
    font-family:Arial, Helvetica, sans-serif;
    color:#ffffff;
  ">
    <div style="
      max-width:600px;
      margin:0 auto;
      background-color:#1f2937;
      border-radius:16px;
      padding:24px;
    ">
      <h2 style="
        color:#24ae7c;
        margin-bottom:20px;
        text-align:center;
      ">
        HealthOps
      </h2>

      ${content}

      <hr style="border:none;border-top:1px solid #374151;margin:32px 0;" />

      <p style="
        color:#9ca3af;
        font-size:13px;
        text-align:center;
      ">
        © ${new Date().getFullYear()} HealthOps. All rights reserved.
      </p>
    </div>
  </div>
  `;
}

export async function sendAppointmentScheduledEmail(params: BaseEmailParams) {
  const { dateTime } = formatDateTime(params.schedule, params.timeZone);

  const subject = "Appointment Confirmed – HealthOps";

  const html = emailWrapper(`
    <p>Hello ${params.patientName || "Patient"},</p>

    <p>
      Your appointment has been
      <strong style="color:#24ae7c;">successfully scheduled</strong>.
    </p>

    <div style="
      margin:20px 0;
      padding:16px;
      background:#111827;
      border-radius:12px;
    ">
      <p><strong>Date & Time:</strong> ${dateTime}</p>
      <p><strong>Doctor:</strong> ${params.doctorName || "Not specified"}</p>
    </div>

    <p>
      If you need to make any changes, please contact the clinic.
    </p>
  `);

  await sendEmail({
    to: params.patientEmail,
    subject,
    html,
  });
}

export async function sendAppointmentCancelledEmail(
  params: BaseEmailParams & { cancellationReason?: string }
) {
  const { dateTime } = formatDateTime(params.schedule, params.timeZone);

  const subject = "Appointment Cancelled – HealthOps";

  const html = emailWrapper(`
    <p>Hello ${params.patientName || "Patient"},</p>

    <p style="color:#f37877;">
      We regret to inform you that your appointment has been cancelled.
    </p>

    <div style="
      margin:20px 0;
      padding:16px;
      background:#111827;
      border-radius:12px;
    ">
      <p><strong>Original Date & Time:</strong> ${dateTime}</p>
      <p><strong>Doctor:</strong> ${params.doctorName || "Not specified"}</p>
      <p><strong>Reason:</strong> ${
        params.cancellationReason || "Not specified"
      }</p>
    </div>

    <p>
      Please contact the clinic if you would like to reschedule.
    </p>
  `);

  await sendEmail({
    to: params.patientEmail,
    subject,
    html,
  });
}

export async function sendAppointmentRequestReceivedEmail({
  patientEmail,
  patientName,
}: {
  patientEmail: string;
  patientName?: string;
}) {
  const subject = "Appointment Request Received – HealthOps";

  const html = emailWrapper(`
    <p>Hello ${patientName || "Patient"},</p>

    <p>
      We have received your appointment request and it is currently
      <strong style="color:#79b5ec;">pending admin approval</strong>.
    </p>

    <p>
      Our team will review your request and notify you once it is confirmed.
    </p>
  `);

  await sendEmail({
    to: patientEmail,
    subject,
    html,
  });
}

export async function sendOTPEmail({
  email,
  otp,
  adminName,
}: {
  email: string;
  otp: string;
  adminName?: string;
}) {
  const subject = "Your One-Time Password (OTP) – HealthOps";

  const html = emailWrapper(`
    <p>Hello ${adminName || "Admin"},</p>

    <p>
      Use the following one-time password to log in to the
      <strong>HealthOps Admin Dashboard</strong>.
    </p>

    <div style="
      margin:24px 0;
      padding:20px;
      text-align:center;
      font-size:32px;
      font-weight:bold;
      letter-spacing:6px;
      background:#111827;
      border-radius:12px;
      color:#24ae7c;
    ">
      ${otp}
    </div>

    <p style="color:#f37877;">
      This OTP is valid for <strong>1 minute only</strong>.
    </p>

    <p>
      If you did not request this OTP, please contact support immediately.
    </p>
  `);

  await sendEmail({
    to: email,
    subject,
    html,
  });
}
