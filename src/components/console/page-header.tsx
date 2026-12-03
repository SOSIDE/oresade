export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.024em] text-ink">{title}</h1>
        {description && <p className="mt-1 text-[15px] text-ink-2">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

/** Groupe de champs, à la manière des réglages iOS / macOS. */
export function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-1.5 px-1 text-[13px] font-semibold text-ink-2">{title}</h2>
      <div className="rounded-2xl bg-white p-5 md:p-6">
        {description && <p className="mb-4 text-[13px] text-ink-2">{description}</p>}
        <div className="space-y-4">{children}</div>
      </div>
    </section>
  )
}
