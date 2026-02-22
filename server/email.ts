import sgMail from "@sendgrid/mail";

const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || "noreply@xspaceng.store";

export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendEmailVerificationCode(toEmail: string, code: string): Promise<boolean> {
  if (!SENDGRID_API_KEY) {
    console.error("SendGrid API key not configured");
    return false;
  }

  try {
    await sgMail.send({
      to: toEmail,
      from: FROM_EMAIL,
      subject: "XspaceNG - Email Verification Code",
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f8fafc; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 24px;">
            <div style="display: inline-block; background: linear-gradient(135deg, #3B82F6, #06B6D4); color: white; font-weight: bold; font-size: 24px; padding: 12px 24px; border-radius: 12px;">XspaceNG</div>
          </div>
          <div style="background: white; padding: 32px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <h2 style="color: #1e293b; margin: 0 0 8px; font-size: 20px;">Verify Your Email</h2>
            <p style="color: #64748b; margin: 0 0 24px; font-size: 14px;">Use the code below to verify your email address on XspaceNG.</p>
            <div style="background: #f1f5f9; padding: 16px; border-radius: 8px; text-align: center; margin-bottom: 24px;">
              <span style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #3B82F6;">${code}</span>
            </div>
            <p style="color: #94a3b8; font-size: 12px; margin: 0;">This code expires in 10 minutes. If you didn't request this, please ignore this email.</p>
          </div>
          <p style="text-align: center; color: #94a3b8; font-size: 11px; margin-top: 16px;">XspaceNG - Sell Gift Cards & Crypto, Buy Gadgets</p>
        </div>
      `,
    });
    return true;
  } catch (error: any) {
    console.error("SendGrid email error:", error?.response?.body || error.message);
    return false;
  }
}

export async function sendSMSVerificationCode(phoneNumber: string, code: string): Promise<boolean> {
  console.log(`[SMS] Verification code for ${phoneNumber}: ${code} (Twilio not configured - connect Twilio to enable SMS)`);
  return false;
}
