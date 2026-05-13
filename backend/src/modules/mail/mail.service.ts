import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

type Locale = 'fr' | 'en';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;
  private readonly appUrl: string;

  constructor(private readonly config: ConfigService) {
    const apiKey = config.get<string>('RESEND_API_KEY');
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.from = config.get('MAIL_FROM', 'BoostxAI <noreply@boostxai.com>');
    this.appUrl = config.get('FRONTEND_URL', 'http://localhost:3000');
  }

  async sendWelcome(to: string, name?: string, locale: Locale = 'fr'): Promise<void> {
    const displayName = name ?? to.split('@')[0];
    await this.send({
      to,
      subject: locale === 'en' ? 'Welcome to BoostxAI 🚀' : 'Bienvenue sur BoostxAI 🚀',
      html: this.welcomeTemplate(displayName, locale),
    });
  }

  async sendBetaInvite(to: string, code: string, locale: Locale = 'fr'): Promise<void> {
    await this.send({
      to,
      subject: locale === 'en'
        ? 'Your BoostxAI Beta invitation is ready'
        : 'Votre invitation BoostxAI Beta est prête',
      html: this.betaInviteTemplate(code, locale),
    });
  }

  async sendTeamInvite(to: string, orgName: string, code: string, inviterName?: string, locale: Locale = 'fr'): Promise<void> {
    const inviter = inviterName ?? (locale === 'en' ? 'A team member' : 'Un membre');
    await this.send({
      to,
      subject: locale === 'en'
        ? `${inviter} invited you to join ${orgName} on BoostxAI`
        : `${inviter} vous invite à rejoindre ${orgName} sur BoostxAI`,
      html: this.teamInviteTemplate(orgName, code, inviterName, locale),
    });
  }

  async sendPasswordReset(to: string, token: string, locale: Locale = 'fr'): Promise<void> {
    await this.send({
      to,
      subject: locale === 'en'
        ? 'Reset your BoostxAI password'
        : 'Réinitialisez votre mot de passe BoostxAI',
      html: this.passwordResetTemplate(token, locale),
    });
  }

  async sendEmailVerification(to: string, token: string, locale: Locale = 'fr'): Promise<void> {
    await this.send({
      to,
      subject: locale === 'en'
        ? 'Verify your BoostxAI email address'
        : 'Vérifiez votre adresse email BoostxAI',
      html: this.emailVerificationTemplate(token, locale),
    });
  }

  async sendLowCredits(to: string, orgName: string, balance: number, locale: Locale = 'fr'): Promise<void> {
    await this.send({
      to,
      subject: locale === 'en'
        ? `⚠️ Low AI credits — ${orgName}`
        : `⚠️ Crédits IA faibles — ${orgName}`,
      html: this.lowCreditsTemplate(orgName, balance, locale),
    });
  }

  private async send(payload: { to: string; subject: string; html: string }): Promise<void> {
    if (!this.resend) {
      this.logger.warn(`[Mail] RESEND_API_KEY not set — skipping email to ${payload.to}: ${payload.subject}`);
      return;
    }
    try {
      const { error } = await this.resend.emails.send({
        from: this.from,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      });
      if (error) {
        this.logger.error(`[Mail] Send failed to ${payload.to}: ${JSON.stringify(error)}`);
      }
    } catch (err) {
      this.logger.error(`[Mail] Unexpected error sending to ${payload.to}`, err);
    }
  }

  // ─── Shared layout wrapper ────────────────────────────────────────────────

  private layout(content: string, headerTag?: string): string {
    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#13131a;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);">
    <div style="background:linear-gradient(135deg,#6c47ff,#9b6dff);padding:40px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800;letter-spacing:-0.5px;">BoostxAI</h1>
      ${headerTag ? `<p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">${headerTag}</p>` : ''}
    </div>
    <div style="padding:40px;">${content}</div>
    <div style="padding:24px 40px;border-top:1px solid rgba(255,255,255,0.06);text-align:center;">
      <p style="color:#505068;font-size:12px;margin:0;">© 2025 BoostxAI · <a href="${this.appUrl}/unsubscribe" style="color:#6c47ff;">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>`;
  }

  // ─── Templates ────────────────────────────────────────────────────────────

  private welcomeTemplate(name: string, locale: Locale): string {
    const content = locale === 'en' ? `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Welcome, ${name}! 🎉</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">Your BoostxAI account is ready. Start creating high-performance X content powered by AI.</p>
      <div style="margin:0 0 32px;">
        <p style="color:#a0a0b8;margin:0 0 12px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Getting started:</p>
        <div style="background:#1a1a2e;border-radius:10px;padding:20px;">
          <p style="color:#c0c0d8;margin:0 0 10px;font-size:14px;">✅ Create your first brand</p>
          <p style="color:#c0c0d8;margin:0 0 10px;font-size:14px;">✅ Configure your Brand Voice</p>
          <p style="color:#c0c0d8;margin:0;font-size:14px;">✅ Generate your first AI post</p>
        </div>
      </div>
      <a href="${this.appUrl}/onboarding" style="display:inline-block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;">Get started →</a>
    ` : `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Bienvenue, ${name} ! 🎉</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">Votre compte BoostxAI est prêt. Commencez dès maintenant à créer du contenu X de haute performance propulsé par l'IA.</p>
      <div style="margin:0 0 32px;">
        <p style="color:#a0a0b8;margin:0 0 12px;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;">Par où commencer :</p>
        <div style="background:#1a1a2e;border-radius:10px;padding:20px;">
          <p style="color:#c0c0d8;margin:0 0 10px;font-size:14px;">✅ Créez votre première marque</p>
          <p style="color:#c0c0d8;margin:0 0 10px;font-size:14px;">✅ Configurez votre Brand Voice</p>
          <p style="color:#c0c0d8;margin:0;font-size:14px;">✅ Générez votre premier post IA</p>
        </div>
      </div>
      <a href="${this.appUrl}/onboarding" style="display:inline-block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:700;font-size:15px;">Commencer maintenant →</a>
    `;
    return this.layout(content, locale === 'en' ? 'AI-Powered Brand Boosting on X' : 'Propulsez votre marque sur X avec l\'IA');
  }

  private betaInviteTemplate(code: string, locale: Locale): string {
    const url = `${this.appUrl}/register?invite=${code}`;
    const content = locale === 'en' ? `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">You're invited! 🔑</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">You've been selected for exclusive beta access to BoostxAI — the AI platform that boosts your brand on X/Twitter.</p>
      <div style="background:#1a1a2e;border-radius:12px;padding:24px;text-align:center;margin:0 0 32px;">
        <p style="color:#a0a0b8;margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Your invite code</p>
        <p style="color:#9b6dff;font-size:28px;font-weight:800;letter-spacing:4px;margin:0;font-family:monospace;">${code}</p>
      </div>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Activate my Beta access →</a>
      <p style="color:#505068;font-size:12px;text-align:center;margin:20px 0 0;">This code expires in 7 days</p>
    ` : `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Vous êtes invité(e) ! 🔑</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">Vous avez été sélectionné(e) pour accéder à la bêta privée de BoostxAI — la plateforme IA qui booste votre marque sur X/Twitter.</p>
      <div style="background:#1a1a2e;border-radius:12px;padding:24px;text-align:center;margin:0 0 32px;">
        <p style="color:#a0a0b8;margin:0 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Votre code d'invitation</p>
        <p style="color:#9b6dff;font-size:28px;font-weight:800;letter-spacing:4px;margin:0;font-family:monospace;">${code}</p>
      </div>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Activer mon accès Beta →</a>
      <p style="color:#505068;font-size:12px;text-align:center;margin:20px 0 0;">Ce code expire dans 7 jours</p>
    `;
    return this.layout(content, locale === 'en' ? 'Exclusive Beta Access' : 'Accès Beta Exclusif');
  }

  private teamInviteTemplate(orgName: string, code: string, inviterName?: string, locale: Locale = 'fr'): string {
    const url = `${this.appUrl}/team/accept?code=${code}`;
    const inviter = inviterName ?? (locale === 'en' ? 'A team member' : "Un membre de l'équipe");
    const content = locale === 'en' ? `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Join ${orgName} 👥</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">${inviter} invited you to join <strong style="color:#c0c0d8;">${orgName}</strong> on BoostxAI.</p>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Join the team →</a>
      <p style="color:#505068;font-size:12px;text-align:center;margin:20px 0 0;">Or use code: <span style="font-family:monospace;color:#9b6dff;">${code}</span></p>
    ` : `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Rejoignez ${orgName} 👥</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">${inviter} vous invite à rejoindre <strong style="color:#c0c0d8;">${orgName}</strong> sur BoostxAI.</p>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Rejoindre l'équipe →</a>
      <p style="color:#505068;font-size:12px;text-align:center;margin:20px 0 0;">Ou utilisez le code : <span style="font-family:monospace;color:#9b6dff;">${code}</span></p>
    `;
    return this.layout(content);
  }

  private emailVerificationTemplate(token: string, locale: Locale): string {
    const url = `${this.appUrl}/verify-email?token=${token}`;
    const content = locale === 'en' ? `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Verify your email ✉️</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">Click the button below to confirm your email address and activate all BoostxAI features.</p>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Verify my email →</a>
      <p style="color:#505068;font-size:13px;text-align:center;margin:20px 0 0;">This link expires in 24 hours. If you didn't request this, ignore this email.</p>
    ` : `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Vérifiez votre email ✉️</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">Cliquez sur le bouton ci-dessous pour confirmer votre adresse email et activer toutes les fonctionnalités de BoostxAI.</p>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Vérifier mon email →</a>
      <p style="color:#505068;font-size:13px;text-align:center;margin:20px 0 0;">Ce lien expire dans 24 heures. Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
    `;
    return this.layout(content);
  }

  private passwordResetTemplate(token: string, locale: Locale): string {
    const url = `${this.appUrl}/reset-password?token=${token}`;
    const content = locale === 'en' ? `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Reset your password 🔐</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">You requested a password reset for your BoostxAI account. Click below to choose a new one.</p>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Reset my password →</a>
      <p style="color:#505068;font-size:13px;text-align:center;margin:20px 0 0;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
    ` : `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Réinitialisez votre mot de passe 🔐</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">Vous avez demandé la réinitialisation de votre mot de passe BoostxAI. Cliquez ci-dessous pour en choisir un nouveau.</p>
      <a href="${url}" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Réinitialiser mon mot de passe →</a>
      <p style="color:#505068;font-size:13px;text-align:center;margin:20px 0 0;">Ce lien expire dans 1 heure. Si vous n'avez pas fait cette demande, ignorez cet email.</p>
    `;
    return this.layout(content);
  }

  private lowCreditsTemplate(orgName: string, balance: number, locale: Locale): string {
    const content = locale === 'en' ? `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Only ${balance} credits left</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">The account <strong style="color:#c0c0d8;">${orgName}</strong> is almost out of AI credits. Top up your plan to keep generating content without interruption.</p>
      <a href="${this.appUrl}/billing" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Top up credits →</a>
    ` : `
      <h2 style="color:#f0f0ff;margin:0 0 16px;font-size:22px;">Il vous reste seulement ${balance} crédits</h2>
      <p style="color:#a0a0b8;line-height:1.7;margin:0 0 24px;">Le compte <strong style="color:#c0c0d8;">${orgName}</strong> est presque à court de crédits IA. Rechargez votre plan pour continuer à générer du contenu sans interruption.</p>
      <a href="${this.appUrl}/billing" style="display:block;background:linear-gradient(135deg,#6c47ff,#9b6dff);color:#fff;text-decoration:none;padding:16px 32px;border-radius:10px;font-weight:700;font-size:16px;text-align:center;">Recharger mes crédits →</a>
    `;
    return this.layout(content, locale === 'en' ? '⚠️ Low credits alert' : '⚠️ Alerte crédits faibles');
  }
}
