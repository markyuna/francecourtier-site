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
          <LegalField label="SIREN" value={LEGAL.siren} />
          <LegalField label="SIRET" value={LEGAL.siret} />
          <LegalField label="Immatriculation RCS" value={LEGAL.rcs} />
          <LegalField label="TVA intracommunautaire" value={LEGAL.vatNumber} />
          <LegalField label="Adresse du siège" value={LEGAL.address} />
          <LegalField label="Téléphone" value={LEGAL.phone} />
          <LegalField label="E-mail" value={LEGAL.email} />
          <LegalField label="Directrice de la publication" value={LEGAL.publicationDirector} />
        </dl>
      </LegalSection>

      <LegalSection title="Statut réglementaire">
        <p>
          France Courtier exerce une activité d’intermédiation en opérations de banque et en
          services de paiement, soumise au contrôle de l’Autorité de contrôle prudentiel et de
          résolution (ACPR), 4 place de Budapest, CS 92459, 75436 Paris Cedex 09. Elle n’est pas
          habilitée à encaisser des fonds.
        </p>
        <dl>
          <LegalField
            label="N° d’immatriculation ORIAS"
            value={
              LEGAL.orias && LEGAL.oriasHolder ? `${LEGAL.orias} (${LEGAL.oriasHolder})` : LEGAL.orias
            }
          />
          <LegalField label="Catégorie d’inscription" value={LEGAL.oriasCategories} />
          <LegalField
            label="Établissements mandants"
            value={
              LEGAL.mandants.length
                ? LEGAL.mandants
                    .map((m) => `${m.name} (ORIAS ${m.orias}) : ${m.services}`)
                    .join(" ; ")
                : null
            }
          />
          <LegalField label="Association professionnelle" value={LEGAL.professionalAssociation} />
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

      <LegalSection title="Accès au service">
        <p>
          L’accès au site nécessite un ordinateur ou un smartphone connecté à internet par le
          réseau d’un opérateur. Le site est destiné à être accessible 7j/7 et 24h/24, mais France
          Courtier ne saurait être tenue responsable en cas d’indisponibilité.
        </p>
        <p>
          France Courtier se réserve le droit, sans préavis ni indemnité, de fermer temporairement
          l’accès au site, notamment pour effectuer une mise à jour, des modifications ou des
          changements sur les méthodes opérationnelles et les serveurs, ainsi que d’apporter au
          site toutes les modifications et améliorations qu’elle jugera nécessaires ou utiles à
          son bon fonctionnement.
        </p>
      </LegalSection>

      <LegalSection title="Responsabilité">
        <p>
          Les informations publiées sur ce site sont données à titre indicatif et ne constituent
          pas une offre de prêt. Toute offre est soumise à l’étude de votre dossier et à
          l’acceptation de l’établissement prêteur. Un crédit vous engage et doit être remboursé.
          Vérifiez vos capacités de remboursement avant de vous engager.
        </p>
        <p>
          Le site n’est tenu qu’à une obligation de moyens et ne garantit ni l’exhaustivité ni
          l’exactitude des informations délivrées : il revient à l’utilisateur de procéder, le cas
          échéant, à des vérifications complémentaires. France Courtier ne pourra être tenue
          responsable des préjudices directs ou indirects pouvant résulter de l’utilisation du
          site, en particulier de l’absence ou du retard de mise à jour des informations.
        </p>
      </LegalSection>

      <LegalSection title="Engagements de l’utilisateur">
        <p>
          L’utilisateur s’engage à n’utiliser le site qu’à des fins personnelles et dans un but
          conforme à l’ordre public, aux bonnes mœurs, aux droits des tiers et à la législation en
          vigueur. Il s’engage à ne commettre aucun acte pouvant mettre en cause la sécurité
          informatique du site, à ne pas en interférer ou interrompre le fonctionnement normal, et
          à ne pas porter atteinte à la sécurité et à la confidentialité des données traitées.
        </p>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Les marques, dessins, modèles, images, textes, photos, logos, chartes graphiques,
          logiciels et bases de données du site, sans que cette liste soit exhaustive, sont la
          propriété exclusive de France Courtier, sans préjudice des droits détenus par ses
          partenaires. Toute reproduction ou représentation, totale ou partielle, sans
          autorisation expresse de France Courtier est interdite et constituerait une contrefaçon
          sanctionnée par les articles L. 335-2 et suivants du Code de la propriété
          intellectuelle.
        </p>
        <p>
          Conformément aux articles L. 342-1 et suivants du même code, l’utilisateur ne peut
          extraire, par transfert permanent ou temporaire sur un autre support, ni réutiliser par
          mise à disposition du public, la totalité ou une partie qualitativement ou
          quantitativement substantielle du contenu des bases de données du site, par quelque
          moyen et sous quelque forme que ce soit.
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
