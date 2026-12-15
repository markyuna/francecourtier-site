// src/lib/emails/leads.ts
// E-mails des demandes envoyées depuis le simulateur et des candidatures de
// partenaires (alerte au courtier + accusé de réception / résultat au client).

import {LEGAL} from "@/lib/legal";
import {SIMULATEUR_CONFIG} from "@/lib/simulateurs/config";
import {SIMULATOR_LABELS, VERDICT_LABELS} from "@/lib/simulateurs/labels";
import type {PartnerDetails, SimulationDetails} from "@/types/contact";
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

type Contact = {id: number | null; name: string; email: string; phone: string};

function telLink(phone: string) {
  if (!phone) return "Non renseigné";
  const tel = phone.replace(/[^\d+]/g, "");
  return `<a href="tel:${escapeHtml(tel)}" style="color:#ea580c;">${escapeHtml(phone)}</a>`;
}

function mailLink(email: string) {
  return `<a href="mailto:${escapeHtml(email)}" style="color:#ea580c;">${escapeHtml(email)}</a>`;
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

function metricsRows(details: SimulationDetails) {
  return details.metrics.map((m) => row(m.label, escapeHtml(m.value))).join("");
}

const DISCLAIMER = `Simulation indicative et non contractuelle, établie à partir des informations saisies et d’hypothèses de marché moyennes (${SIMULATEUR_CONFIG.updatedAt}). Elle ne constitue ni une offre de prêt ni un accord de financement ou d’assurance. Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.`;

/* ── Simulation ───────────────────────────────────────────────────── */

export type SimulationMode = "email" | "callback";

function simulationOwnerHtml(contact: Contact, details: SimulationDetails, mode: SimulationMode) {
  return layout(
    `<h2 style="margin:0 0 4px;font-size:20px;">Demande depuis le simulateur</h2>
    <p style="margin:0 0 16px;color:#525252;">${escapeHtml(contact.name)} · ${escapeHtml(SIMULATOR_LABELS[details.simulator])} · ${
      mode === "callback" ? "<strong>souhaite être rappelé</strong>" : "a demandé sa simulation par e-mail"
    }</p>
    ${section(
      "Contact",
      row("Téléphone", telLink(contact.phone)) + row("E-mail", mailLink(contact.email)),
    )}
    ${section(
      "Simulation",
      row("Résultat", escapeHtml(VERDICT_LABELS[details.verdict])) +
        row("Conclusion", escapeHtml(details.headline)) +
        metricsRows(details),
    )}
    <p style="margin:12px 0 0;font-size:14px;color:#404040;">${escapeHtml(details.summary)}</p>
    ${button(`${SITE_URL}/admin/messages`, "Ouvrir le dashboard")}`,
    "Chiffres calculés dans le navigateur du visiteur : à vérifier avec lui.",
  );
}

function simulationClientHtml(contact: Contact, details: SimulationDetails) {
  return layout(
    `<h2 style="margin:0 0 16px;font-size:20px;">Votre simulation ${escapeHtml(SIMULATOR_LABELS[details.simulator].toLowerCase())}</h2>
    <p style="margin:0 0 12px;">Bonjour ${escapeHtml(firstName(contact.name))},</p>
    <p style="margin:0 0 12px;">Comme demandé, voici le résultat de votre simulation. Un courtier peut vérifier votre dossier gratuitement et chercher les meilleures conditions pour vous.</p>
    <p style="margin:16px 0 4px;font-size:13px;font-weight:700;color:#ea580c;">${escapeHtml(VERDICT_LABELS[details.verdict])}</p>
    <p style="margin:0 0 4px;font-size:17px;font-weight:700;">${escapeHtml(details.headline)}</p>
    <p style="margin:0 0 8px;color:#525252;">${escapeHtml(details.summary)}</p>
    ${section("Chiffres clés", metricsRows(details))}
    ${button(`${SITE_URL}${details.devisPath}`, "Demander mon étude gratuite")}
    <p style="margin:24px 0 0;">Une question ? Répondez à cet e-mail ou appelez-nous au <a href="${escapeHtml(LEGAL.phoneHref)}" style="color:#ea580c;">${escapeHtml(LEGAL.phone)}</a>.</p>
    <p style="margin:16px 0 0;">À très vite,<br />L’équipe ${escapeHtml(LEGAL.brand)}</p>
    <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#737373;">${escapeHtml(DISCLAIMER)}</p>`,
    "Vous recevez cet e-mail car vous avez demandé votre simulation sur francecourtier.fr.",
  );
}

/** Alerte au courtier et, en mode e-mail, résultat au client. Renvoie true si l’alerte est partie. */
export async function sendSimulationEmails(
  contact: Contact,
  details: SimulationDetails,
  mode: SimulationMode,
): Promise<boolean> {
  const owner = sendEmail({
    to: adminNotificationEmail(),
    replyTo: isLikelyEmail(contact.email) ? contact.email : undefined,
    subject: `${mode === "callback" ? "Rappel demandé" : "Simulation envoyée"} · ${contact.name} · ${SIMULATOR_LABELS[details.simulator]}`,
    html: simulationOwnerHtml(contact, details, mode),
  });

  const client =
    mode === "email" && canEmailClients() && isLikelyEmail(contact.email)
      ? sendEmail({
          to: contact.email,
          replyTo: LEGAL.email,
          subject: `Votre simulation ${SIMULATOR_LABELS[details.simulator].toLowerCase()} · ${LEGAL.brand}`,
          html: simulationClientHtml(contact, details),
        })
      : Promise.resolve(false);

  const [ownerSent] = await Promise.all([owner, client]);
  return ownerSent;
}

/* ── Partenaires ──────────────────────────────────────────────────── */

function partnerOwnerHtml(contact: Contact, details: PartnerDetails, message: string) {
  return layout(
    `<h2 style="margin:0 0 16px;font-size:20px;">Nouvelle candidature partenaire</h2>
    ${section(
      "Professionnel",
      row("Nom", escapeHtml(contact.name)) +
        row("Société", escapeHtml(details.company || "—")) +
        row("Profession", escapeHtml(details.profession || "—")) +
        row("Ville", escapeHtml(details.city || "—")) +
        row("Téléphone", telLink(contact.phone)) +
        row("E-mail", mailLink(contact.email)),
    )}
    ${
      message
        ? `<h3 style="margin:24px 0 8px;font-size:15px;">Message</h3>
           <div style="padding:14px;border-radius:12px;background:#f7f7f7;font-size:14px;">${multiline(message)}</div>`
        : ""
    }
    ${button(`${SITE_URL}/admin/partenaires`, "Créer son lien de recommandation")}`,
  );
}

function partnerClientHtml(contact: Contact) {
  return layout(
    `<h2 style="margin:0 0 16px;font-size:20px;">Merci pour votre intérêt</h2>
    <p style="margin:0 0 12px;">Bonjour ${escapeHtml(firstName(contact.name))},</p>
    <p style="margin:0 0 12px;">Nous avons bien reçu votre demande de partenariat. Nous vous recontactons rapidement pour faire connaissance et voir comment accompagner ensemble vos clients dans leur financement.</p>
    <p style="margin:0 0 12px;">Vous pouvez aussi nous joindre au <a href="${escapeHtml(LEGAL.phoneHref)}" style="color:#ea580c;">${escapeHtml(LEGAL.phone)}</a> ou en répondant à cet e-mail.</p>
    <p style="margin:16px 0 0;">À très vite,<br />L’équipe ${escapeHtml(LEGAL.brand)}</p>`,
    "Vous recevez cet e-mail car vous avez envoyé une demande de partenariat sur francecourtier.fr.",
  );
}

export async function sendPartnerEmails(
  contact: Contact,
  details: PartnerDetails,
  message: string,
): Promise<boolean> {
  const owner = sendEmail({
    to: adminNotificationEmail(),
    replyTo: isLikelyEmail(contact.email) ? contact.email : undefined,
    subject: `Candidature partenaire · ${contact.name}${details.company ? ` (${details.company})` : ""}`,
    html: partnerOwnerHtml(contact, details, message),
  });

  const client =
    canEmailClients() && isLikelyEmail(contact.email)
      ? sendEmail({
          to: contact.email,
          replyTo: LEGAL.email,
          subject: `Votre demande de partenariat · ${LEGAL.brand}`,
          html: partnerClientHtml(contact),
        })
      : Promise.resolve(false);

  const [ownerSent] = await Promise.all([owner, client]);
  return ownerSent;
}
