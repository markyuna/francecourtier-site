// src/lib/email.ts
// Envoi d’e-mails (Resend), côté serveur uniquement.
//
// - RESEND_API_KEY : sans elle, aucun e-mail n’est envoyé (les demandes sont
//   quand même enregistrées dans Supabase).
// - RESEND_FROM : expéditeur sur un domaine vérifié dans Resend, par ex.
//   « France Courtier <contact@francecourtier.fr> ». Tant qu’elle est vide, on
//   utilise l’expéditeur de test de Resend, qui ne peut écrire qu’au titulaire
//   du compte : les e-mails de confirmation aux clients ne partent donc pas.
// - ADMIN_NOTIFICATION_EMAIL : destinataire des alertes (défaut : l’e-mail du site).

import {Resend} from "resend";
import {LEGAL} from "@/lib/legal";
import {SITE_URL} from "@/lib/site";

export {SITE_URL};

const TEST_SENDER = "France Courtier <onboarding@resend.dev>";

let client: Resend | null | undefined;

export function getResend(): Resend | null {
  if (client === undefined) {
    const key = process.env.RESEND_API_KEY;
    client = key ? new Resend(key) : null;
  }
  return client;
}

export function emailFrom(): string {
  return process.env.RESEND_FROM?.trim() || TEST_SENDER;
}

export function adminNotificationEmail(): string {
  return process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || LEGAL.email;
}

/** Les clients ne peuvent recevoir d’e-mail que depuis un domaine vérifié. */
export function canEmailClients(): boolean {
  return Boolean(process.env.RESEND_FROM?.trim());
}

export function isLikelyEmail(value: string): boolean {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) && value.length <= 320;
}

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

type SendInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

/** Envoie un e-mail ; renvoie false (et journalise) en cas d’échec, sans lever. */
export async function sendEmail({to, subject, html, replyTo}: SendInput): Promise<boolean> {
  const resend = getResend();
  if (!resend) return false;

  try {
    const {error} = await resend.emails.send({
      from: emailFrom(),
      to: [to],
      subject,
      html,
      ...(replyTo ? {replyTo} : {}),
    });
    if (error) {
      console.error("Resend error:", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Resend error:", error);
    return false;
  }
}

/* ── Mise en page commune ─────────────────────────────────────────── */

/** Une ligne « libellé : valeur » ; la valeur doit déjà être échappée. */
export function row(label: string, safeValue: string) {
  return `<tr>
    <td style="padding:6px 12px 6px 0;color:#737373;white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:6px 0;color:#171717;">${safeValue}</td>
  </tr>`;
}

export function section(title: string, innerHtml: string) {
  return `<h3 style="margin:24px 0 8px;font-size:15px;color:#171717;">${escapeHtml(title)}</h3>
  <table role="presentation" style="border-collapse:collapse;font-size:14px;">${innerHtml}</table>`;
}

export function button(href: string, label: string) {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin-top:24px;padding:12px 20px;border-radius:999px;background:#f97316;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;">${escapeHtml(label)}</a>`;
}

export function layout(innerHtml: string, footer?: string) {
  return `<div style="background:#fffaf5;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#171717;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;border-radius:16px;padding:28px;">
    <p style="margin:0 0 16px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#f97316;">${escapeHtml(LEGAL.brand)}</p>
    ${innerHtml}
  </div>
  ${footer ? `<p style="max-width:600px;margin:16px auto 0;font-size:12px;color:#a3a3a3;text-align:center;">${footer}</p>` : ""}
</div>`;
}

export function multiline(value: string) {
  return escapeHtml(value).replaceAll("\n", "<br />");
}
