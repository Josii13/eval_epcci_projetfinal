import { useEffect, useMemo, useState } from 'react';
import { Spin, App, Empty, Table, Tag, Progress, Button, Segmented, Tooltip } from 'antd';
import {
  RiseOutlined, FallOutlined, MinusOutlined, WarningOutlined,
  AimOutlined, SolutionOutlined, TeamOutlined, AlertOutlined,
} from '@ant-design/icons';
import { analyticsApi } from '../../api/resources.js';
import { moyenneColor, risqueColor, DECISIONS } from '../../utils/constants.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import Panel from '../../components/ui/Panel.jsx';
import EnseignantDetailDrawer from './EnseignantDetailDrawer.jsx';

const TrendIcon = ({ t }) => {
  if (t === 'HAUSSE') return <RiseOutlined className="text-ci-green" />;
  if (t === 'BAISSE') return <FallOutlined className="text-red-400" />;
  return <MinusOutlined className="text-faint" />;
};

export default function AnalyticsPage() {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(true);
  const [synthese, setSynthese] = useState(null);
  const [board, setBoard] = useState([]);
  const [filtre, setFiltre] = useState('TOUS');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await analyticsApi.decision();
        setSynthese(res.data.synthese);
        setBoard(res.data.board);
      } catch (err) {
        message.error(err.response?.data?.message || 'Erreur de chargement des analyses');
      } finally {
        setLoading(false);
      }
    })();
  }, [message]);

  const filtered = useMemo(() => {
    if (filtre === 'TOUS') return board;
    if (filtre === 'PRIORITAIRES') return board.filter((b) => ['ALERTE', 'ACCOMPAGNEMENT'].includes(b.categorie));
    if (filtre === 'BAISSE') return board.filter((b) => b.tendance === 'BAISSE');
    return board.filter((b) => b.categorie === filtre);
  }, [board, filtre]);

  if (loading) return <div className="grid min-h-[400px] place-items-center"><Spin size="large" /></div>;

  const columns = [
    {
      title: 'Enseignant',
      fixed: 'left',
      render: (r) => (
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-2xs font-bold text-white">
            {`${r.nom?.[0] || ''}${r.prenoms?.[0] || ''}`.toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-content">{r.nom} {r.prenoms}</div>
            <div className="truncate text-2xs text-faint">{r.specialite}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Moyenne', width: 110, align: 'center',
      sorter: (a, b) => a.moyenne - b.moyenne,
      render: (r) => <span className="font-display text-base font-bold" style={{ color: moyenneColor(r.moyenne) }}>{r.moyenne}<span className="text-2xs font-normal text-faint">/4</span></span>,
    },
    {
      title: 'Tendance', width: 110, align: 'center',
      render: (r) => (
        <Tooltip title={`Pente ${r.penteTendance > 0 ? '+' : ''}${r.penteTendance}/an`}>
          <span className="inline-flex items-center gap-1 text-sm"><TrendIcon t={r.tendance} /></span>
        </Tooltip>
      ),
    },
    {
      title: (
        <Tooltip title="Projection de la note à la prochaine campagne (régression linéaire)">
          <span>Prévision <AimOutlined className="text-faint" /></span>
        </Tooltip>
      ),
      width: 110, align: 'center',
      render: (r) => (
        r.timeline.length < 2
          ? <span className="text-2xs text-faint">n/a</span>
          : <span className="font-semibold" style={{ color: moyenneColor(r.prevision) }}>{r.prevision}/4</span>
      ),
    },
    {
      title: 'Participation', width: 130,
      render: (r) => <Progress percent={r.participation} size="small" strokeColor={r.participation < 50 ? '#faad14' : '#52c41a'} />,
    },
    {
      title: (
        <Tooltip title="Score de risque (note, tendance, participation, fiabilité)"><span>Risque</span></Tooltip>
      ),
      width: 110, align: 'center',
      sorter: (a, b) => a.risque - b.risque,
      defaultSortOrder: 'descend',
      render: (r) => (
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: risqueColor(r.risque) }} />
          <b style={{ color: risqueColor(r.risque) }}>{r.risque}</b>
        </span>
      ),
    },
    {
      title: 'Décision', width: 150,
      filters: Object.entries(DECISIONS).map(([k, v]) => ({ text: v.label, value: k })),
      onFilter: (v, r) => r.categorie === v,
      render: (r) => {
        const d = DECISIONS[r.categorie];
        return (
          <span className="flex items-center gap-1.5">
            <Tag color={d.tag} className="!m-0 !font-semibold">{d.label}</Tag>
            {!r.fiable && <Tooltip title="Fiabilité limitée : peu d'avis"><WarningOutlined className="text-ci-orange" /></Tooltip>}
          </span>
        );
      },
    },
    {
      title: '', width: 100, fixed: 'right',
      render: (r) => (
        <Button size="small" type="primary" ghost icon={<SolutionOutlined />} onClick={() => setSelected(r._id)} className="!rounded-full">
          Fiche
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        kicker="Évaluation / Aide à la décision"
        title="Analytics & décisions"
        subtitle="Système d'aide à la décision : tendance, prévision et recommandations par enseignant"
        icon={<AimOutlined />}
      />

      {/* Synthese */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard delay={0} icon={<TeamOutlined />} title="Enseignants analysés" value={synthese.total} tint="bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300" />
        <StatCard delay={60} icon={<AlertOutlined />} title="Cas prioritaires" value={synthese.alerte + synthese.accompagnement} hint="alerte + accompagnement" tint="bg-red-50 text-red-500 dark:bg-red-500/15 dark:text-red-400" />
        <StatCard delay={120} icon={<FallOutlined />} title="En baisse" value={synthese.enBaisse} hint={`${synthese.enHausse} en hausse`} tint="bg-orange-50 text-ci-orange dark:bg-orange-500/15 dark:text-orange-400" />
        <StatCard delay={180} icon={<WarningOutlined />} title="Risque moyen" value={`${synthese.risqueMoyen}/100`} tint="bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-200" />
      </div>

      {/* Repartition des decisions */}
      <Panel title="Répartition des décisions" className="mt-5">
        <div className="flex flex-wrap gap-3">
          {Object.entries(DECISIONS).map(([k, v]) => {
            const count = synthese[k.toLowerCase()] || 0;
            const pct = synthese.total ? Math.round((count / synthese.total) * 100) : 0;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setFiltre(filtre === k ? 'TOUS' : k)}
                className={`flex-1 min-w-[150px] cursor-pointer appearance-none rounded-2xl border bg-transparent p-4 text-left transition-all ${filtre === k ? 'border-transparent ring-2' : 'border-line hover:bg-surface-2'}`}
                style={filtre === k ? { boxShadow: `inset 0 0 0 2px ${v.color}` } : undefined}
              >
                <div className="flex items-center justify-between">
                  <span className="h-3 w-3 rounded-full" style={{ background: v.color }} />
                  <span className="font-display text-2xl font-extrabold text-content">{count}</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-content">{v.label}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: v.color }} />
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      {/* Tableau de decision */}
      <Panel
        title="Tableau d'aide à la décision"
        className="mt-5"
        extra={
          <Segmented
            size="small"
            value={filtre}
            onChange={setFiltre}
            options={[
              { label: 'Tous', value: 'TOUS' },
              { label: 'Prioritaires', value: 'PRIORITAIRES' },
              { label: 'En baisse', value: 'BAISSE' },
            ]}
          />
        }
      >
        {filtered.length === 0 ? (
          <Empty description="Aucun enseignant dans cette catégorie" />
        ) : (
          <Table
            rowKey="_id"
            columns={columns}
            dataSource={filtered}
            pagination={false}
            scroll={{ x: 'max-content' }}
            onRow={(r) => ({ onClick: () => setSelected(r._id), style: { cursor: 'pointer' } })}
          />
        )}
      </Panel>

      <p className="mt-4 px-1 text-2xs leading-relaxed text-faint">
        Méthode : la prévision est une projection par régression linéaire sur l'historique annuel (≥ 2 années requises).
        Le score de risque et la recommandation résultent de règles transparentes combinant la note moyenne, la tendance,
        le taux de participation et le volume d'avis. Ces indicateurs sont une aide à la décision — la décision finale reste humaine.
      </p>

      <EnseignantDetailDrawer
        open={!!selected}
        enseignantId={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
