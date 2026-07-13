/**
 * En-tete de page unifie : kicker (fil d'Ariane), titre display, sous-titre et zone d'actions.
 */
export default function PageHeader({ kicker, title, subtitle, actions, icon }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-4">
        {icon && (
          <span className="icon-chip h-12 w-12 shrink-0 bg-brand-gradient text-xl text-white shadow-glow">
            {icon}
          </span>
        )}
        <div className="min-w-0">
          {kicker && <div className="kicker mb-1">{kicker}</div>}
          <h1 className="font-display text-2xl font-extrabold leading-tight text-content sm:text-3xl">
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
