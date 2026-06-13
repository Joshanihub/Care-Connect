import { Resend } from 'resend';
import {
  verificationTemplate,
  passwordResetTemplate,
  welcomeTemplate,
  securityAlertTemplate,
} from './email-templates';

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL;
const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

function parseResendError(error: unknown) {
  const maybeError = error as Record<string, unknown>;
  const message = String(maybeError?.message || maybeError?.error || error);

  if (
    message.includes('domain is not verified') ||
    message.includes('domain not verified') ||
    message.includes('verification required')
  ) {
    return new Error(
      'Email delivery failed because the sending domain is not verified in Resend. Please configure RESEND_FROM_EMAIL to a verified address or verify your sending domain at https://resend.com/domains.'
    );
  }

  return new Error(message);
}

async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!fromEmail) {
    throw new Error(
      'RESEND_FROM_EMAIL is not configured. Set RESEND_FROM_EMAIL to a verified sending address before sending email.'
    );
  }

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    const sendError = parseResendError(error);
    console.error('Email send failed:', sendError);
    throw sendError;
  }
}

export async function sendVerificationEmail(email: string, token: string, firstName: string) {
  const verificationLink = `${appUrl}/api/auth/verify?token=${token}`;
  return sendEmail({
    to: email,
    subject: 'Verify your CareConnect account',
    html: verificationTemplate(firstName, verificationLink),
  });
}

export async function sendPasswordResetEmail(email: string, token: string, firstName: string) {
  const resetLink = `${appUrl}/auth/reset-password?token=${token}`;
  return sendEmail({
    to: email,
    subject: 'Reset your CareConnect password',
    html: passwordResetTemplate(firstName, resetLink),
  });
}

export async function sendWelcomeEmail(email: string, firstName: string, role: string) {
  const dashboardLink = `${appUrl}/${role}`;
  return sendEmail({
    to: email,
    subject: 'Welcome to CareConnect',
    html: welcomeTemplate(firstName, dashboardLink),
  });
}

export async function sendSecurityAlertEmail(email: string, firstName: string, details: string) {
  return sendEmail({
    to: email,
    subject: 'Security Alert: New Login Detected',
    html: securityAlertTemplate(firstName, details),
  });
}
