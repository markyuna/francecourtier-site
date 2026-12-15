import type {Metadata} from "next";

import LegalPage, {LegalSection} from "@/components/layout/LegalPage";
import {LEGAL} from "@/lib/legal";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Comment France Courtier collecte, utilise et protège vos données personnelles lors d’une demande de devis ou d’un contact.",
  alternates: {canonical: "/politique-de-confidentialite"},
};

const mailLink = (
  <a
    href={`mailto:${LEGAL.email}`}
    className="font-medium text-neutral-950 underline underline-offset-4"
  >
    {LEGAL.email}
  </a>
);

export default function PolitiqueConfidentialitePage() {
  return (
    <LegalPage
      eyebrow="Informations légales"
      title="Politique de confidentialité"
      updatedAt={LEGAL.lastUpdate}
    >
      <LegalSection title="Responsable du traitement">
        <p>
          Le responsable du traitement est la société {LEGAL.companyName ?? LEGAL.brand}
          {LEGAL.manager ? `, représentée par sa présidente, ${LEGAL.manager}` : ""}
          {LEGAL.address ? `, dont le siège est situé ${LEGAL.address}` : ""}. Pour toute question
          relative à vos données, écrivez-nous à {mailLink}.
        </p>
      </LegalSection>

      <LegalSection title="Données collectées">
        <p>
          <strong className="font-medium text-neutral-950">Demande de devis.</strong> Votre nom,
          e-mail, téléphone, créneau de contact souhaité, message, ainsi que les informations sur
          votre projet : type de projet, budget, apport, statut professionnel, revenus et charges
          mensuels, nombre d’emprunteurs. Vous pouvez aussi joindre des documents (justificatifs).
        </p>
        <p>
          <strong className="font-medium text-neutral-950">Formulaire de contact.</strong> Les
          informations que vous saisissez dans le message.
        </p>
        <p>
          <strong className="font-medium text-neutral-950">Simulateur.</strong> Les calculs du
          simulateur sont réalisés dans votre navigateur et ne sont pas enregistrés. Si vous
          demandez à recevoir votre simulation par e-mail ou à être rappelé, nous enregistrons,
          avec votre accord, votre nom, votre e-mail, votre téléphone et le résultat de la
          simulation (type, verdict et principaux chiffres saisis ou calculés).
        </p>
        <p>
          <strong className="font-medium text-neutral-950">Demande de partenariat.</strong> Pour
          les professionnels qui souhaitent nous recommander leurs clients : nom, société,
          profession, e-mail, téléphone, ville et message.
        </p>
        <p>
          <strong className="font-medium text-neutral-950">Provenance de votre demande.</strong>{" "}
          Si vous répondez à la question facultative « Comment nous avez-vous connus ? », votre
          réponse, ainsi que les paramètres de campagne éventuellement présents dans l’adresse de
          la page (utm_source, utm_medium, utm_campaign) au moment de l’envoi d’un formulaire.
          Ces informations ne sont pas rapprochées des statistiques de fréquentation.
        </p>
        <p>
          <strong className="font-medium text-neutral-950">Statistiques de fréquentation.</strong>{" "}
          Pages vues, durée de visite, clics sur les boutons d’appel et de devis, performances
          techniques, type d’appareil et zone géographique approximative.
        </p>
      </LegalSection>

      <LegalSection title="Finalités et bases légales">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Étudier votre projet et vous recontacter : mesures précontractuelles prises à votre
            demande et votre consentement.
          </li>
          <li>
            Répondre à vos messages : intérêt légitime à répondre aux sollicitations reçues.
          </li>
          <li>
            Vous envoyer votre simulation ou vous rappeler à son sujet : votre consentement, que
            vous pouvez retirer à tout moment en nous écrivant.
          </li>
          <li>
            Étudier une demande de partenariat et suivre les demandes transmises par un
            partenaire (lien de recommandation) : intérêt légitime.
          </li>
          <li>
            Savoir quels moyens de communication nous amènent des clients (provenance des
            demandes) : intérêt légitime.
          </li>
          <li>
            Mesurer l’audience et améliorer le site : intérêt légitime, avec un outil interne qui
            n’utilise pas de cookie.
          </li>
        </ul>
        <p>
          Vos données ne sont ni vendues ni utilisées à des fins de prospection par des tiers.
        </p>
      </LegalSection>

      <LegalSection title="Statistiques sans cookie">
        <p>
          La mesure d’audience est réalisée par un dispositif interne, sans cookie ni traceur
          publicitaire. Votre adresse IP n’est pas conservée : elle sert uniquement à calculer un
          identifiant anonyme qui change chaque jour. Ces statistiques sont supprimées au bout de
          13 mois.
        </p>
      </LegalSection>

      <LegalSection title="Destinataires et sous-traitants">
        <p>
          Vos données sont accessibles à France Courtier et, pour le seul besoin de votre dossier,
          aux établissements financiers et assureurs que vous nous autorisez à solliciter. Nous
          faisons appel aux prestataires techniques suivants : Supabase (stockage des demandes et
          des documents), Resend (envoi des e-mails), Vercel (hébergement) et Google (affichage des
          avis clients). Certains peuvent traiter des données hors de l’Union européenne, dans le
          cadre de garanties appropriées.
        </p>
      </LegalSection>

      <LegalSection title="Durée de conservation">
        <p>
          Vos données sont conservées uniquement le temps nécessaire au traitement de votre
          demande et au respect de nos obligations légales, puis supprimées ou archivées.
        </p>
      </LegalSection>

      <LegalSection title="Sécurité">
        <p>
          Les documents que vous joignez sont stockés dans un espace privé et ne sont accessibles
          que par des liens temporaires réservés à l’équipe.
        </p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Conformément au Règlement général sur la protection des données (RGPD) et à la loi
          n° 78-17 du 6 janvier 1978 relative à l’informatique, aux fichiers et aux libertés, vous
          disposez d’un droit d’accès, de rectification, d’effacement, de limitation,
          d’opposition et de portabilité de vos données, ainsi que du droit de retirer votre
          consentement à tout moment. Pour les exercer, écrivez
          {LEGAL.manager ? ` à l’attention de ${LEGAL.manager}` : ""} à {mailLink}. Vous pouvez également
          introduire une réclamation auprès de la CNIL (cnil.fr).
        </p>
      </LegalSection>
    </LegalPage>
  );
}
