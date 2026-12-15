// src/app/api/contact/route.ts
import {NextResponse} from "next/server";
import {sendContactEmails} from "@/lib/emails/contact";
import {isLeadSource, readUtm} from "@/lib/lead-source";
import {LEAD_LIMITS, storeLead, textField} from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

    const name = textField(body?.name, LEAD_LIMITS.name);
    const email = textField(body?.email, LEAD_LIMITS.email);
    const phone = textField(body?.phone, LEAD_LIMITS.phone);
    const message = textField(body?.message, LEAD_LIMITS.message);

    if (!name || !email || !message) {
      return NextResponse.json(
        {error: "Veuillez remplir les champs obligatoires."},
        {status: 400},
      );
    }

    // Le message est enregistré pour le dashboard (/admin/messages) ET envoyé par
    // e-mail : il suffit que l’un des deux réussisse pour ne rien perdre.
    const leadSource = isLeadSource(body?.leadSource) ? body.leadSource : null;
    const id = await storeLead({
      kind: "contact",
      name,
      email,
      phone,
      message,
      lead_source: leadSource,
      ...readUtm(body ?? {}),
    });
    const emailed = await sendContactEmails({
      id,
      name,
      email,
      phone,
      message,
      lead_source: leadSource,
    });

    if (id === null && !emailed) {
      return NextResponse.json(
        {error: "Impossible d’envoyer votre demande pour le moment."},
        {status: 500},
      );
    }

    return NextResponse.json({success: true});
  } catch (error) {
    console.error("Contact API error:", error);

    return NextResponse.json(
      {error: "Impossible d’envoyer votre demande pour le moment."},
      {status: 500},
    );
  }
}
