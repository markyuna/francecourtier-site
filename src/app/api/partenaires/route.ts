// src/app/api/partenaires/route.ts
// Candidature d’un professionnel (agent immobilier, notaire…) sur /partenaires.
import {NextResponse} from "next/server";
import {sendPartnerEmails} from "@/lib/emails/leads";
import {LEAD_LIMITS, storeLead, textField} from "@/lib/leads";
import {PARTNER_PROFESSIONS} from "@/lib/partners";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

    const name = textField(body?.name, LEAD_LIMITS.name);
    const email = textField(body?.email, LEAD_LIMITS.email);
    const phone = textField(body?.phone, LEAD_LIMITS.phone);
    const message = textField(body?.message, LEAD_LIMITS.message);
    const company = textField(body?.company, 160);
    const city = textField(body?.city, 120);
    const professionValue = textField(body?.profession, 60);
    const profession =
      PARTNER_PROFESSIONS.find((p) => p.value === professionValue)?.label ?? "Autre";

    if (!name || !email || !phone) {
      return NextResponse.json(
        {error: "Indiquez votre nom, votre e-mail et votre téléphone."},
        {status: 400},
      );
    }
    if (body?.acceptPrivacy !== true) {
      return NextResponse.json(
        {error: "Merci d’accepter d’être recontacté."},
        {status: 400},
      );
    }

    const details = {company, profession, city};
    const contact = {name, email, phone};
    const id = await storeLead({
      ...contact,
      kind: "partenaire",
      message:
        [`${profession}${company ? ` · ${company}` : ""}${city ? ` · ${city}` : ""}`, message]
          .filter(Boolean)
          .join("\n\n"),
      details,
      accept_privacy: true,
    });
    const emailed = await sendPartnerEmails({id, ...contact}, details, message);

    if (id === null && !emailed) {
      return NextResponse.json(
        {error: "Impossible d’envoyer votre demande pour le moment."},
        {status: 500},
      );
    }

    return NextResponse.json({success: true});
  } catch (error) {
    console.error("Partner API error:", error);
    return NextResponse.json(
      {error: "Impossible d’envoyer votre demande pour le moment."},
      {status: 500},
    );
  }
}
