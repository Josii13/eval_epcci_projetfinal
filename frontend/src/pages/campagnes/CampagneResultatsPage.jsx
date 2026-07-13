import { useEffect, useState } from 'react';
import { Spin, App, Empty, Button, Tag, Dropdown } from 'antd';
import {
  ArrowLeftOutlined, FilePdfOutlined, FileExcelOutlined, DownloadOutlined,
  StarOutlined, TeamOutlined, RiseOutlined, MessageOutlined, UserOutlined,
  BookOutlined, ApartmentOutlined, CalendarOutlined, BarChartOutlined, PieChartOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import dayjs from 'dayjs';
import { statsApi } from '../../api/resources.js';
import { moyenneColor, APPRECIATIONS, appreciationLabel, STATUT_CAMPAGNE } from '../../utils/constants.js';
import { exportCampagnePDF, exportToExcel } from '../../utils/export.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Panel from '../../components/ui/Panel.jsx';

/* Jauge circulaire pour le taux de participation */
function Gauge({ percent, color }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(percent, 100) / 100) * c;
  return (
    <div className="relative grid h-36 w-36 place-items-center">
      <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={r} fill="none" strokeWidth="12" className="stroke-surface-2" />
        <circle
          cx="64" cy="64" r={r} fill="none" strokeWidth="12" strokeLinecap="round"
          stroke={color} strokeDasharray={c} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-2xl font-extrabold text-content">{percent}%</div>
        <div className="text-2xs font-medium text-faint">participation</div>
      </div>
    </div>
  );
}

/* Tronque les longs libelles de critere sur l'axe (texte complet au survol) */
const tronquer = (s, n = 38) => (s && s.length > n ? `${s.slice(0, n - 1)}…` : s);
function CritereTick({ x, y, payload, fill }) {
  return (
    <text x={x} y={y} dy={4} textAnchor="end" fontSize={11} fill={fill}>
      <title>{payload?.value}</title>
      {tronquer(payload?.value)}
    </text>
  );
}

const InfoRow = ({ icon, label, children }) => (
  <div className="flex items-center gap-3">
    <span className="icon-chip h-9 w-9 shrink-0 bg-surface-2 text-muted">{icon}</span>
    <div className="min-w-0">
      <div className="text-2xs font-medium uppercase tracking-wide text-faint">{label}</div>
      <div className="truncate text-sm font-semibold text-content">{children}</div>
    </div>
  </div>
);

export default function CampagneResultatsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { dark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [res, setRes] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await statsApi.campagne(id);
        setRes(r.data);
      } catch (err) {
        message.error(err.response?.data?.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, message]);

  if (loading) return <div className="grid min-h-[400px] place-items-center"><Spin size="large" /></div>;
  if (!res) return <div className="card p-10"><Empty description="Résultats introuvables" /></div>;

  const { campagne, moyenneGlobale, nombreReponses, tauxParticipation, parCritere, repartition, commentaires } = res;

  const handleExportPDF = () => exportCampagnePDF(res, dayjs().format('DD/MM/YYYY HH:mm'));
  const handleExportExcel = () => {
    const rows = parCritere.map((c) => ({ Critere: c.libelle, 'Moyenne /4': c.moyenne }));
    rows.push({});
    repartition.forEach((r) => rows.push({ Critere: `${appreciationLabel(r._id)} (appreciations)`, 'Moyenne /4': r.nombre }));
    exportToExcel(rows, 'Resultats', `resultats-${campagne.matiere?.code || 'campagne'}`);
  };
  const exportMenu = {
    items: [
      { key: 'pdf', icon: <FilePdfOutlined />, label: 'Exporter en PDF' },
      { key: 'excel', icon: <FileExcelOutlined />, label: 'Exporter en Excel' },
    ],
    onClick: ({ key }) => (key === 'pdf' ? handleExportPDF() : handleExportExcel()),
  };

  const pieData = APPRECIATIONS.map((a) => ({
    name: a.label,
    value: repartition.find((r) => r._id === a.valeur)?.nombre || 0,
    color: a.color,
  })).filter((d) => d.value > 0);
  const critereData = parCritere.map((c) => ({ nom: c.libelle, moyenne: c.moyenne }));

  const axisColor = dark ? '#9a9ba8' : '#80808a';
  const gridColor = dark ? '#262832' : '#eee';
  const statut = STATUT_CAMPAGNE[campagne.statut];
  const globalColor = moyenneColor(moyenneGlobale);

  return (
    <div>
      <PageHeader
        kicker="Campagnes / Résultats"
        title={campagne.matiere?.libelle || 'Résultats de la campagne'}
        subtitle={`${campagne.enseignant?.nom} ${campagne.enseignant?.prenoms} · ${campagne.classe?.filiere} ${campagne.classe?.niveau}`}
        actions={
          <>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/campagnes')} className="!rounded-full">
              Retour
            </Button>
            <Dropdown menu={exportMenu} disabled={nombreReponses === 0}>
              <Button type="primary" icon={<DownloadOutlined />} className="!rounded-full">Exporter</Button>
            </Dropdown>
          </>
        }
      />

      {/* Bandeau info campagne */}
      <div className="card-flat mb-5 grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <InfoRow icon={<UserOutlined />} label="Enseignant">{campagne.enseignant?.nom} {campagne.enseignant?.prenoms}</InfoRow>
        <InfoRow icon={<BookOutlined />} label="Matière">{campagne.matiere?.code} · {campagne.matiere?.libelle}</InfoRow>
        <InfoRow icon={<ApartmentOutlined />} label="Classe">{campagne.classe?.filiere} {campagne.classe?.niveau}</InfoRow>
        <InfoRow icon={<CalendarOutlined />} label={campagne.anneeAcademique?.libelle || 'Statut'}>
          <Tag color={statut?.color} className="!m-0">{statut?.label}</Tag>
          <span className="ml-1 text-faint">· {dayjs(campagne.dateEvaluation).format('DD/MM/YYYY')}</span>
        </InfoRow>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Moyenne globale mise en avant */}
        <div className="relative overflow-hidden rounded-4xl bg-brand-gradient p-6 text-white shadow-stat animate-fade-up">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative flex items-center gap-2 text-sm text-white/80">
            <StarOutlined /> Moyenne globale
          </div>
          <div className="relative mt-2 font-display text-5xl font-extrabold">
            {moyenneGlobale}<span className="text-xl font-normal text-white/70"> / 4</span>
          </div>
          <div className="relative mt-4 text-sm text-white/80">{appreciationLabel(Math.round(moyenneGlobale))}</div>
        </div>

        <StatCard delay={60} icon={<TeamOutlined />} title="Réponses reçues" value={nombreReponses} hint="évaluations anonymes" tint="bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300" />

        {/* Jauge participation */}
        <div className="card flex items-center gap-4 p-5 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <Gauge percent={tauxParticipation} color={globalColor} />
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-muted">
              <RiseOutlined /> Taux de participation
            </div>
            <div className="mt-1 text-2xs text-faint">
              part des étudiants ayant répondu
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-5">
        <Panel title="Moyenne par critère" icon={<BarChartOutlined />} className="lg:col-span-3">
          {critereData.length === 0 ? <Empty description="Aucune donnée" /> : (
            <ResponsiveContainer width="100%" height={Math.max(300, critereData.length * 40)}>
              <BarChart layout="vertical" data={critereData} margin={{ top: 4, bottom: 4, left: 4, right: 28 }} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                <XAxis type="number" domain={[0, 4]} tick={{ fontSize: 12, fill: axisColor }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category" dataKey="nom" width={260} interval={0}
                  tick={<CritereTick fill={axisColor} />} axisLine={false} tickLine={false}
                />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.18)', background: dark ? '#1e2029' : '#fff', color: dark ? '#ececf1' : '#1c1c20' }} />
                <Bar dataKey="moyenne" radius={[0, 8, 8, 0]} maxBarSize={22}>
                  {critereData.map((d) => <Cell key={d.nom} fill={moyenneColor(d.moyenne)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Panel>

        <Panel title="Répartition des appréciations" icon={<PieChartOutlined />} className="lg:col-span-2">
          {pieData.length === 0 ? <Empty description="Aucune donnée" /> : (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={54} outerRadius={96} paddingAngle={3}>
                  {pieData.map((d) => <Cell key={d.name} fill={d.color} stroke="none" />)}
                </Pie>
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: axisColor }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.18)', background: dark ? '#1e2029' : '#fff', color: dark ? '#ececf1' : '#1c1c20' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Panel>
      </div>

      {/* Commentaires */}
      <Panel
        title="Commentaires des étudiants"
        icon={<MessageOutlined />}
        extra={<span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-muted">{commentaires.length}</span>}
        className="mt-5"
      >
        {commentaires.length === 0 ? (
          <Empty description="Aucun commentaire" />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {commentaires.map((c, i) => (
              <div key={i} className="rounded-2xl border border-line bg-surface-2/60 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{ background: moyenneColor(c.moyenneReponse) }}
                  >
                    {c.moyenneReponse}/4 · {appreciationLabel(Math.round(c.moyenneReponse))}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-muted">“{c.commentaire}”</p>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
