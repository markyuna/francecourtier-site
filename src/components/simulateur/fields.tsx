// src/components/simulateur/fields.tsx
"use client";

import {useId, type ReactNode} from "react";
import {cn} from "@/lib/utils";

export const inputClass =
  "w-full rounded-2xl border border-black/10 bg-white/90 px-4 py-3 text-[15px] text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-400/15";

/** "250 000,50" → 250000.5 ; vide ou invalide → NaN. */
export function parseNumber(value: string): number {
  const cleaned = value.replace(/[\s  €%]/g, "").replace(",", ".");
  if (cleaned === "") return Number.NaN;
  return Number(cleaned);
}

/** Comme parseNumber, mais un champ vide vaut 0 (champs facultatifs). */
export function parseOptional(value: string): number {
  return value.trim() === "" ? 0 : parseNumber(value);
}

type FieldProps = {
  label: string;
  hint?: string;
  children: (id: string) => ReactNode;
  className?: string;
};

export function Field({label, hint, children, className}: FieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-neutral-800">
        {label}
      </label>
      {children(id)}
      {hint ? <p className="mt-1.5 text-xs leading-5 text-neutral-500">{hint}</p> : null}
    </div>
  );
}

type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
  placeholder?: string;
  hint?: string;
  className?: string;
  decimals?: boolean;
};

export function NumberField({label, value, onChange, suffix = "€", placeholder, hint, className, decimals}: NumberFieldProps) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => (
        <div className="relative">
          <input
            id={id}
            type="text"
            inputMode={decimals ? "decimal" : "numeric"}
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value.replace(decimals ? /[^\d\s,.]/g : /[^\d\s]/g, ""))}
            placeholder={placeholder}
            className={cn(inputClass, suffix ? "pr-14" : undefined)}
          />
          {suffix ? (
            <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-neutral-400">
              {suffix}
            </span>
          ) : null}
        </div>
      )}
    </Field>
  );
}

type Option<T extends string> = {value: T; label: string};

type ChoiceFieldProps<T extends string> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  className?: string;
  columns?: 2 | 3;
};

export function ChoiceField<T extends string>({label, value, options, onChange, className, columns = 2}: ChoiceFieldProps<T>) {
  return (
    <fieldset className={className}>
      <legend className="mb-2 block text-sm font-medium text-neutral-800">{label}</legend>
      <div className={cn("grid gap-2", columns === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2")}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-2xl border px-3 py-2.5 text-left text-sm font-medium transition",
                active
                  ? "border-amber-400 bg-gradient-to-br from-amber-50 to-orange-50 text-neutral-950 shadow-[0_0_0_3px_rgba(251,191,36,0.15)]"
                  : "border-black/10 bg-white/80 text-neutral-600 hover:border-black/20 hover:text-neutral-900",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

type SelectFieldProps<T extends string> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  className?: string;
  hint?: string;
};

export function SelectField<T extends string>({label, value, options, onChange, className, hint}: SelectFieldProps<T>) {
  return (
    <Field label={label} hint={hint} className={className}>
      {(id) => (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={cn(inputClass, "appearance-none")}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

type RangeFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
  className?: string;
};

export function RangeField({label, value, min, max, step = 1, format, onChange, className}: RangeFieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-neutral-800">
          {label}
        </label>
        <span className="text-sm font-semibold text-neutral-950">{format(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-500"
      />
      <div className="mt-1 flex justify-between text-xs text-neutral-400">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}

export const PROFILE_STATUS_OPTIONS = [
  {value: "cdi", label: "Salarié en CDI"},
  {value: "fonctionnaire", label: "Fonctionnaire"},
  {value: "retraite", label: "Retraité"},
  {value: "cdd", label: "CDD / intérim"},
  {value: "independant", label: "Indépendant / dirigeant"},
] as const satisfies ReadonlyArray<{value: string; label: string}>;
