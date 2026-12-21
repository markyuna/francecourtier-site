// src/components/simulateur/RachatCreditSimulator.tsx
"use client";

import {useState} from "react";
import {Plus, Trash2} from "lucide-react";

import {
  ChoiceField,
  NumberField,
  PROFILE_STATUS_OPTIONS,
  RangeField,
  SelectField,
  parseNumber,
  parseOptional,
} from "@/components/simulateur/fields";
import SimulatorLayout from "@/components/simulateur/SimulatorLayout";
import {formatDuration} from "@/lib/simulateurs/finance";
import {
  maxNewMonths,
  simulateRachat,
  validateRachat,
  type CreditKind,
  type CreditLine,
  type RachatInput,
} from "@/lib/simulateurs/rachat-credit";
import type {ProfileStatus, SimulationResult} from "@/lib/simulateurs/types";

type CreditDraft = {
  id: string;
  kind: CreditKind;
  remainingCapital: string;
  monthlyPayment: string;
  ratePercent: string;
  remainingMonths: string;
};

const MAX_CREDITS = 8;

let nextId = 0;
function newCredit(kind: CreditKind = "consommation"): CreditDraft {
  nextId += 1;
  return {id: `credit-${nextId}`, kind, remainingCapital: "", monthlyPayment: "", ratePercent: "", remainingMonths: ""};
}

function toLine(draft: CreditDraft): CreditLine {
  return {
    id: draft.id,
    kind: draft.kind,
    remainingCapital: parseNumber(draft.remainingCapital),
    monthlyPayment: parseNumber(draft.monthlyPayment),
    ratePercent: parseOptional(draft.ratePercent),
    remainingMonths: parseNumber(draft.remainingMonths),
  };
}

export default function RachatCreditSimulator() {
  const [credits, setCredits] = useState<CreditDraft[]>(() => [newCredit()]);
  const [housing, setHousing] = useState<RachatInput["housing"]>("proprietaire");
  const [income, setIncome] = useState("");
  const [otherCharges, setOtherCharges] = useState("");
  const [borrowers, setBorrowers] = useState<"1" | "2">("1");
  const [status, setStatus] = useState<ProfileStatus>("cdi");
  const [ficp, setFicp] = useState<"non" | "oui">("non");
  const [newMonths, setNewMonths] = useState(96);

  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const limit = maxNewMonths(housing, credits.map(toLine));
  const duration = Math.min(newMonths, limit);

  function updateCredit(id: string, patch: Partial<CreditDraft>) {
    setCredits((list) => list.map((c) => (c.id === id ? {...c, ...patch} : c)));
  }

  function onSimulate() {
    const input: RachatInput = {
      credits: credits.map(toLine),
      housing,
      otherMonthlyCharges: parseOptional(otherCharges),
      monthlyIncome: parseNumber(income),
      borrowers: Number(borrowers),
      status,
      ficp: ficp === "oui",
      newMonths: duration,
    };
    const message = validateRachat(input);
    setError(message);
    if (message) return null;
    const next = simulateRachat(input);
    setResult(next);
    return next;
  }

  return (
    <SimulatorLayout
      kind="rachat"
      error={error}
      result={result}
      onSimulate={onSimulate}
      emptyText="Listez vos crédits en cours pour estimer votre nouvelle mensualité et savoir si un regroupement est envisageable."
    >
      <div>
        <p className="text-sm font-medium text-neutral-800">Vos crédits en cours</p>
        <p className="mb-3 mt-1 text-xs leading-5 text-neutral-500">
          Renseignez un premier crédit, puis ajoutez les autres avec « Ajouter un crédit ».
        </p>
        <div className="space-y-4">
          {credits.map((credit, index) => (
            <div key={credit.id} className="rounded-3xl border border-black/5 bg-neutral-50/80 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-neutral-900">Crédit n° {index + 1}</p>
                {credits.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setCredits((list) => list.filter((c) => c.id !== credit.id))}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-500 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Supprimer le crédit n° ${index + 1}`}
                  >
                    <Trash2 size={14} aria-hidden />
                    Supprimer
                  </button>
                ) : null}
              </div>
              <div className="grid gap-4">
                <ChoiceField
                  label="Type de crédit"
                  value={credit.kind}
                  onChange={(kind) => updateCredit(credit.id, {kind})}
                  options={[
                    {value: "consommation", label: "Conso / auto / renouvelable"},
                    {value: "immobilier", label: "Immobilier"},
                  ]}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <NumberField
                    label="Capital restant dû"
                    value={credit.remainingCapital}
                    onChange={(v) => updateCredit(credit.id, {remainingCapital: v})}
                    placeholder="Ex. 12 000"
                  />
                  <NumberField
                    label="Mensualité"
                    value={credit.monthlyPayment}
                    onChange={(v) => updateCredit(credit.id, {monthlyPayment: v})}
                    placeholder="Ex. 320"
                  />
                  <NumberField
                    label="Durée restante"
                    value={credit.remainingMonths}
                    onChange={(v) => updateCredit(credit.id, {remainingMonths: v})}
                    suffix="mois"
                    placeholder="Ex. 48"
                  />
                  {credit.kind === "immobilier" ? (
                    <NumberField
                      label="Taux du prêt (facultatif)"
                      value={credit.ratePercent}
                      onChange={(v) => updateCredit(credit.id, {ratePercent: v})}
                      suffix="%"
                      decimals
                      placeholder="Ex. 1,9"
                    />
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
        {credits.length < MAX_CREDITS ? (
          <button
            type="button"
            onClick={() => setCredits((list) => [...list, newCredit()])}
            className="mt-3 inline-flex items-center gap-2 rounded-full border border-dashed border-black/15 bg-white/80 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:border-amber-400 hover:text-neutral-950"
          >
            <Plus size={16} aria-hidden />
            Ajouter un crédit
          </button>
        ) : null}
      </div>

      <ChoiceField
        label="Votre logement"
        value={housing}
        onChange={setHousing}
        options={[
          {value: "proprietaire", label: "Propriétaire"},
          {value: "locataire", label: "Locataire / hébergé"},
        ]}
      />

      <RangeField
        label="Nouvelle durée souhaitée"
        value={duration}
        min={12}
        max={limit}
        step={12}
        onChange={setNewMonths}
        format={formatDuration}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <NumberField
          label="Revenus mensuels nets du foyer"
          value={income}
          onChange={setIncome}
          placeholder="Ex. 3 200"
        />
        <NumberField
          label="Autres charges (loyer, pension…)"
          value={otherCharges}
          onChange={setOtherCharges}
          placeholder="Ex. 750"
          hint="Charges fixes non regroupées."
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Situation professionnelle" value={status} onChange={setStatus} options={[...PROFILE_STATUS_OPTIONS]} />
        <ChoiceField
          label="Nombre d’emprunteurs"
          value={borrowers}
          onChange={setBorrowers}
          options={[
            {value: "1", label: "Seul"},
            {value: "2", label: "À deux"},
          ]}
        />
      </div>
      <ChoiceField
        label="Êtes-vous inscrit au FICP (fichage Banque de France) ?"
        value={ficp}
        onChange={setFicp}
        options={[
          {value: "non", label: "Non"},
          {value: "oui", label: "Oui"},
        ]}
      />
    </SimulatorLayout>
  );
}
