// src/app/api/devis/route.ts
import {NextRequest, NextResponse} from "next/server";
import {getSupabaseAdmin} from "@/lib/supabase";
import {getDevisPriority} from "@/lib/devis-priority";
import {sendDevisEmails} from "@/lib/emails/devis";
import {isLeadSource, readUtm, type LeadSource, type UtmParams} from "@/lib/lead-source";

export const dynamic = "force-dynamic";

type DevisRequestInsert = {
  project_type: string | null;
  budget: number | null;
  down_payment: number | null;
  property_found: boolean;
  professional_status: string | null;
  monthly_income: number | null;
  monthly_charges: number | null;
  borrowers_count: number;
  full_name: string;
  email: string;
  phone: string;
  preferred_contact_time: string | null;
  message: string | null;
  accept_privacy: boolean;
  lead_source: LeadSource | null;
  from_simulator: boolean;
} & UtmParams;

type DevisRequestFileInsert = {
  devis_request_id: number;
  category: string;
  file_name: string;
  file_path: string;
  file_url: string;
  mime_type: string;
  file_size: number;
};

function getStringValue(formData: FormData, key: string): string | null {
  const value = formData.get(key);
  return typeof value === "string" ? value : null;
}

function toNullableNumber(value: string | null): number | null {
  if (!value) return null;

  const normalized = value.replace(",", ".").trim();
  if (!normalized) return null;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Colonnes ajoutées par la migration 20261216000000 (provenance). */
const PROVENANCE_KEYS = [
  "lead_source",
  "from_simulator",
  "utm_source",
  "utm_medium",
  "utm_campaign",
] as const satisfies readonly (keyof DevisRequestInsert)[];

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const projectType = getStringValue(formData, "projectType");
    const budget = getStringValue(formData, "budget");
    const downPayment = getStringValue(formData, "downPayment");
    const propertyFound = getStringValue(formData, "propertyFound");

    const professionalStatus = getStringValue(formData, "professionalStatus");
    const monthlyIncome = getStringValue(formData, "monthlyIncome");
    const monthlyCharges = getStringValue(formData, "monthlyCharges");
    const borrowersCount = getStringValue(formData, "borrowersCount");

    const fullName = getStringValue(formData, "fullName");
    const email = getStringValue(formData, "email");
    const phone = getStringValue(formData, "phone");
    const preferredContactTime = getStringValue(formData, "preferredContactTime");
    const message = getStringValue(formData, "message");
    const acceptPrivacy = getStringValue(formData, "acceptPrivacy") === "true";
    const leadSource = getStringValue(formData, "leadSource");
    const utm = readUtm({
      utm_source: getStringValue(formData, "utm_source"),
      utm_medium: getStringValue(formData, "utm_medium"),
      utm_campaign: getStringValue(formData, "utm_campaign"),
    });

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        {message: "Informations de contact manquantes"},
        {status: 400},
      );
    }

    const requestPayload: DevisRequestInsert = {
      project_type: projectType,
      budget: toNullableNumber(budget),
      down_payment: toNullableNumber(downPayment),
      property_found: propertyFound === "oui",
      professional_status: professionalStatus,
      monthly_income: toNullableNumber(monthlyIncome),
      monthly_charges: toNullableNumber(monthlyCharges),
      borrowers_count: toNullableNumber(borrowersCount) ?? 1,
      full_name: fullName,
      email,
      phone,
      preferred_contact_time: preferredContactTime,
      message,
      accept_privacy: acceptPrivacy,
      lead_source: isLeadSource(leadSource) ? leadSource : null,
      from_simulator: getStringValue(formData, "from") === "simulateur",
      ...utm,
    };

    const insertDevis = (payload: Partial<DevisRequestInsert>) =>
      getSupabaseAdmin().from("devis_requests").insert(payload).select("id").single();

    let {data: devis, error: devisError} = await insertDevis(requestPayload);

    // Migration 20261216000000 pas encore appliquée (colonne inconnue) :
    // on enregistre la demande sans sa provenance plutôt que de la perdre.
    if (devisError?.code === "PGRST204") {
      console.error("devis_requests: provenance ignorée (migration manquante)");
      const basePayload: Partial<DevisRequestInsert> = {...requestPayload};
      for (const key of PROVENANCE_KEYS) delete basePayload[key];
      ({data: devis, error: devisError} = await insertDevis(basePayload));
    }

    if (devisError || !devis) {
      throw new Error(devisError?.message || "Erreur création devis");
    }

    const devisId: number = devis.id;

    const rawFiles = formData.getAll("files");
    const rawCategories = formData.getAll("fileCategories");

    const files = rawFiles.filter((item): item is File => item instanceof File);
    const categories = rawCategories.filter(
      (item): item is string => typeof item === "string",
    );

    const fileInserts: DevisRequestFileInsert[] = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const category = categories[i] ?? "project";

      if (!file || file.size === 0) {
        continue;
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      const safeExtension = file.name.includes(".")
        ? file.name.split(".").pop()?.toLowerCase()
        : undefined;

      const extension = safeExtension || "bin";
      const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const fileName = `${uniqueSuffix}.${extension}`;
      const filePath = `devis/${devisId}/${fileName}`;

      const {error: uploadError} = await getSupabaseAdmin().storage
        .from("devis-documents")
        .upload(filePath, buffer, {
          contentType: file.type || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        continue;
      }

      const {
        data: {publicUrl},
      } = getSupabaseAdmin().storage.from("devis-documents").getPublicUrl(filePath);

      fileInserts.push({
        devis_request_id: devisId,
        category,
        file_name: file.name,
        file_path: filePath,
        file_url: publicUrl,
        mime_type: file.type || "application/octet-stream",
        file_size: file.size,
      });
    }

    if (fileInserts.length > 0) {
      const {error: filesError} = await getSupabaseAdmin()
        .from("devis_request_files")
        .insert(fileInserts);

      if (filesError) {
        console.error("Files insert error:", filesError);
      }
    }

    // Alerte au courtier (+ accusé de réception au client) : la demande est
    // déjà enregistrée, un échec d’envoi est journalisé sans faire échouer la requête.
    const emailData = {...requestPayload, id: devisId, filesCount: fileInserts.length};
    await sendDevisEmails(emailData, getDevisPriority(emailData));

    return NextResponse.json({success: true});
  } catch (error) {
    console.error(error);

    return NextResponse.json({message: "Erreur serveur"}, {status: 500});
  }
}