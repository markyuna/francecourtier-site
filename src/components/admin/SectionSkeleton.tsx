// src/components/admin/SectionSkeleton.tsx

/** Placeholder shown instantly while a tab's data loads. */
export default function SectionSkeleton({tiles = 4}: {tiles?: number}) {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 md:px-8 md:py-10" aria-busy="true" aria-label="Chargement">
      <div className="h-8 w-64 rounded-xl bg-neutral-200/80" />
      <div className="mt-3 h-4 w-96 max-w-full rounded-lg bg-neutral-200/60" />
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({length: tiles}, (_, i) => (
          <div key={i} className="h-28 rounded-3xl border border-neutral-200 bg-white" />
        ))}
      </div>
      <div className="mt-4 h-80 rounded-[28px] border border-neutral-200 bg-white" />
    </div>
  );
}
