import { useEffect, useState } from 'react';
import { Spin, App, Empty, Button, Space } from 'antd';
import {
  TeamOutlined, ProfileOutlined, BookOutlined, FileDoneOutlined,
  TrophyOutlined, FallOutlined, FileExcelOutlined, BarChartOutlined, PieChartOutlined, FilePdfOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  PieChart, Pie,
} from 'recharts';
import { statsApi } from '../../api/resources.js';
import { moyenneColor, APPRECIATIONS, appreciationLabel } from '../../utils/constants.js';
import { exportToExcel, exportBilanAnnuelPDF } from '../../utils/export.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAnnee } from '../../context/AnneeContext.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Panel from '../../components/ui/Panel.jsx';

/* Anneau de score (moyenne /4) affiche sur la carte heros */
function RadialScore({ moyenne }) {
  const pct = Math.min((moyenne / 4) * 100, 100);
  const r = 66;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative grid h-44 w-44 place-items-center">
      <svg className="h-44 w-44 -rotate-90" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" strokeWidth="12" stroke="rgba(255,255,255,0.18)" />
        <circle
          cx="80" cy="80" r={r} fill="none" strokeWidth="12" strokeLinecap="round"
          stroke="#ffffff" strokeDasharray={c} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute text-center text-white">
        <div className="font-display text-4xl font-extrabold leading-none">{moyenne}</div>
        <div className="text-xs text-white/70">sur 4</div>
      </div>
    </div>
  );
}

/* Ligne de classement (initiales + nom + barre + score) */
function RankRow({ rank, item, tone }) {
  const initials = `${item.nom?.[0] || ''}${item.prenoms?.[0] || ''}`.toUpperCase();
  const color = moyenneColor(item.moyenne);
  const medal = ['bg-yellow-500/15 text-yellow-400', 'bg-white/10 text-ink-200', 'bg-orange-500/15 text-orange-400'];
  return (
    <div className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-surface-2">
      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-2xs font-bold ${tone === 'top' && rank <= 3 ? medal[rank - 1] : 'bg-surface-2 text-faint'}`}>
        {rank}
      </span>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-2xs font-bold text-white">
        {initials || '?'}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-content">{item.nom} {item.prenoms}</div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full" style={{ width: `${(item.moyenne / 4) * 100}%`, background: color }} />
        </div>
      </div>
      <span className="shrink-0 font-display text-sm font-bold" style={{ color }}>{item.moyenne}</span>
    </div>
  );
}

export default function DashboardPage() {
  const { message } = App.useApp();
  const { dark } = useTheme();
  const { anneeId, annee, loading: anneeLoading } = useAnnee();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [classement, setClassement] = useState({ meilleurs: [], moinsBien: [] });
  const [parMatiere, setParMatiere] = useState([]);
  const [parEnseignant, setParEnseignant] = useState([]);

  useEffect(() => {
    if (anneeLoading) return;
    setLoading(true);
    (async () => {
      try {
        const [d, c, m, e] = await Promise.all([
          statsApi.dashboard(anneeId), statsApi.classement(5, anneeId),
          statsApi.parMatiere(anneeId), statsApi.parEnseignant(anneeId),
        ]);
        setStats(d.data); setClassement(c.data); setParMatiere(m.data); setParEnseignant(e.data);
      } catch (err) {
        message.error(err.response?.data?.message || 'Erreur de chargement des statistiques');
      } finally {
        setLoading(false);
      }
    })();
  }, [message, anneeId, anneeLoading]);

  if (loading) return <div className="grid min-h-[400px] place-items-center"><Spin size="large" /></div>;

  const handleExport = () => {
    const rows = parEnseignant.map((e) => ({
      Nom: e.nom, Prenoms: e.prenoms, Specialite: e.specialite,
      'Moyenne /4': e.moyenne, 'Nb reponses': e.nombreReponses,
    }));
    exportToExcel(rows, 'Enseignants', 'statistiques-enseignants-epcci');
  };

  const handleExportPDF = () => {
    exportBilanAnnuelPDF(
      { annee: annee?.libelle, stats, classement, parMatiere, parEnseignant },
      dayjs().format('DD/MM/YYYY HH:mm')
    );
  };

  const chartData = parEnseignant.slice(0, 10).map((e) => ({ nom: e.nom, moyenne: e.moyenne }));
  const axisColor = dark ? '#9a9ba8' : '#80808a';
  const gridColor = dark ? '#262832' : '#eee';
  const tooltipStyle = {
    borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
    background: '#1d1f28', color: '#ececf1',
  };

  // Repartition des enseignants par niveau de performance (a partir des moyennes)
  const bucketOf = (m) => (m >= 3.5 ? 4 : m >= 2.5 ? 3 : m >= 1.5 ? 2 : 1);
  const perfData = APPRECIATIONS.map((a) => ({
    name: a.label, color: a.color,
    value: parEnseignant.filter((e) => bucketOf(e.moyenne) === a.valeur).length,
  })).filter((d) => d.value > 0);
  const totalNotes = parEnseignant.length;

  return (
    <div>
      <PageHeader
        kicker={`Accueil / Tableau de bord${annee ? ` · ${annee.libelle}` : ''}`}
        title="Tableau de bord"
        subtitle={annee ? `Année académique ${annee.libelle}${annee.active ? ' (en cours)' : ''}` : "Vue d'ensemble de la qualité de l'enseignement"}
        actions={
          <Space wrap>
            <Button size="large" icon={<FilePdfOutlined />} onClick={handleExportPDF} disabled={!stats} className="!rounded-full">
              Bilan annuel (PDF)
            </Button>
            <Button size="large" icon={<FileExcelOutlined />} onClick={handleExport} disabled={parEnseignant.length === 0} className="!rounded-full">
              Exporter (Excel)
            </Button>
          </Space>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard delay={0} icon={<FileDoneOutlined />} title="Évaluations réalisées" value={stats.totalEvaluations} hint="campagnes avec réponses" tint="bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300" />
        <StatCard delay={60} icon={<TeamOutlined />} title="Enseignants évalués" value={stats.totalEnseignantsEvalues} hint={`sur ${stats.totalEnseignants} actifs`} tint="bg-green-50 text-ci-green dark:bg-green-500/15 dark:text-green-400" />
        <StatCard delay={120} icon={<BookOutlined />} title="Matières évaluées" value={stats.totalMatieresEvaluees} hint={`sur ${stats.totalMatieres} actives`} tint="bg-orange-50 text-ci-orange dark:bg-orange-500/15 dark:text-orange-400" />
        <StatCard delay={180} icon={<ProfileOutlined />} title="Réponses collectées" value={stats.totalReponses} hint="avis étudiants anonymes" tint="bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-200" />
      </div>

      {/* Heros moyenne + graphique enseignants */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Carte heros */}
        <div className="relative overflow-hidden rounded-4xl bg-brand-gradient p-6 text-white shadow-stat animate-fade-up">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-white/5" />
          <div className="relative flex flex-col items-center text-center">
            <div className="self-start text-sm font-medium text-white/80">Moyenne générale</div>
            <div className="my-2">
              <RadialScore moyenne={stats.moyenneGlobale} />
            </div>
            <div className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold backdrop-blur">
              {appreciationLabel(Math.round(stats.moyenneGlobale))}
            </div>
            <div className="mt-4 flex w-full gap-2">
              <div className="h-1.5 flex-1 rounded-full bg-ci-orange" />
              <div className="h-1.5 flex-1 rounded-full bg-white/70" />
              <div className="h-1.5 flex-1 rounded-full bg-ci-green" />
            </div>
            <div className="mt-4 text-xs text-white/75">
              {stats.totalEnseignants} enseignants · {stats.totalMatieres} matières actives
            </div>
          </div>
        </div>

        {/* Graphique par enseignant */}
        <Panel title="Moyenne par enseignant" icon={<BarChartOutlined />} className="lg:col-span-2">
          {chartData.length === 0 ? <Empty description="Aucune donnée" /> : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 8, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="nom" tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 4]} tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={tooltipStyle} />
                <Bar dataKey="moyenne" radius={[8, 8, 0, 0]} maxBarSize={46}>
                  {chartData.map((d) => <Cell key={d.nom} fill={moyenneColor(d.moyenne)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Panel>
      </div>

      {/* Repartition + classements */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Panel title="Niveau des enseignants" icon={<PieChartOutlined />}>
          {perfData.length === 0 ? <Empty description="Aucune donnée" /> : (
            <>
              <div className="relative">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={perfData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={3} stroke="none">
                      {perfData.map((d) => <Cell key={d.name} fill={d.color} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <div className="font-display text-2xl font-extrabold text-content">{totalNotes}</div>
                    <div className="text-2xs text-faint">enseignants</div>
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {perfData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs text-muted">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                    {d.name} <b className="text-content">{d.value}</b>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><TrophyOutlined className="text-ci-green" /> Top 5 — Mieux évalués</span>}>
          {classement.meilleurs.length === 0 ? <Empty description="Aucune donnée" /> : (
            <div className="space-y-1">
              {classement.meilleurs.map((e, i) => <RankRow key={e._id} rank={i + 1} item={e} tone="top" />)}
            </div>
          )}
        </Panel>

        <Panel title={<span className="flex items-center gap-2"><FallOutlined className="text-brand-500" /> À accompagner</span>}>
          {classement.moinsBien.length === 0 ? <Empty description="Aucune donnée" /> : (
            <div className="space-y-1">
              {classement.moinsBien.map((e, i) => <RankRow key={e._id} rank={i + 1} item={e} tone="low" />)}
            </div>
          )}
        </Panel>
      </div>

      {/* Matieres pleine largeur */}
      <Panel title="Moyenne par matière" icon={<BookOutlined />} className="mt-5">
        {parMatiere.length === 0 ? <Empty description="Aucune donnée" /> : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
            {parMatiere.map((m) => (
              <div key={m.code}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="truncate text-muted"><b className="text-brand-500 dark:text-brand-300">{m.code}</b> {m.libelle}</span>
                  <span className="font-bold" style={{ color: moyenneColor(m.moyenne) }}>{m.moyenne}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(m.moyenne / 4) * 100}%`, background: moyenneColor(m.moyenne) }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
