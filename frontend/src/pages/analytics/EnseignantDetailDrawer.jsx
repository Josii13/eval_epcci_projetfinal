import { useEffect, useState } from 'react';
import { Drawer, Spin, Empty, Tag, Progress, App, Button } from 'antd';
import {
  RiseOutlined, FallOutlined, MinusOutlined, BulbOutlined, AimOutlined, LineChartOutlined, FilePdfOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts';
import { analyticsApi } from '../../api/resources.js';
import { moyenneColor, risqueColor, DECISIONS } from '../../utils/constants.js';
import { exportFicheEnseignantPDF } from '../../utils/export.js';

const tooltipStyle = {
  borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
  background: '#1d1f28', color: '#ececf1',
};
const axisColor = '#9a9ba8';

const TrendPill = ({ tendance, pente }) => {
  const map = {
    HAUSSE: { icon: <RiseOutlined />, color: 'text-ci-green', bg: 'bg-green-500/15', label: 'En hausse' },
    BAISSE: { icon: <FallOutlined />, color: 'text-red-400', bg: 'bg-red-500/15', label: 'En baisse' },
    STABLE: { icon: <MinusOutlined />, color: 'text-muted', bg: 'bg-surface-2', label: 'Stable' },
  };
  const t = map[tendance] || map.STABLE;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${t.bg} ${t.color}`}>
      {t.icon} {t.label} {pente ? `(${pente > 0 ? '+' : ''}${pente}/an)` : ''}
    </span>
  );
};

export default function EnseignantDetailDrawer({ open, enseignantId, onClose }) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!open || !enseignantId) return;
    setLoading(true);
    setData(null);
    (async () => {
      try {
        const res = await analyticsApi.enseignant(enseignantId);
        setData(res.data);
      } catch (err) {
        message.error(err.response?.data?.message || 'Erreur de chargement de la fiche');
      } finally {
        setLoading(false);
      }
    })();
  }, [open, enseignantId, message]);

  const deco = data ? DECISIONS[data.categorie] : null;

  // Courbe : points reels + point de prevision (relie par une ligne pointillee)
  const trendData = data ? [
    ...data.timeline.map((t) => ({ label: t.annee, reel: t.moyenne })),
    { label: 'Prévision', prevision: data.prevision },
  ] : [];
  if (data && data.timeline.length > 0) {
    // relie le dernier point reel au segment de prevision
    trendData[data.timeline.length - 1].prevision = data.timeline[data.timeline.length - 1].moyenne;
  }

  const radarData = (data?.parCategorie || []).map((c) => ({ categorie: c.categorie, moyenne: c.moyenne }));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={640}
      title={data ? `${data.enseignant.nom} ${data.enseignant.prenoms}` : 'Fiche enseignant'}
      styles={{ body: { padding: 20 } }}
      extra={data && (
        <Button size="small" icon={<FilePdfOutlined />} onClick={() => exportFicheEnseignantPDF(data, dayjs().format('DD/MM/YYYY HH:mm'))} className="!rounded-full">
          PDF
        </Button>
      )}
    >
      {loading ? (
        <div className="grid min-h-[300px] place-items-center"><Spin size="large" /></div>
      ) : !data ? (
        <Empty description="Aucune donnée" />
      ) : (
        <div className="space-y-5">
          {/* Bandeau decision */}
          <div className="rounded-4xl border border-line p-5" style={{ background: `${deco.color}14` }}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-2xs font-semibold uppercase tracking-wide text-faint">Recommandation</div>
                <div className="mt-1 flex items-center gap-2">
                  <Tag color={deco.tag} className="!m-0 !text-sm !font-bold">{deco.label}</Tag>
                  <TrendPill tendance={data.tendance} pente={data.penteTendance} />
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xs text-faint">Risque</div>
                <div className="font-display text-2xl font-extrabold" style={{ color: risqueColor(data.risque) }}>
                  {data.risque}
                </div>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5">
              {data.actions.map((a) => (
                <li key={a} className="flex items-start gap-2 text-sm text-muted">
                  <BulbOutlined className="mt-0.5 shrink-0" style={{ color: deco.color }} /> {a}
                </li>
              ))}
            </ul>
          </div>

          {/* Chiffres cles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Moyenne', value: `${data.moyenneGlobale}/4`, color: moyenneColor(data.moyenneGlobale) },
              { label: 'Prévision', value: data.previsionFiable ? `${data.prevision}/4` : 'n/a', color: moyenneColor(data.prevision), icon: <AimOutlined /> },
              { label: 'Participation', value: `${data.participation}%` },
              { label: 'Avis reçus', value: data.nombreReponses },
            ].map((k) => (
              <div key={k.label} className="card-flat p-3 text-center">
                <div className="text-2xs text-faint">{k.label}</div>
                <div className="font-display text-lg font-bold" style={{ color: k.color || 'var(--content)' }}>{k.value}</div>
              </div>
            ))}
          </div>

          {/* Tendance + prevision */}
          <div className="card-flat p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-content">
              <LineChartOutlined className="text-brand-400" /> Évolution & prévision
            </div>
            {data.timeline.length < 2 ? (
              <div className="rounded-2xl bg-surface-2 p-4 text-sm text-muted">
                Historique insuffisant (une seule année) — la prévision nécessite au moins 2 années évaluées.
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={trendData} margin={{ top: 8, right: 12, bottom: 4, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262832" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 4]} tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <ReferenceLine y={2.5} stroke="#faad14" strokeDasharray="4 4" strokeOpacity={0.5} />
                    <Line type="monotone" dataKey="reel" name="Moyenne" stroke="#8a1c30" strokeWidth={3} dot={{ r: 4, fill: '#cd3f5e' }} connectNulls />
                    <Line type="monotone" dataKey="prevision" name="Prévision" stroke="#e06b84" strokeWidth={2.5} strokeDasharray="6 5" dot={{ r: 4 }} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
                <div className="mt-1 text-2xs text-faint">
                  Projection par régression linéaire · fiabilité R² = {data.r2 ?? '—'}
                </div>
              </>
            )}
          </div>

          {/* Radar par categorie */}
          {radarData.length >= 3 && (
            <div className="card-flat p-4">
              <div className="mb-1 text-sm font-bold text-content">Profil par catégorie</div>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="#2a2c37" />
                  <PolarAngleAxis dataKey="categorie" tick={{ fontSize: 11, fill: axisColor }} />
                  <PolarRadiusAxis domain={[0, 4]} tick={{ fontSize: 9, fill: axisColor }} axisLine={false} />
                  <Radar dataKey="moyenne" stroke="#8a1c30" fill="#8a1c30" fillOpacity={0.45} />
                  <Tooltip contentStyle={tooltipStyle} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Detail par critere */}
          <div className="card-flat p-4">
            <div className="mb-3 text-sm font-bold text-content">Détail par critère</div>
            <div className="space-y-3">
              {data.parCritere.map((c) => (
                <div key={c.libelle}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-muted">{c.libelle}</span>
                    <span className="shrink-0 font-bold" style={{ color: moyenneColor(c.moyenne) }}>{c.moyenne}/4</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full" style={{ width: `${(c.moyenne / 4) * 100}%`, background: moyenneColor(c.moyenne) }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Par matiere */}
          {data.parMatiere.length > 0 && (
            <div className="card-flat p-4">
              <div className="mb-3 text-sm font-bold text-content">Par matière</div>
              <div className="flex flex-wrap gap-2">
                {data.parMatiere.map((m) => (
                  <span key={m.code} className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">
                    {m.code} · <b style={{ color: moyenneColor(m.moyenne) }}>{m.moyenne}/4</b>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
