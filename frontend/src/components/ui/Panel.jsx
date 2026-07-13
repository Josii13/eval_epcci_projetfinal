/**
 * Panneau de contenu : titre, icone optionnelle a droite, corps.
 */
export default function Panel({ title, icon, extra, children, className = '', bodyClassName = '' }) {
  return (
    <div className={`card p-6 ${className}`}>
      {(title || icon || extra) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-content">{title}</h3>
          <div className="flex items-center gap-2">
            {extra}
            {icon && (
              <span className="icon-chip h-9 w-9 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                {icon}
              </span>
            )}
          </div>
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
