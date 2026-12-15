// src/components/devis/DevisForm.tsx
"use client";

import {ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useRef, useState} from "react";
import {track} from "@/lib/analytics/client";
import {LEAD_SOURCES, readUtm, type LeadSource} from "@/lib/lead-source";
import type {DevisInitialValues} from "@/lib/simulateurs/devis-link";
import {AnimatePresence, motion} from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  FileText,
  FolderUp,
  Loader2,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  UserCircle2,
} from "lucide-react";

type ProjectType =
  | "achat-residence-principale"
  | "investissement-locatif"
  | "rachat-credit"
  | "assurance-emprunteur";

type ProfessionalStatus = "salarie" | "independant" | "fonctionnaire" | "retraite" | "";

type PreferredContactTime = "matin" | "apres-midi" | "soir" | "";

type FileCategory =
  | "identity"
  | "address"
  | "income"
  | "tax"
  | "bank"
  | "savings"
  | "loans"
  | "project";

type UploadItem = {
  id: string;
  file: File;
  category: FileCategory;
};

type FormValues = {
  projectType: ProjectType | "";
  budget: string;
  downPayment: string;
  propertyFound: "oui" | "non" | "";
  professionalStatus: ProfessionalStatus;
  monthlyIncome: string;
  monthlyCharges: string;
  borrowersCount: string;
  fullName: string;
  email: string;
  phone: string;
  preferredContactTime: PreferredContactTime;
  message: string;
  leadSource: LeadSource | "";
  acceptPrivacy: boolean;
};

const steps = [
  {id: 1, title: "Votre projet", icon: Sparkles},
  {id: 2, title: "Votre situation", icon: UserCircle2},
  {id: 3, title: "Vos documents", icon: FolderUp},
  {id: 4, title: "Vos coordonnées", icon: Phone},
  {id: 5, title: "Validation", icon: ShieldCheck},
] as const;

const uploadSections: {
  key: FileCategory;
  title: string;
  description: string;
  optional?: boolean;
}[] = [
  {
    key: "identity",
    title: "Pièce d’identité",
    description: "Carte d’identité, passeport ou titre de séjour.",
  },
  {
    key: "address",
    title: "Justificatif de domicile",
    description: "Facture récente, quittance ou attestation d’hébergement.",
  },
  {
    key: "income",
    title: "Justificatifs de revenus",
    description:
      "Bulletins de salaire, bilans, attestation employeur ou justificatifs de pension.",
  },
  {
    key: "tax",
    title: "Avis d’imposition",
    description: "Dernier avis d’imposition disponible.",
  },
  {
    key: "bank",
    title: "Relevés bancaires",
    description: "Les 3 derniers relevés bancaires.",
  },
  {
    key: "savings",
    title: "Épargne / apport",
    description: "Justificatifs de comptes épargne ou d’apport personnel.",
    optional: true,
  },
  {
    key: "loans",
    title: "Crédits en cours",
    description: "Tableaux d’amortissement ou justificatifs de prêts existants.",
    optional: true,
  },
  {
    key: "project",
    title: "Documents du projet",
    description: "Compromis, annonce du bien, devis travaux ou éléments complémentaires.",
    optional: true,
  },
];

const initialValues: FormValues = {
  projectType: "",
  budget: "",
  downPayment: "",
  propertyFound: "",
  professionalStatus: "",
  monthlyIncome: "",
  monthlyCharges: "",
  borrowersCount: "1",
  fullName: "",
  email: "",
  phone: "",
  preferredContactTime: "",
  message: "",
  leadSource: "",
  acceptPrivacy: false,
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function UploadCard({
  section,
  files,
  onFilesAdded,
  onRemove,
}: {
  section: (typeof uploadSections)[number];
  files: UploadItem[];
  onFilesAdded: (category: FileCategory, files: FileList | File[]) => void;
  onRemove: (id: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (event.dataTransfer.files?.length) {
      onFilesAdded(section.key, event.dataTransfer.files);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) {
      onFilesAdded(section.key, event.target.files);
      event.target.value = "";
    }
  };

  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white">{section.title}</h3>
          <p className="mt-1 text-sm leading-6 text-white/65">{section.description}</p>
        </div>

        {section.optional ? (
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white/55">
            Optionnel
          </span>
        ) : (
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-200">
            Recommandé
          </span>
        )}
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "group flex min-h-[148px] cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed px-5 py-6 text-center transition",
          isDragging
            ? "border-orange-300 bg-orange-400/10"
            : "border-white/15 bg-white/[0.03] hover:border-orange-200/50 hover:bg-white/[0.05]",
        )}
      >
        <div className="mb-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-white/80 transition group-hover:scale-105">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-white">Glissez-déposez vos fichiers ici</p>
        <p className="mt-1 text-sm text-white/55">
          ou cliquez pour sélectionner des PDF, JPG ou PNG
        </p>
        <p className="mt-3 text-xs text-white/40">
          Plusieurs fichiers acceptés · taille conseillée &lt; 10 MB par document
        </p>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,image/png,image/jpeg,image/jpg"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>

      {files.length > 0 ? (
        <div className="mt-4 space-y-3">
          {files.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-white/80">
                  <FileText className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">{item.file.name}</p>
                  <p className="text-xs text-white/45">{formatBytes(item.file.size)}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove(item.id);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/65 transition hover:border-red-300/30 hover:bg-red-400/10 hover:text-red-200"
                aria-label={`Supprimer ${item.file.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function DevisForm({prefill}: {prefill?: DevisInitialValues} = {}) {
  const [step, setStep] = useState(1);
  // Pré-remplissage depuis le simulateur (paramètres déjà validés côté serveur).
  const [values, setValues] = useState<FormValues>(() => ({...initialValues, ...prefill}));
  const [files, setFiles] = useState<UploadItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const completion = useMemo(() => (step / steps.length) * 100, [step]);

  // Funnel analytics: record each step reached (step 1 = page visit).
  useEffect(() => {
    if (step > 1) track("devis_step", {step});
  }, [step]);

  const fileCountByCategory = useMemo(() => {
    return files.reduce<Record<FileCategory, number>>(
      (acc, item) => {
        acc[item.category] += 1;
        return acc;
      },
      {
        identity: 0,
        address: 0,
        income: 0,
        tax: 0,
        bank: 0,
        savings: 0,
        loans: 0,
        project: 0,
      },
    );
  }, [files]);

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({...prev, [key]: value}));
  }

  function addFiles(category: FileCategory, incoming: FileList | File[]) {
    const array = Array.from(incoming);

    const nextItems = array.map((file) => ({
      id: `${category}-${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      category,
    }));

    setFiles((prev) => [...prev, ...nextItems]);
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((item) => item.id !== id));
  }

  function validateCurrentStep() {
    if (step === 1) {
      if (!values.projectType || !values.budget || !values.propertyFound) {
        setErrorMessage("Merci de compléter les informations essentielles de votre projet.");
        return false;
      }
    }

    if (step === 2) {
      if (
        !values.professionalStatus ||
        !values.monthlyIncome ||
        !values.monthlyCharges ||
        !values.borrowersCount
      ) {
        setErrorMessage("Merci de compléter votre situation financière avant de continuer.");
        return false;
      }
    }

    if (step === 4) {
      if (!values.fullName || !values.email || !values.phone) {
        setErrorMessage("Merci de renseigner votre nom, email et téléphone.");
        return false;
      }
    }

    if (step === 5) {
      if (!values.acceptPrivacy) {
        setErrorMessage("Veuillez accepter le traitement de vos données pour envoyer la demande.");
        return false;
      }
    }

    setErrorMessage("");
    return true;
  }

  function nextStep() {
    if (!validateCurrentStep()) return;
    setStep((prev) => Math.min(prev + 1, steps.length));
  }

  function previousStep() {
    setErrorMessage("");
    setStep((prev) => Math.max(prev - 1, 1));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateCurrentStep()) return;

    setSubmitting(true);
    setErrorMessage("");

    try {
      const formData = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        formData.append(key, String(value));
      });

      // Provenance : UTM et passage par le simulateur, lus dans l’URL actuelle
      // (rien n’est stocké sur l’appareil).
      const params = new URLSearchParams(window.location.search);
      Object.entries(readUtm(params)).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });
      if (params.get("from") === "simulateur") formData.append("from", "simulateur");

      files.forEach((item) => {
        formData.append("files", item.file);
        formData.append("fileCategories", item.category);
      });

      const response = await fetch("/api/devis", {
        method: "POST",
        body: formData,
      });

      const raw = await response.text();
      const data = raw ? (JSON.parse(raw) as {message?: string}) : {};

      if (!response.ok) {
        throw new Error(data.message || "Impossible d’envoyer votre demande.");
      }

      track("devis_submit", {
        project_type: values.projectType || null,
        files: files.length,
      });
      setSuccess(true);
      setValues(initialValues);
      setFiles([]);
      setStep(1);

      if (typeof window !== "undefined") {
        window.scrollTo({top: 0, behavior: "smooth"});

        if ("vibrate" in navigator) {
          navigator.vibrate?.(30);
        }
      }
    } catch (error) {
      track("devis_error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue lors de l’envoi de votre dossier.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const currentStepTitle = steps[step - 1]?.title;

  return (
    <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[#0b0b0b] shadow-[0_20px_100px_rgba(0,0,0,0.32)]">
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute left-[-10%] top-[-20%] h-[360px] w-[360px] rounded-full bg-orange-400/20 blur-3xl" />
        <div className="animate-float-slower absolute left-1/3 top-1/2 h-[260px] w-[260px] rounded-full bg-rose-500/10 blur-3xl" />
        <div className="animate-float-slower absolute bottom-[-20%] right-[-8%] h-[320px] w-[320px] rounded-full bg-amber-300/15 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_45%)]" />
      </div>

      <div className="relative grid gap-8 p-5 md:p-8 xl:grid-cols-[1.35fr_0.95fr] xl:p-10">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm md:p-7">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                className="flex min-h-[540px] flex-col items-center justify-center text-center"
              >
                <div className="relative">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/30" />
                  <motion.div
                    initial={{scale: 0, rotate: -45}}
                    animate={{scale: 1, rotate: 0}}
                    transition={{type: "spring", stiffness: 220, damping: 14}}
                    className="relative rounded-full border border-emerald-300/30 bg-emerald-400/20 p-5 text-emerald-200 shadow-[0_0_50px_rgba(52,211,153,0.35)]"
                  >
                    <CheckCircle2 className="h-10 w-10" />
                  </motion.div>
                </div>

                <h3 className="mt-6 text-2xl font-semibold text-white md:text-3xl">
                  Votre demande a bien été envoyée
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-7 text-white/65 md:text-[15px]">
                  Nous avons bien reçu votre dossier. Un conseiller France Courtier vous
                  contactera rapidement pour vous proposer une première analyse personnalisée.
                </p>

                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Déposer une nouvelle demande
                  <ChevronRight className="h-4 w-4" />
                </button>
              </motion.div>
            ) : (
              <motion.form
                key={step}
                initial={{opacity: 0, x: 28}}
                animate={{opacity: 1, x: 0}}
                exit={{opacity: 0, x: -28}}
                transition={{duration: 0.35, ease: [0.22, 1, 0.36, 1]}}
                onSubmit={handleSubmit}
                className="min-h-[540px]"
              >
                <div className="mb-6">
                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-orange-100/75">
                    Étape {step}
                  </p>
                  <h3 className="text-gradient-animated mt-2 inline-block text-2xl font-semibold">{currentStepTitle}</h3>
                </div>

                {step === 1 ? (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-white">
                        Type de projet
                      </label>
                      <div className="grid gap-3 md:grid-cols-2">
                        {[
                          {
                            value: "achat-residence-principale",
                            label: "Achat résidence principale",
                          },
                          {
                            value: "investissement-locatif",
                            label: "Investissement locatif",
                          },
                          {value: "rachat-credit", label: "Rachat de crédit"},
                          {value: "assurance-emprunteur", label: "Assurance emprunteur"},
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              updateField("projectType", option.value as FormValues["projectType"])
                            }
                            className={cn(
                              "rounded-[22px] border p-4 text-left transition",
                              values.projectType === option.value
                                ? "border-amber-400/60 bg-gradient-to-br from-amber-400/20 to-orange-500/10 shadow-[0_0_30px_rgba(251,146,60,0.18)]"
                                : "border-white/10 bg-white/[0.03] hover:-translate-y-0.5 hover:bg-white/[0.08]",
                            )}
                          >
                            <p className="text-sm font-medium text-white">{option.label}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white">
                        Budget estimé (€)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={values.budget}
                        onChange={(e) => updateField("budget", e.target.value)}
                        placeholder="Ex. 280000"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white">
                        Apport disponible (€)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={values.downPayment}
                        onChange={(e) => updateField("downPayment", e.target.value)}
                        placeholder="Ex. 20000"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-white">
                        Bien trouvé ?
                      </label>
                      <div className="grid grid-cols-2 gap-3 md:max-w-sm">
                        {["oui", "non"].map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() =>
                              updateField("propertyFound", option as FormValues["propertyFound"])
                            }
                            className={cn(
                              "rounded-2xl border px-4 py-3 text-sm font-medium capitalize transition",
                              values.propertyFound === option
                                ? "border-amber-400/60 bg-gradient-to-br from-amber-400/20 to-orange-500/10 text-white shadow-[0_0_30px_rgba(251,146,60,0.18)]"
                                : "border-white/10 bg-white/[0.03] text-white/70 hover:-translate-y-0.5 hover:bg-white/[0.08]",
                            )}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-white">
                        Statut professionnel
                      </label>
                      <div className="grid gap-3 md:grid-cols-2">
                        {[
                          {value: "salarie", label: "Salarié"},
                          {value: "independant", label: "Indépendant"},
                          {value: "fonctionnaire", label: "Fonctionnaire"},
                          {value: "retraite", label: "Retraité"},
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              updateField(
                                "professionalStatus",
                                option.value as FormValues["professionalStatus"],
                              )
                            }
                            className={cn(
                              "rounded-[22px] border p-4 text-left transition",
                              values.professionalStatus === option.value
                                ? "border-amber-400/60 bg-gradient-to-br from-amber-400/20 to-orange-500/10 shadow-[0_0_30px_rgba(251,146,60,0.18)]"
                                : "border-white/10 bg-white/[0.03] hover:-translate-y-0.5 hover:bg-white/[0.08]",
                            )}
                          >
                            <p className="text-sm font-medium text-white">{option.label}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white">
                        Revenus mensuels nets (€)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={values.monthlyIncome}
                        onChange={(e) => updateField("monthlyIncome", e.target.value)}
                        placeholder="Ex. 3200"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white">
                        Charges mensuelles (€)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={values.monthlyCharges}
                        onChange={(e) => updateField("monthlyCharges", e.target.value)}
                        placeholder="Ex. 450"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white">
                        Nombre d’emprunteurs
                      </label>
                      <select
                        value={values.borrowersCount}
                        onChange={(e) => updateField("borrowersCount", e.target.value)}
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      >
                        <option value="1">1 emprunteur</option>
                        <option value="2">2 emprunteurs</option>
                        <option value="3">3 emprunteurs</option>
                      </select>
                    </div>

                    <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                      <p className="text-sm font-medium text-white">
                        Documents à prévoir selon votre profil
                      </p>
                      <p className="mt-2 text-sm leading-6 text-white/55">
                        {values.professionalStatus === "salarie" &&
                          "3 derniers bulletins de salaire, contrat de travail et dernier avis d’imposition."}
                        {values.professionalStatus === "independant" &&
                          "Bilans, avis d’imposition, Kbis/SIREN et justificatifs d’activité."}
                        {values.professionalStatus === "fonctionnaire" &&
                          "3 derniers bulletins de salaire et dernier avis d’imposition."}
                        {values.professionalStatus === "retraite" &&
                          "Justificatifs de pension et dernier avis d’imposition."}
                        {!values.professionalStatus &&
                          "Sélectionnez votre statut pour afficher la liste recommandée."}
                      </p>
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div className="space-y-5">
                    <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                      <p className="text-sm font-medium text-white">Ajoutez vos documents</p>
                      <p className="mt-2 text-sm leading-6 text-white/55">
                        Vous pouvez transmettre votre dossier maintenant ou compléter certains
                        documents plus tard. Chaque fichier ajouté accélère l’étude.
                      </p>
                    </div>

                    <div className="grid gap-5 xl:grid-cols-2">
                      {uploadSections.map((section) => (
                        <UploadCard
                          key={section.key}
                          section={section}
                          files={files.filter((item) => item.category === section.key)}
                          onFilesAdded={addFiles}
                          onRemove={removeFile}
                        />
                      ))}
                    </div>

                    <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                      <p className="text-sm font-medium text-white">Résumé des documents</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {uploadSections.map((section) => (
                          <div
                            key={section.key}
                            className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
                          >
                            <p className="text-xs uppercase tracking-[0.16em] text-white/40">
                              {section.title}
                            </p>
                            <p className="mt-1 text-sm font-medium text-white">
                              {fileCountByCategory[section.key]} fichier
                              {fileCountByCategory[section.key] > 1 ? "s" : ""}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {step === 4 ? (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-white">
                        Nom complet
                      </label>
                      <input
                        type="text"
                        value={values.fullName}
                        onChange={(e) => updateField("fullName", e.target.value)}
                        placeholder="Votre nom et prénom"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-medium text-white">
                        Téléphone
                      </label>
                      <input
                        type="tel"
                        value={values.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        placeholder="06 00 00 00 00"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-white">Email</label>
                      <input
                        type="email"
                        value={values.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="vous@email.com"
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-white">
                        Moment préféré pour être contacté
                      </label>
                      <div className="grid gap-3 md:grid-cols-3">
                        {[
                          {value: "matin", label: "Matin"},
                          {value: "apres-midi", label: "Après-midi"},
                          {value: "soir", label: "Soir"},
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              updateField(
                                "preferredContactTime",
                                option.value as FormValues["preferredContactTime"],
                              )
                            }
                            className={cn(
                              "rounded-2xl border px-4 py-3 text-sm font-medium transition",
                              values.preferredContactTime === option.value
                                ? "border-amber-400/60 bg-gradient-to-br from-amber-400/20 to-orange-500/10 text-white shadow-[0_0_30px_rgba(251,146,60,0.18)]"
                                : "border-white/10 bg-white/[0.03] text-white/70 hover:-translate-y-0.5 hover:bg-white/[0.08]",
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label
                        htmlFor="devis-lead-source"
                        className="mb-2 block text-sm font-medium text-white"
                      >
                        Comment nous avez-vous connus ?{" "}
                        <span className="font-normal text-white/50">(facultatif)</span>
                      </label>
                      <select
                        id="devis-lead-source"
                        value={values.leadSource}
                        onChange={(e) =>
                          updateField("leadSource", e.target.value as FormValues["leadSource"])
                        }
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10 [&>option]:bg-neutral-900"
                      >
                        <option value="">Choisir une réponse</option>
                        {LEAD_SOURCES.map((source) => (
                          <option key={source.value} value={source.value}>
                            {source.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-white">
                        Message complémentaire
                      </label>
                      <textarea
                        rows={5}
                        value={values.message}
                        onChange={(e) => updateField("message", e.target.value)}
                        placeholder="Ajoutez ici toute précision utile sur votre projet."
                        className="w-full rounded-[24px] border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-white/30 focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/10"
                      />
                    </div>
                  </div>
                ) : null}

                {step === 5 ? (
                  <div className="space-y-5">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                        <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                          Projet
                        </p>
                        <p className="mt-2 text-sm font-medium text-white">
                          {values.projectType
                            ? values.projectType.replaceAll("-", " ")
                            : "Non renseigné"}
                        </p>
                        <p className="mt-2 text-sm text-white/55">
                          Budget : {values.budget || "—"} € · Apport :{" "}
                          {values.downPayment || "—"} €
                        </p>
                      </div>

                      <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                        <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                          Situation
                        </p>
                        <p className="mt-2 text-sm font-medium text-white">
                          {values.professionalStatus
                            ? values.professionalStatus
                            : "Non renseigné"}
                        </p>
                        <p className="mt-2 text-sm text-white/55">
                          Revenus : {values.monthlyIncome || "—"} € · Charges :{" "}
                          {values.monthlyCharges || "—"} €
                        </p>
                      </div>

                      <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                        <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                          Contact
                        </p>
                        <p className="mt-2 text-sm font-medium text-white">
                          {values.fullName || "Non renseigné"}
                        </p>
                        <p className="mt-2 text-sm text-white/55">
                          {values.email || "—"} · {values.phone || "—"}
                        </p>
                      </div>

                      <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                        <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                          Documents
                        </p>
                        <p className="mt-2 text-sm font-medium text-white">
                          {files.length} fichier{files.length > 1 ? "s" : ""} ajouté
                          {files.length > 1 ? "s" : ""}
                        </p>
                        <p className="mt-2 text-sm text-white/55">
                          Vous pouvez envoyer votre dossier maintenant.
                        </p>
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 rounded-[24px] border border-white/10 bg-black/20 p-4">
                      <input
                        type="checkbox"
                        checked={values.acceptPrivacy}
                        onChange={(e) => updateField("acceptPrivacy", e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-white/20 bg-transparent"
                      />
                      <span className="text-sm leading-6 text-white/65">
                        J’accepte que mes données soient utilisées uniquement dans le cadre de ma
                        demande d’étude gratuite.
                      </span>
                    </label>
                  </div>
                ) : null}

                {errorMessage ? (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-300/20 bg-red-400/10 px-4 py-3 text-sm text-red-100">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{errorMessage}</p>
                  </div>
                ) : null}

                <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/35">
                    <ShieldCheck className="h-4 w-4" />
                    Dossier confidentiel et sécurisé
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={previousStep}
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white transition hover:bg-white/[0.08]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Retour
                      </button>
                    ) : null}

                    {step < steps.length ? (
                      <button
                        type="button"
                        onClick={nextStep}
                        className="btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#f59e0b,#fb923c,#fcd34d)] px-6 py-3 text-sm font-semibold text-black shadow-[0_10px_35px_rgba(251,146,60,0.35)] transition hover:-translate-y-0.5"
                      >
                        Continuer
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#f59e0b,#fb923c,#fcd34d)] px-6 py-3 text-sm font-semibold text-black shadow-[0_10px_35px_rgba(251,146,60,0.35)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Envoi en cours...
                          </>
                        ) : (
                          <>
                            Envoyer mon dossier
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <aside className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm xl:sticky xl:top-24 xl:self-start">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-400/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-orange-100">
            <Sparkles className="h-3.5 w-3.5" />
            Étude gratuite
          </div>

          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white md:text-3xl">
            Préparez votre dossier en quelques minutes
          </h2>

          <p className="mt-3 text-sm leading-7 text-white/65 md:text-[15px]">
            Plus votre dossier est complet, plus notre analyse sera rapide, précise et
            personnalisée.
          </p>

          <div className="mt-6 overflow-hidden rounded-full bg-white/10">
            <div
              className="btn-shine h-2 rounded-full bg-[linear-gradient(90deg,#f59e0b,#fdba74,#fde68a)] transition-all duration-300"
              style={{width: `${completion}%`}}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-white/40">
            <span>Progression</span>
            <span>{Math.round(completion)}%</span>
          </div>

          <div className="mt-8 space-y-3">
            {steps.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === step;
              const isDone = item.id < step;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border px-4 py-3 transition",
                    isActive
                      ? "border-orange-200/40 bg-white/[0.08] shadow-[0_0_30px_rgba(251,146,60,0.18)]"
                      : "border-white/8 bg-white/[0.03]",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border",
                      isDone
                        ? "border-emerald-300/20 bg-emerald-400/15 text-emerald-200"
                        : isActive
                          ? "animate-pulse border-orange-300/30 bg-orange-400/25 text-orange-100"
                          : "border-white/10 bg-white/5 text-white/55",
                    )}
                  >
                    {isDone ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="text-xs text-white/45">Étape {item.id}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 grid gap-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-center gap-2 text-white">
                <Lock className="h-4 w-4 text-orange-200" />
                <p className="text-sm font-medium">Transmission sécurisée</p>
              </div>
              <p className="mt-2 text-sm leading-6 text-white/55">
                Vos documents sont utilisés uniquement dans le cadre de l’étude de votre
                demande.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-center gap-2 text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-200" />
                <p className="text-sm font-medium">Documents reçus</p>
              </div>
              <p className="mt-2 text-sm leading-6 text-white/55">
                {files.length} fichier{files.length > 1 ? "s" : ""} ajouté
                {files.length > 1 ? "s" : ""} à votre dossier.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}