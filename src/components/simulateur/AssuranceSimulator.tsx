// src/components/simulateur/AssuranceSimulator.tsx
"use client";

import {useState} from "react";

import {ChoiceField, NumberField, RangeField, parseNumber, parseOptional} from "@/components/simulateur/fields";
import SimulatorLayout from "@/components/simulateur/SimulatorLayout";
import {simulateAssurance, validateAssurance, type AssuranceInput} from "@/lib/simulateurs/assurance";
import type {SimulationResult} from "@/lib/simulateurs/types";

export default function AssuranceSimulator() {
  const [age, setAge] = useState("");
  const [smoker, setSmoker] = useState<"non" | "oui">("non");
  const [loanAmount, setLoanAmount] = useState("");
  const [remainingYears, setRemainingYears] = useState(18);
  const [currentMonthly, setCurrentMonthly] = useState("");
  const [health, setHealth] = useState<AssuranceInput["health"]>("bonne");

  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);

  function onSimulate() {
    const input: AssuranceInput = {
      age: parseNumber(age),
      smoker: smoker === "oui",
      loanAmount: parseNumber(loanAmount),
      remainingMonths: remainingYears * 12,
      currentMonthly: parseOptional(currentMonthly),
      health,
    };
    const message = validateAssurance(input);
    setError(message);
    if (message) return null;
    const next = simulateAssurance(input);
    setResult(next);
    return next;
  }

  return (
    <SimulatorLayout
      kind="assurance"
      error={error}
      result={result}
      onSimulate={onSimulate}
      emptyText="Indiquez votre âge et votre prêt pour estimer l’économie possible en changeant d’assurance emprunteur."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <NumberField label="Votre âge" value={age} onChange={setAge} suffix="ans" placeholder="Ex. 38" />
        <ChoiceField
          label="Fumeur (ou arrêt depuis moins de 2 ans)"
          value={smoker}
          onChange={setSmoker}
          options={[
            {value: "non", label: "Non"},
            {value: "oui", label: "Oui"},
          ]}
        />
      </div>
      <NumberField
        label="Capital emprunté (montant initial)"
        value={loanAmount}
        onChange={setLoanAmount}
        placeholder="Ex. 220 000"
        hint="Votre part assurée si vous empruntez à deux."
      />
      <RangeField
        label="Durée restante du prêt"
        value={remainingYears}
        min={1}
        max={30}
        onChange={setRemainingYears}
        format={(v) => `${v} an${v > 1 ? "s" : ""}`}
      />
      <NumberField
        label="Cotisation actuelle d’assurance (par mois)"
        value={currentMonthly}
        onChange={setCurrentMonthly}
        decimals
        placeholder="Ex. 62"
        hint="Facultatif. Sinon, nous l’estimons à partir d’un tarif bancaire moyen."
      />
      <ChoiceField
        label="Votre état de santé"
        value={health}
        onChange={setHealth}
        columns={3}
        options={[
          {value: "bonne", label: "Bon"},
          {value: "suivi", label: "Suivi / traitement"},
          {value: "grave", label: "Maladie grave"},
        ]}
      />
    </SimulatorLayout>
  );
}
