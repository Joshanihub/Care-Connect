import { Resend } from 'resend';
import { 
  verificationTemplate, 
  passwordResetTemplate, 
  welcomeTemplate, 
  securityAlertTemplate 
} from './email-templates';

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL || 'CareConnect <onboarding@resend.dev>';
const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function sendVerificationEmail(email: string, token: string, firstName: string) {
  const verificationLink = `${appUrl}/api/auth/verify?token=${token}`;

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: 'Verify your CareConnect account',
      html: verificationTemplate(firstName, verificationLink),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Verification email failed:', error);
    throw error;
  }
}

export async function sendPasswordResetEmail(email: string, token: string, firstName: string) {
  const resetLink = `${appUrl}/auth/reset-password?token=${token}`;

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: 'Reset your CareConnect password',
      html: passwordResetTemplate(firstName, resetLink),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Password reset email failed:', error);
    throw error;
  }
}

export async function sendWelcomeEmail(email: string, firstName: string, role: string) {
  const dashboardLink = `${appUrl}/${role}`;

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: 'Welcome to CareConnect',
      html: welcomeTemplate(firstName, dashboardLink),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Welcome email failed:', error);
    throw error;
  }
}

export async function sendSecurityAlertEmail(email: string, firstName: string, details: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: 'Security Alert: New Login Detected',
      html: securityAlertTemplate(firstName, details),
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Security alert email failed:', error);
    throw error;
  }
}
