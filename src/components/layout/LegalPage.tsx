import Container from "@/components/layout/Container";

type LegalPageProps = {
  eyebrow: string;
  title: string;
  updatedAt: string;
  children: React.ReactNode;
};

export default function LegalPage({eyebrow, title, updatedAt, children}: LegalPageProps) {
  return (
    <section className="py-16 md:py-24">
      <Container className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-neutral-950 md:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-sm text-neutral-500">Dernière mise à jour : {updatedAt}</p>

        <div className="mt-12 flex flex-col gap-10">{children}</div>
      </Container>
    </section>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight text-neutral-950">{title}</h2>
      <div className="mt-4 flex flex-col gap-3 text-[15px] leading-relaxed text-neutral-600">
        {children}
      </div>
    </section>
  );
}

export function LegalField({label, value}: {label: string; value: string | null}) {
  return (
    <div className="flex flex-col gap-1 border-b border-black/5 py-3 sm:flex-row sm:gap-6">
      <dt className="shrink-0 font-medium text-neutral-950 sm:w-56">{label}</dt>
      <dd>
        {value ? (
          value
        ) : (
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-sm font-medium text-amber-800">
            À compléter
          </span>
        )}
      </dd>
    </div>
  );
}
