/**
 * Carte statistique : pastille d'icone, libelle, grande valeur et variation optionnelle.
 * `tint` = classes de fond/texte de la pastille (ex: 'bg-brand-50 text-brand-700').
 */
export default function StatCard({ icon, title, value, hint, tint = 'bg-brand-50 text-brand-700', delay = 0 }) {
  return (
    <div
      className="card group flex items-center gap-4 px-5 py-4 transition-transform duration-300 hover:-translate-y-1 animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={`icon-chip h-14 w-14 shrink-0 text-2xl transition-transform duration-300 group-hover:scale-105 ${tint}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-muted">{title}</div>
        <div className="font-display text-[26px] font-extrabold leading-tight text-content">{value}</div>
        {hint && <div className="text-2xs font-medium text-faint">{hint}</div>}
      </div>
    </div>
  );
}
