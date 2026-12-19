import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';
import { cacheGet, cacheSet } from '../../config/redis.js';

const OTP_TTL_SECONDS = 600; // 10 minutes

function hashOtp(email: string, otp: string): string {
  return crypto
    .createHash('sha256')
    .update(`${email.toLowerCase().trim()}:${otp}:${env.JWT_ACCESS_SECRET}`)
    .digest('hex');
}

export async function generateAndSendEmailOtp(email: string): Promise<{ sent: boolean }> {
  const normalizedEmail = email.toLowerCase().trim();
  const otp = String(crypto.randomInt(100000, 999999));
  const otpHash = hashOtp(normalizedEmail, otp);

  await cacheSet(`otp:${normalizedEmail}`, otpHash, OTP_TTL_SECONDS);

  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: normalizedEmail,
      subject: 'Your bestCRM Verification Code',
      text: `Your bestCRM verification code is ${otp}. It expires in 10 minutes.`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #EDE9FE;border-radius:16px;">
          <h2 style="color:#1E1B4B;margin:0 0 12px;">Verify your email address</h2>
          <p style="color:#475569;font-size:14px;line-height:1.6;">Use the 6-digit verification code below to continue on <strong>bestCRM</strong>:</p>
          <div style="margin:20px 0;padding:16px;background:#F3EEFF;border-radius:12px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#5B21B6;">
            ${otp}
          </div>
          <p style="color:#64748B;font-size:12px;">This code is valid for 10 minutes. If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    });

    return { sent: true };
  }

  if (env.NODE_ENV === 'production') {
    throw new Error('Email verification service (SMTP) is not configured on the server.');
  }

  // Development/Test log only (never returned in API response)
  console.info(`[OTP-DEV] Verification code for ${normalizedEmail}: ${otp}`);
  return { sent: true };
}

export async function verifyEmailOtp(email: string, otp: string): Promise<boolean> {
  const normalizedEmail = email.toLowerCase().trim();
  const storedHash = await cacheGet(`otp:${normalizedEmail}`);
  if (!storedHash) return false;

  const candidateHash = hashOtp(normalizedEmail, otp.trim());
  const valid = crypto.timingSafeEqual(
    Buffer.from(storedHash, 'hex'),
    Buffer.from(candidateHash, 'hex')
  );

  if (valid) {
    // Invalidate OTP immediately after successful verification (one-time use)
    await cacheSet(`otp:${normalizedEmail}`, 'used', 1);
  }

  return valid;
}
