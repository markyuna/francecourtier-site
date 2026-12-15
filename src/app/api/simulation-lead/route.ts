// src/app/api/simulation-lead/route.ts
// « Recevoir ma simulation par e-mail » / « Être rappelé » depuis le résultat
// du simulateur. Le résultat est calculé dans le navigateur : il est validé et
// tronqué ici, et le lien /devis de l’e-mail est reconstruit côté serveur.
import {NextResponse} from "next/server";
import {sendSimulationEmails, type SimulationMode} from "@/lib/emails/leads";
import {SIMULATOR_LABELS, VERDICT_LABELS} from "@/lib/simulateurs/labels";
import {canEmailClients} from "@/lib/email";
import {LEAD_LIMITS, storeLead, textField} from "@/lib/leads";
import {devisPathFromUntrusted} from "@/lib/simulateurs/devis-link";
import type {SimulationDetails} from "@/types/contact";

export const dynamic = "force-dynamic";

function bad(message: string) {
  return NextResponse.json({error: message}, {status: 400});
}

function isKey<T extends string>(record: Record<T, string>, value: unknown): value is T {
  return typeof value === "string" && Object.hasOwn(record, value);
}

function parseSimulation(raw: unknown): SimulationDetails | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (!isKey(SIMULATOR_LABELS, r.kind) || !isKey(VERDICT_LABELS, r.verdict)) return null;

  const headline = textField(r.headline, 160);
  if (!headline) return null;

  const metrics = (Array.isArray(r.metrics) ? r.metrics : [])
    .slice(0, 8)
    .map((m) => {
      const item = (m && typeof m === "object" ? m : {}) as Record<string, unknown>;
      return {label: textField(item.label, 60), value: textField(item.value, 60)};
    })
    .filter((m) => m.label && m.value);

  return {
    simulator: r.kind,
    verdict: r.verdict,
    headline,
    summary: textField(r.summary, 600),
    metrics,
    devisPath: devisPathFromUntrusted(r.prefill, {
      utm_source: "simulation",
      utm_medium: "email",
    }),
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

    const mode: SimulationMode = body?.mode === "callback" ? "callback" : "email";
    const name = textField(body?.name, LEAD_LIMITS.name);
    const email = textField(body?.email, LEAD_LIMITS.email);
    const phone = textField(body?.phone, LEAD_LIMITS.phone);
    const details = parseSimulation(body?.simulation);

    if (!name || !email) return bad("Indiquez votre nom et votre e-mail.");
    if (mode === "callback" && !phone) return bad("Indiquez votre téléphone pour être rappelé.");
    if (body?.acceptPrivacy !== true) return bad("Merci d’accepter d’être recontacté.");
    if (!details) return bad("Simulation invalide : relancez le calcul.");

    // Sans expéditeur vérifié, le client ne peut pas recevoir d’e-mail : on le
    // traite comme une demande de rappel (l’interface le présente ainsi).
    const effectiveMode: SimulationMode = mode === "email" && !canEmailClients() ? "callback" : mode;

    const message = [
      `${SIMULATOR_LABELS[details.simulator]} · ${VERDICT_LABELS[details.verdict]}`,
      details.headline,
      details.summary,
      ...details.metrics.map((m) => `${m.label} : ${m.value}`),
      effectiveMode === "callback" ? "→ Souhaite être rappelé." : "→ A reçu sa simulation par e-mail.",
    ]
      .filter(Boolean)
      .join("\n");

    const contact = {name, email, phone};
    const id = await storeLead({
      ...contact,
      kind: "simulation",
      message,
      details,
      accept_privacy: true,
    });
    const emailed = await sendSimulationEmails({id, ...contact}, details, effectiveMode);

    if (id === null && !emailed) {
      return NextResponse.json(
        {error: "Impossible d’envoyer votre demande pour le moment."},
        {status: 500},
      );
    }

    return NextResponse.json({success: true, mode: effectiveMode});
  } catch (error) {
    console.error("Simulation lead API error:", error);
    return NextResponse.json(
      {error: "Impossible d’envoyer votre demande pour le moment."},
      {status: 500},
    );
  }
}
