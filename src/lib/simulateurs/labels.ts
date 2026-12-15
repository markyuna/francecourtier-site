// src/lib/simulateurs/labels.ts
// Libellés partagés (e-mails côté serveur, dashboard côté client).
import type {SimulatorKind, Verdict} from "@/lib/simulateurs/types";

export const SIMULATOR_LABELS: Record<SimulatorKind, string> = {
  pret: "Prêt immobilier",
  rachat: "Rachat de crédit",
  assurance: "Assurance emprunteur",
};

export const VERDICT_LABELS: Record<Verdict, string> = {
  eligible: "Éligible selon la simulation",
  "a-etudier": "À étudier",
  difficile: "Difficile en l’état",
};
