// src/lib/emails/contact.ts
// E-mails envoyés à la réception d’un message de contact (POST /api/contact).

import {LEGAL} from "@/lib/legal";
import {formatLeadSource} from "@/lib/lead-source";
import {
  SITE_URL,
  adminNotificationEmail,
  button,
  canEmailClients,
  escapeHtml,
  isLikelyEmail,
  layout,
  multiline,
  row,
  section,
  sendEmail,
} from "@/lib/email";

export type ContactEmailData = {
  /** Identifiant en base, si le message a pu être enregistré. */
  id: number | null;
  name: string;
  email: string;
  phone: string;
  message: string;
  lead_source?: string | null;
};

function ownerHtml(contact: ContactEmailData) {
  const tel = contact.phone.replace(/[^\d+]/g, "");
  return layout(
    `<h2 style="margin:0 0 16px;font-size:20px;">Nouvelle demande de contact</h2>
    ${section(
      "Contact",
      row("Nom", escapeHtml(contact.name)) +
        row("E-mail", `<a href="mailto:${escapeHtml(contact.email)}" style="color:#ea580c;">${escapeHtml(contact.email)}</a>`) +
        row(
          "Téléphone",
          contact.phone
            ? `<a href="tel:${escapeHtml(tel)}" style="color:#ea580c;">${escapeHtml(contact.phone)}</a>`
            : "Non renseigné",
        ) +
        row("Provenance", escapeHtml(formatLeadSource(contact.lead_source ?? null))),
    )}
    <h3 style="margin:24px 0 8px;font-size:15px;">Projet</h3>
    <div style="padding:14px;border-radius:12px;background:#f7f7f7;font-size:14px;">${multiline(contact.message)}</div>
    ${contact.id !== null ? button(`${SITE_URL}/admin/messages`, "Ouvrir le dashboard") : ""}`,
  );
}

function clientHtml(contact: ContactEmailData) {
  const firstName = contact.name.trim().split(/\s+/)[0] || contact.name;
  return layout(
    `<h2 style="margin:0 0 16px;font-size:20px;">Nous avons bien reçu votre message</h2>
    <p style="margin:0 0 12px;">Bonjour ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;">Merci de nous avoir écrit. Un courtier vous répond rapidement.</p>
    <p style="margin:0 0 12px;">Pour aller plus vite, vous pouvez dès maintenant déposer votre demande d’étude complète, avec vos documents :</p>
    ${button(`${SITE_URL}/devis`, "Demander mon étude gratuite")}
    <p style="margin:24px 0 0;">Vous pouvez aussi répondre à cet e-mail ou nous appeler au <a href="${escapeHtml(LEGAL.phoneHref)}" style="color:#ea580c;">${escapeHtml(LEGAL.phone)}</a>.</p>
    <p style="margin:16px 0 0;">À très vite,<br />L’équipe ${escapeHtml(LEGAL.brand)}</p>`,
    `Vous recevez cet e-mail car vous nous avez écrit via francecourtier.fr.`,
  );
}

/** Renvoie true si l’alerte au courtier est partie. */
export async function sendContactEmails(contact: ContactEmailData): Promise<boolean> {
  const owner = sendEmail({
    to: adminNotificationEmail(),
    replyTo: isLikelyEmail(contact.email) ? contact.email : undefined,
    subject: `Nouveau message de contact - ${contact.name}`,
    html: ownerHtml(contact),
  });

  const client =
    canEmailClients() && isLikelyEmail(contact.email)
      ? sendEmail({
          to: contact.email,
          replyTo: LEGAL.email,
          subject: `Votre message à ${LEGAL.brand} est bien reçu`,
          html: clientHtml(contact),
        })
      : Promise.resolve(false);

  const [ownerSent] = await Promise.all([owner, client]);
  return ownerSent;
}
