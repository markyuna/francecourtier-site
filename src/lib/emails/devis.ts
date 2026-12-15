// src/lib/emails/devis.ts
// E-mails envoyés à la réception d’une demande d’étude (POST /api/devis) :
// une alerte au courtier et un accusé de réception au client.

import {LEGAL} from "@/lib/legal";
import {
  formatContactTime,
  formatCurrency,
  formatProfessionalStatus,
  formatProjectType,
} from "@/lib/devis-labels";
import {formatLeadSource, formatUtm} from "@/lib/lead-source";
import {PRIORITY_LABELS, type DevisPriority} from "@/lib/devis-priority";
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

export type DevisEmailData = {
  id: number;
  project_type: string | null;
  budget: number | null;
  down_payment: number | null;
  property_found: boolean | null;
  professional_status: string | null;
  monthly_income: number | null;
  monthly_charges: number | null;
  borrowers_count: number | null;
  full_name: string;
  email: string;
  phone: string;
  preferred_contact_time: string | null;
  message: string | null;
  filesCount: number;
  lead_source?: string | null;
  from_simulator?: boolean;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
};

const PRIORITY_COLORS: Record<DevisPriority["level"], string> = {
  haute: "background:#f97316;color:#ffffff;",
  moyenne: "background:#ffedd5;color:#c2410c;",
  basse: "background:#f5f5f5;color:#525252;",
};

const SIGNAL_MARKS = {plus: "+", minus: "−", info: "•"} as const;

const CONTACT_MOMENTS: Record<string, string> = {
  matin: "le matin",
  "apres-midi": "l’après-midi",
  soir: "en soirée",
};

function formatOrigin(devis: DevisEmailData) {
  const utm = formatUtm({
    utm_source: devis.utm_source ?? null,
    utm_medium: devis.utm_medium ?? null,
    utm_campaign: devis.utm_campaign ?? null,
  });
  return [
    formatLeadSource(devis.lead_source ?? null),
    devis.from_simulator ? "via le simulateur" : null,
    utm ? `UTM ${utm}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function plural(n: number, word: string) {
  return `${n} ${word}${n > 1 ? "s" : ""}`;
}

function ownerHtml(devis: DevisEmailData, priority: DevisPriority) {
  const tel = devis.phone.replace(/[^\d+]/g, "");
  const signals = priority.signals
    .map(
      (s) =>
        `<li style="margin:2px 0;"><strong style="display:inline-block;width:14px;">${SIGNAL_MARKS[s.tone]}</strong>${escapeHtml(s.text)}</li>`,
    )
    .join("");

  return layout(
    `<h2 style="margin:0 0 4px;font-size:20px;">Nouvelle demande d’étude #${devis.id}</h2>
    <p style="margin:0 0 16px;color:#525252;">${escapeHtml(devis.full_name)} · ${escapeHtml(formatProjectType(devis.project_type))}</p>

    <span style="display:inline-block;padding:4px 12px;border-radius:999px;font-size:13px;font-weight:700;${PRIORITY_COLORS[priority.level]}">${PRIORITY_LABELS[priority.level]} · ${priority.score}/100</span>
    <ul style="margin:12px 0 0;padding:0;list-style:none;font-size:14px;color:#404040;">${signals}</ul>

    ${section(
      "Contact",
      row("Téléphone", `<a href="tel:${escapeHtml(tel)}" style="color:#ea580c;">${escapeHtml(devis.phone)}</a>`) +
        row("E-mail", `<a href="mailto:${escapeHtml(devis.email)}" style="color:#ea580c;">${escapeHtml(devis.email)}</a>`) +
        row("Créneau préféré", escapeHtml(formatContactTime(devis.preferred_contact_time))) +
        row("Provenance", escapeHtml(formatOrigin(devis))),
    )}

    ${section(
      "Projet",
      row("Type", escapeHtml(formatProjectType(devis.project_type))) +
        row("Budget", escapeHtml(formatCurrency(devis.budget))) +
        row("Apport", escapeHtml(formatCurrency(devis.down_payment))) +
        row(
          "Bien trouvé",
          devis.property_found === null ? "—" : devis.property_found ? "Oui" : "Non",
        ),
    )}

    ${section(
      "Profil",
      row("Statut", escapeHtml(formatProfessionalStatus(devis.professional_status))) +
        row("Revenus nets", escapeHtml(formatCurrency(devis.monthly_income))) +
        row("Charges", escapeHtml(formatCurrency(devis.monthly_charges))) +
        row("Emprunteurs", escapeHtml(String(devis.borrowers_count ?? "—"))) +
        row("Documents", escapeHtml(plural(devis.filesCount, "fichier"))),
    )}

    ${
      devis.message
        ? `<h3 style="margin:24px 0 8px;font-size:15px;">Message</h3>
           <div style="padding:14px;border-radius:12px;background:#f7f7f7;font-size:14px;">${multiline(devis.message)}</div>`
        : ""
    }

    ${button(`${SITE_URL}/admin/devis`, "Ouvrir le dashboard")}`,
    "Priorité calculée automatiquement à partir des informations déclarées : indicative.",
  );
}

function clientHtml(devis: DevisEmailData) {
  const firstName = devis.full_name.trim().split(/\s+/)[0] || devis.full_name;
  const moment = CONTACT_MOMENTS[devis.preferred_contact_time ?? ""];
  const time = moment ? ` (de préférence ${moment})` : "";

  return layout(
    `<h2 style="margin:0 0 16px;font-size:20px;">Votre demande a bien été reçue</h2>
    <p style="margin:0 0 12px;">Bonjour ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;">Merci pour votre confiance. Votre demande d’étude n° ${devis.id} est bien enregistrée : un courtier l’analyse et vous recontacte rapidement par téléphone${escapeHtml(time)}.</p>

    ${section(
      "Récapitulatif",
      row("Projet", escapeHtml(formatProjectType(devis.project_type))) +
        row("Budget", escapeHtml(formatCurrency(devis.budget))) +
        row("Documents reçus", escapeHtml(plural(devis.filesCount, "fichier"))),
    )}

    <p style="margin:24px 0 0;">Une question ou un document à ajouter ? Répondez simplement à cet e-mail ou appelez-nous au <a href="${escapeHtml(LEGAL.phoneHref)}" style="color:#ea580c;">${escapeHtml(LEGAL.phone)}</a>.</p>
    <p style="margin:16px 0 0;">À très vite,<br />L’équipe ${escapeHtml(LEGAL.brand)}</p>`,
    `Vous recevez cet e-mail car vous avez déposé une demande d’étude sur francecourtier.fr.`,
  );
}

/**
 * Envoie l’alerte au courtier et, si l’expéditeur est un domaine vérifié,
 * l’accusé de réception au client. N’échoue jamais : les erreurs sont journalisées.
 */
export async function sendDevisEmails(devis: DevisEmailData, priority: DevisPriority) {
  const jobs: Promise<boolean>[] = [
    sendEmail({
      to: adminNotificationEmail(),
      replyTo: isLikelyEmail(devis.email) ? devis.email : undefined,
      subject: `Nouvelle demande #${devis.id} · ${devis.full_name} · ${PRIORITY_LABELS[priority.level]}`,
      html: ownerHtml(devis, priority),
    }),
  ];

  if (canEmailClients() && isLikelyEmail(devis.email)) {
    jobs.push(
      sendEmail({
        to: devis.email,
        replyTo: LEGAL.email,
        subject: `Votre demande d’étude ${LEGAL.brand} est bien reçue`,
        html: clientHtml(devis),
      }),
    );
  }

  await Promise.allSettled(jobs);
}
