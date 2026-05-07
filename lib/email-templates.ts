/**
 * CareConnect Premium Email Templates
 * Branded with HSL tailored colors and modern healthcare aesthetics.
 */

const primaryColor = '#2563eb';
const bgColor = '#f8fafc';
const textColor = '#1e293b';
const mutedColor = '#64748b';

const layout = (content: string) => `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>CareConnect</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: ${bgColor};">
      <table width="100%" border="0" cellspacing="0" cellpadding="0">
        <tr>
          <td align="center" style="padding: 40px 20px;">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
              <!-- Header -->
              <tr>
                <td style="padding: 40px 40px 20px 40px; text-align: center;">
                  <div style="display: inline-block; background-color: ${primaryColor}10; padding: 12px; border-radius: 16px;">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${primaryColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="m12 14 4-4"></path><path d="m3.34 19 1.4-1.4"></path><path d="D5.8 11.3 2 22l10.7-3.8"></path><path d="m20.66 5-1.4 1.4"></path><path d="m11.3 18.2 3.8 3.8L22 2l-10.7 3.8Z"></path><path d="m14 10 4 4"></path>
                    </svg>
                  </div>
                  <h1 style="margin-top: 16px; margin-bottom: 0; font-size: 24px; font-weight: 800; color: ${textColor}; tracking: -0.025em;">CareConnect</h1>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 20px 40px 40px 40px;">
                  ${content}
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="padding: 32px 40px; background-color: #f1f5f9; text-align: center;">
                  <p style="margin: 0; font-size: 14px; color: ${mutedColor}; line-height: 20px;">
                    Questions? Visit our <a href="{{APP_URL}}/help" style="color: ${primaryColor}; text-decoration: none; font-weight: 600;">Help Center</a>
                  </p>
                  <p style="margin-top: 12px; margin-bottom: 0; font-size: 12px; color: ${mutedColor};">
                    &copy; ${new Date().getFullYear()} CareConnect. All rights reserved.
                  </p>
                  <p style="margin-top: 8px; margin-bottom: 0; font-size: 10px; color: ${mutedColor}; text-transform: uppercase; letter-spacing: 0.05em;">
                    Confidential Healthcare Communication
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
`;

export const verificationTemplate = (firstName: string, link: string) => layout(`
  <h2 style="margin-top: 0; font-size: 20px; font-weight: 700; color: ${textColor};">Verify your account</h2>
  <p style="font-size: 16px; line-height: 24px; color: ${mutedColor};">
    Hi ${firstName}, welcome to CareConnect! Please confirm your email address to activate your clinical profile and start managing your health journey.
  </p>
  <div style="margin: 32px 0; text-align: center;">
    <a href="${link}" style="display: inline-block; padding: 14px 32px; background-color: ${primaryColor}; color: #ffffff; font-weight: 700; font-size: 16px; border-radius: 12px; text-decoration: none; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.3);">
      Verify Email Address
    </a>
  </div>
  <p style="font-size: 14px; line-height: 20px; color: ${mutedColor};">
    If you didn't create an account, you can safely ignore this email.
  </p>
`);

export const passwordResetTemplate = (firstName: string, link: string) => layout(`
  <h2 style="margin-top: 0; font-size: 20px; font-weight: 700; color: ${textColor};">Reset your password</h2>
  <p style="font-size: 16px; line-height: 24px; color: ${mutedColor};">
    Hi ${firstName}, we received a request to reset your CareConnect password. Click the button below to choose a new one.
  </p>
  <div style="margin: 32px 0; text-align: center;">
    <a href="${link}" style="display: inline-block; padding: 14px 32px; background-color: ${primaryColor}; color: #ffffff; font-weight: 700; font-size: 16px; border-radius: 12px; text-decoration: none; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.3);">
      Reset Password
    </a>
  </div>
  <p style="font-size: 14px; line-height: 20px; color: ${mutedColor};">
    This link will expire in 1 hour. If you didn't request a reset, please secure your account.
  </p>
`);

export const welcomeTemplate = (firstName: string, dashboardLink: string) => layout(`
  <h2 style="margin-top: 0; font-size: 20px; font-weight: 700; color: ${textColor};">You're all set!</h2>
  <p style="font-size: 16px; line-height: 24px; color: ${mutedColor};">
    Hi ${firstName}, your account has been successfully verified. You now have full access to your CareConnect dashboard.
  </p>
  <div style="margin: 32px 0; text-align: center;">
    <a href="${dashboardLink}" style="display: inline-block; padding: 14px 32px; background-color: ${primaryColor}; color: #ffffff; font-weight: 700; font-size: 16px; border-radius: 12px; text-decoration: none;">
      Enter Dashboard
    </a>
  </div>
  <p style="font-size: 14px; line-height: 20px; color: ${mutedColor};">
    Start exploring features like intelligent scheduling, AI clinical co-pilot, and secure telemedicine.
  </p>
`);

export const securityAlertTemplate = (firstName: string, details: string) => layout(`
  <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
    <h2 style="margin-top: 0; font-size: 18px; font-weight: 700; color: #b91c1c;">Security Alert</h2>
    <p style="margin-bottom: 0; font-size: 14px; color: #b91c1c;">A new login was detected on your account.</p>
  </div>
  <p style="font-size: 16px; line-height: 24px; color: ${mutedColor};">
    Hi ${firstName}, we noticed a login from a new device or location:
  </p>
  <div style="background-color: #f8fafc; padding: 16px; border-radius: 12px; margin: 24px 0;">
    <p style="margin: 0; font-family: monospace; font-size: 14px; color: ${textColor};">
      ${details}
    </p>
  </div>
  <p style="font-size: 14px; line-height: 20px; color: ${mutedColor};">
    If this was you, you can ignore this. If not, please change your password immediately.
  </p>
`);
