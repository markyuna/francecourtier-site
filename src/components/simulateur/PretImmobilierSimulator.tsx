// src/components/simulateur/PretImmobilierSimulator.tsx
"use client";

import {useState} from "react";

import {ChoiceField, NumberField, PROFILE_STATUS_OPTIONS, RangeField, SelectField, parseNumber, parseOptional} from "@/components/simulateur/fields";
import SimulatorLayout from "@/components/simulateur/SimulatorLayout";
import {maxYears, simulatePret, validatePret, type PretInput} from "@/lib/simulateurs/pret-immobilier";
import type {ProfileStatus, SimulationResult} from "@/lib/simulateurs/types";

export default function PretImmobilierSimulator() {
  const [purpose, setPurpose] = useState<PretInput["purpose"]>("residence-principale");
  const [condition, setCondition] = useState<PretInput["condition"]>("ancien");
  const [price, setPrice] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [years, setYears] = useState(25);
  const [income, setIncome] = useState("");
  const [charges, setCharges] = useState("");
  const [borrowers, setBorrowers] = useState<"1" | "2">("1");
  const [status, setStatus] = useState<ProfileStatus>("cdi");

  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const yearsLimit = maxYears(condition);

  function onSimulate() {
    const input: PretInput = {
      purpose,
      condition,
      price: parseNumber(price),
      downPayment: parseOptional(downPayment),
      years: Math.min(years, yearsLimit),
      monthlyIncome: parseNumber(income),
      monthlyCharges: parseOptional(charges),
      borrowers: Number(borrowers),
      status,
    };
    const message = validatePret(input);
    setError(message);
    if (message) return null;
    const next = simulatePret(input);
    setResult(next);
    return next;
  }

  return (
    <SimulatorLayout
      kind="pret"
      error={error}
      result={result}
      onSimulate={onSimulate}
      emptyText="Renseignez votre projet et vos revenus pour savoir si votre financement semble réalisable, et pour quel budget."
    >
      <ChoiceField
        label="Votre projet"
        value={purpose}
        onChange={setPurpose}
        options={[
          {value: "residence-principale", label: "Résidence principale"},
          {value: "investissement", label: "Investissement locatif"},
        ]}
      />
      <ChoiceField
        label="Type de bien"
        value={condition}
        onChange={(v) => {
          setCondition(v);
          setYears((y) => Math.min(y, maxYears(v)));
        }}
        options={[
          {value: "ancien", label: "Ancien"},
          {value: "neuf", label: "Neuf / VEFA"},
        ]}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <NumberField label="Prix du bien" value={price} onChange={setPrice} placeholder="Ex. 280 000" />
        <NumberField label="Apport personnel" value={downPayment} onChange={setDownPayment} placeholder="Ex. 30 000" />
      </div>
      <RangeField
        label="Durée du prêt"
        value={Math.min(years, yearsLimit)}
        min={10}
        max={yearsLimit}
        onChange={setYears}
        format={(v) => `${v} ans`}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <NumberField
          label="Revenus mensuels nets du foyer"
          value={income}
          onChange={setIncome}
          placeholder="Ex. 4 200"
          hint="Avant impôt sur le revenu, tous emprunteurs confondus."
        />
        <NumberField
          label="Crédits en cours (mensualités)"
          value={charges}
          onChange={setCharges}
          placeholder="Ex. 250"
          hint="Laissez vide si vous n’en avez pas."
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Situation professionnelle"
          value={status}
          onChange={setStatus}
          options={[...PROFILE_STATUS_OPTIONS]}
        />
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
    </SimulatorLayout>
  );
}
