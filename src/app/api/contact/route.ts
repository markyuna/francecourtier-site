import {NextResponse} from "next/server";
import {Resend} from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  try {
    if (!resend) {
      return NextResponse.json(
        {error: "RESEND_API_KEY manquante dans les variables d’environnement."},
        {status: 500},
      );
    }

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      message?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const phone = body.phone?.trim() ?? "";
    const message = body.message?.trim() ?? "";

    if (!name || !email || !message) {
      return NextResponse.json(
        {error: "Veuillez remplir les champs obligatoires."},
        {status: 400},
      );
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "Non renseigné");
    const safeMessage = escapeHtml(message).replaceAll("\n", "<br />");

    await resend.emails.send({
      from: "France Courtier <onboarding@resend.dev>",
      to: ["contact@francecourtier.fr"],
      replyTo: email,
      subject: `Nouveau message de contact - ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #171717;">
          <h2 style="margin-bottom: 20px;">Nouvelle demande de contact</h2>

          <p><strong>Nom :</strong> ${safeName}</p>
          <p><strong>E-mail :</strong> ${safeEmail}</p>
          <p><strong>Téléphone :</strong> ${safePhone}</p>

          <div style="margin-top: 24px;">
            <p style="margin-bottom: 8px;"><strong>Projet :</strong></p>
            <div style="padding: 16px; border-radius: 12px; background: #f7f7f7;">
              ${safeMessage}
            </div>
          </div>
        </div>
      `,
    });

    return NextResponse.json({success: true});
  } catch (error) {
    console.error("Contact API error:", error);

    return NextResponse.json(
      {error: "Impossible d’envoyer votre demande pour le moment."},
      {status: 500},
    );
  }
}