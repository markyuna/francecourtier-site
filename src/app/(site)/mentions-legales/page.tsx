import type {Metadata} from "next";
import Link from "next/link";

import LegalPage, {LegalField, LegalSection} from "@/components/layout/LegalPage";
import {LEGAL} from "@/lib/legal";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Mentions légales de France Courtier : éditeur du site, immatriculation ORIAS, hébergeur et propriété intellectuelle.",
  alternates: {canonical: "/mentions-legales"},
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage eyebrow="Informations légales" title="Mentions légales" updatedAt={LEGAL.lastUpdate}>
      <LegalSection title="Éditeur du site">
        <dl>
          <LegalField label="Nom commercial" value={LEGAL.brand} />
          <LegalField label="Raison sociale" value={LEGAL.companyName} />
          <LegalField label="Forme juridique" value={LEGAL.legalForm} />
          <LegalField label="Capital social" value={LEGAL.shareCapital} />
          <LegalField label="SIRET" value={LEGAL.siret} />
          <LegalField label="Immatriculation RCS" value={LEGAL.rcs} />
          <LegalField label="TVA intracommunautaire" value={LEGAL.vatNumber} />
          <LegalField label="Adresse du siège" value={LEGAL.address} />
          <LegalField label="Téléphone" value={LEGAL.phone} />
          <LegalField label="E-mail" value={LEGAL.email} />
          <LegalField label="Directeur de la publication" value={LEGAL.publicationDirector} />
        </dl>
      </LegalSection>

      <LegalSection title="Statut réglementaire">
        <p>
          France Courtier exerce une activité d’intermédiation en opérations de banque et en
          services de paiement et/ou en assurance, soumise au contrôle de l’Autorité de contrôle
          prudentiel et de résolution (ACPR), 4 place de Budapest, CS 92459, 75436 Paris Cedex 09.
        </p>
        <dl>
          <LegalField label="N° d’immatriculation ORIAS" value={LEGAL.orias} />
          <LegalField label="Catégories d’inscription" value={LEGAL.oriasCategories} />
          <LegalField label="Assurance responsabilité civile professionnelle" value={LEGAL.professionalLiability} />
        </dl>
        <p>
          Ces informations peuvent être vérifiées sur le registre officiel des intermédiaires en
          assurance, banque et finance :{" "}
          <a
            href="https://www.orias.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-neutral-950 underline underline-offset-4"
          >
            www.orias.fr
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Médiation">
        <p>
          En cas de litige, vous pouvez d’abord adresser une réclamation à France Courtier par
          e-mail à {LEGAL.email}. À défaut de réponse satisfaisante, vous pouvez saisir
          gratuitement le médiateur de la consommation dont relève France Courtier.
        </p>
        <dl>
          <LegalField label="Médiateur" value={LEGAL.mediator} />
        </dl>
      </LegalSection>

      <LegalSection title="Hébergement">
        <p>
          Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723,
          États-Unis (vercel.com). Les données des demandes de devis sont stockées via Supabase.
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          L’ensemble des contenus du site (textes, logo, images, mise en page) est la propriété de
          France Courtier ou de ses partenaires. Toute reproduction ou représentation, totale ou
          partielle, sans autorisation écrite préalable est interdite.
        </p>
      </LegalSection>

      <LegalSection title="Responsabilité">
        <p>
          Les informations publiées sur ce site sont données à titre indicatif et ne constituent
          pas une offre de prêt. Toute offre est soumise à l’étude de votre dossier et à
          l’acceptation de l’établissement prêteur. Un crédit vous engage et doit être remboursé.
          Vérifiez vos capacités de remboursement avant de vous engager.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          Le traitement de vos données personnelles est détaillé dans notre{" "}
          <Link
            href="/politique-de-confidentialite"
            className="font-medium text-neutral-950 underline underline-offset-4"
          >
            politique de confidentialité
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
