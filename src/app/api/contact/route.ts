// src/app/api/contact/route.ts
import {NextResponse} from "next/server";
import {getSupabaseAdmin} from "@/lib/supabase";
import {sendContactEmails} from "@/lib/emails/contact";

export const dynamic = "force-dynamic";

const LIMITS = {name: 200, email: 320, phone: 40, message: 5000} as const;

function field(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Enregistre le message (table contact_messages) ; renvoie son id ou null. */
async function storeMessage(input: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<number | null> {
  try {
    const {data, error} = await getSupabaseAdmin()
      .from("contact_messages")
      .insert({...input, phone: input.phone || null})
      .select("id")
      .single();
    if (error || !data) {
      console.error("Contact insert error:", error);
      return null;
    }
    return data.id as number;
  } catch (error) {
    console.error("Contact insert error:", error);
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;

    const name = field(body?.name, LIMITS.name);
    const email = field(body?.email, LIMITS.email);
    const phone = field(body?.phone, LIMITS.phone);
    const message = field(body?.message, LIMITS.message);

    if (!name || !email || !message) {
      return NextResponse.json(
        {error: "Veuillez remplir les champs obligatoires."},
        {status: 400},
      );
    }

    // Le message est enregistré pour le dashboard (/admin/messages) ET envoyé par
    // e-mail : il suffit que l’un des deux réussisse pour ne rien perdre.
    const id = await storeMessage({name, email, phone, message});
    const emailed = await sendContactEmails({id, name, email, phone, message});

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
