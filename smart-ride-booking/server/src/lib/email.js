import nodemailer from 'nodemailer';
import { config } from '../config/index.js';

const transporter = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : nodemailer.createTransport({ jsonTransport: true });

function shell(title, body) {
  return `
  <div style="font-family:Inter,Arial,sans-serif;background:#f4f7fb;padding:32px">
    <div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;padding:32px;box-shadow:0 8px 30px rgba(15,23,42,.08)">
      <h1 style="margin:0 0 8px;font-size:22px;color:#0f172a">Smart Ride</h1>
      <p style="color:#64748b;margin:0 0 24px">Your trusted travel partner</p>
      <h2 style="color:#0f172a;font-size:18px">${title}</h2>
      <div style="color:#475569;line-height:1.7;font-size:14px">${body}</div>
      <p style="margin-top:28px;color:#94a3b8;font-size:12px">This is an automated message. Please do not reply.</p>
    </div>
  </div>`;
}

export async function sendMail(to, subject, html) {
  try {
    const info = await transporter.sendMail({
      from: config.smtp.from,
      to,
      subject,
      html,
    });
    if (!config.smtp.host) console.info(`[mail:dev] ${subject} -> ${to}`);
    return info;
  } catch (error) {
    console.error('[mail] failed:', error.message);
    return null;
  }
}

export const mailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to Smart Ride 🎉',
    html: shell(`Hello ${name},`, 'Your account is ready. You can now search routes, compare fares and book tickets in a few clicks.'),
  }),
  bookingConfirmed: (name, booking) => ({
    subject: `Booking confirmed — ${booking.bookingId}`,
    html: shell(
      `Hi ${name}, your ticket is confirmed!`,
      `<p><strong>Booking ID:</strong> ${booking.bookingId}</p>
       <p><strong>Route:</strong> ${booking.from} → ${booking.to}</p>
       <p><strong>Travel date:</strong> ${new Date(booking.travelDate).toLocaleString('en-IN')}</p>
       <p><strong>Seats:</strong> ${booking.seats.map((s) => s.number).join(', ')}</p>
       <p><strong>Amount paid:</strong> ₹${booking.totalAmount}</p>`,
    ),
  }),
  bookingCancelled: (name, booking) => ({
    subject: `Booking cancelled — ${booking.bookingId}`,
    html: shell(
      `Hi ${name}, your booking was cancelled`,
      `<p><strong>Booking ID:</strong> ${booking.bookingId}</p>
       <p><strong>Refund initiated:</strong> ₹${booking.refundAmount || 0}</p>
       <p>Refunds usually reach your original payment method in 5–7 business days.</p>`,
    ),
  }),
  passwordReset: (name, link) => ({
    subject: 'Reset your Smart Ride password',
    html: shell(`Hi ${name},`, `<p>Use the link below to reset your password. It expires in 20 minutes.</p><p><a href="${link}" style="color:#4f46e5">Reset password</a></p>`),
  }),
};
