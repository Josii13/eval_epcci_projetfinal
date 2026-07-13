import { useEffect, useMemo, useState } from 'react';
import { Input, Button, Spin, Result, App, ConfigProvider, theme as antdTheme } from 'antd';
import {
  ArrowLeftOutlined, ArrowRightOutlined, CheckOutlined, LockOutlined,
  ReadOutlined, SoundOutlined, SmileOutlined, ScheduleOutlined, MessageOutlined, AppstoreOutlined,
} from '@ant-design/icons';
import { useParams } from 'react-router-dom';
import { publicApi } from '../../api/resources.js';
import { moyenneColor } from '../../utils/constants.js';
import Logo from '../../components/Logo.jsx';

const OPTIONS = [
  { valeur: 4, label: 'Excellent', emoji: '🤩', color: '#3f9c35' },
  { valeur: 3, label: 'Bon', emoji: '🙂', color: '#b02648' },
  { valeur: 2, label: 'Moyen', emoji: '😐', color: '#ef8218' },
  { valeur: 1, label: 'Insuffisant', emoji: '😕', color: '#ef4444' },
];

// Icone par categorie de critere
const CAT_ICON = {
  Pedagogie: <ReadOutlined />,
  Communication: <SoundOutlined />,
  Comportement: <SmileOutlined />,
  Organisation: <ScheduleOutlined />,
};
const catIcon = (cat) => CAT_ICON[cat] || <AppstoreOutlined />;

// Page publique : toujours en theme clair. On reinitialise explicitement TOUS les
// tokens de surface car ils sont sinon herites (et fusionnes) du provider sombre parent.
const LIGHT_THEME = {
  algorithm: antdTheme.defaultAlgorithm,
  token: {
    colorPrimary: '#8a1c30',
    colorInfo: '#8a1c30',
    colorLink: '#8a1c30',
    borderRadius: 12,
    colorBgLayout: '#f6f6f7',
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    colorBorder: '#e7e7e9',
    colorBorderSecondary: '#f0f0f2',
    colorText: '#1c1c20',
    colorTextSecondary: '#65656f',
    colorTextTertiary: '#80808a',
  },
  components: {
    Button: { defaultBg: '#ffffff', defaultColor: '#42424a', defaultBorderColor: '#d9d9de' },
    Input: { colorBgContainer: '#ffffff' },
  },
};

export default function EvaluationPage() {
  return (
    <ConfigProvider theme={LIGHT_THEME}>
      <EvaluationInner />
    </ConfigProvider>
  );
}

function EvaluationInner() {
  const { token } = useParams();
  const { message } = App.useApp();

  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [form, setForm] = useState(null);
  const [notes, setNotes] = useState({});
  const [commentaire, setCommentaire] = useState('');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const res = await publicApi.getFormulaire(token);
        setForm(res.data);
      } catch (err) {
        setErreur(err.response?.data?.message || 'Lien invalide ou évaluation fermée');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  // Regroupe les criteres par categorie -> une etape par categorie + une etape finale
  const groupes = useMemo(() => {
    if (!form?.criteres) return [];
    const map = new Map();
    form.criteres.forEach((c) => {
      const cat = c.categorie || 'Autres';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(c);
    });
    return Array.from(map.entries()).map(([categorie, criteres]) => ({ categorie, criteres }));
  }, [form]);

  const steps = useMemo(
    () => [
      ...groupes.map((g) => ({ type: 'categorie', ...g })),
      { type: 'final', categorie: 'Commentaire' },
    ],
    [groupes]
  );

  const total = form?.criteres?.length || 0;
  const remplis = Object.keys(notes).length;
  const pct = total ? Math.round((remplis / total) * 100) : 0;

  const setNote = (id, v) => setNotes((p) => ({ ...p, [id]: v }));

  const currentStep = steps[step];
  const stepComplete = useMemo(() => {
    if (!currentStep || currentStep.type === 'final') return true;
    return currentStep.criteres.every((c) => notes[c._id]);
  }, [currentStep, notes]);

  const next = () => {
    if (!stepComplete) {
      message.warning('Merci de répondre à tous les critères de cette étape');
      return;
    }
    setStep((s) => Math.min(s + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const prev = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (remplis < total) {
      message.warning('Certains critères ne sont pas notés');
      return;
    }
    if (form?.accesParCode && !code.trim()) {
      message.warning("Veuillez saisir votre code d'accès");
      return;
    }
    setSubmitting(true);
    try {
      await publicApi.soumettre(token, {
        notes: Object.entries(notes).map(([critere, valeur]) => ({ critere, valeur })),
        commentaire,
        code: form?.accesParCode ? code.trim().toUpperCase() : undefined,
      });
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      message.error(err.response?.data?.message || "Erreur lors de l'envoi");
    } finally {
      setSubmitting(false);
    }
  };

  const initials = useMemo(() => {
    if (!form?.enseignant) return '?';
    return `${form.enseignant.nom?.[0] || ''}${form.enseignant.prenoms?.[0] || ''}`.toUpperCase();
  }, [form]);

  const moyenneGlobale = useMemo(() => {
    const vals = Object.values(notes);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  }, [notes]);

  if (loading) return <div className="grid min-h-screen place-items-center bg-ink-50"><Spin size="large" /></div>;

  if (erreur) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink-50 p-4">
        <div className="w-full max-w-md rounded-4xl bg-white p-8 shadow-card">
          <Result status="warning" title="Évaluation indisponible" subTitle={erreur} />
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="relative grid min-h-screen place-items-center overflow-hidden bg-brand-gradient p-4">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-white/5" />
        <div className="relative w-full max-w-md rounded-[2rem] bg-white p-10 text-center shadow-2xl animate-fade-up">
          <div className="mx-auto mb-6 grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-ci-green to-green-400 text-5xl text-white shadow-lg animate-pop">
            <CheckOutlined />
          </div>
          <h1 className="mb-3 font-display text-2xl font-extrabold text-ink-900">Merci pour votre évaluation !</h1>
          <p className="leading-relaxed text-ink-500">
            Votre réponse a été enregistrée de manière <b className="text-ink-700">totalement anonyme</b>.
            Elle contribue à améliorer la qualité de l'enseignement à l'EPCCI.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-ink-400">
            <LockOutlined /> Aucune donnée personnelle n'a été collectée
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50 pb-28">
      {/* En-tete collant */}
      <header className="sticky top-0 z-20 border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="flex h-1 w-full">
          <span className="flex-1 bg-ci-orange" />
          <span className="flex-1 bg-brand-600" />
          <span className="flex-1 bg-ci-green" />
        </div>
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Logo height={32} />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3 py-1 text-[11px] font-semibold text-ink-500">
            <LockOutlined /> Évaluation anonyme
          </span>
        </div>
        <div className="h-1 w-full bg-ink-100">
          <div className="h-full bg-gradient-to-r from-brand-700 to-brand-400 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        {/* Carte enseignant — heros degrade */}
        <section className="relative mt-6 overflow-hidden rounded-[1.75rem] bg-brand-gradient p-6 text-white shadow-glow">
          <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-12 left-10 h-28 w-28 rounded-full bg-white/5" />
          <div className="relative flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-xl font-extrabold text-brand-700 shadow-lg">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/70">
                Évaluation du cours
              </div>
              <h2 className="truncate font-display text-xl font-extrabold">
                {form.enseignant?.nom} {form.enseignant?.prenoms}
              </h2>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                  {form.matiere?.code} · {form.matiere?.libelle}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs backdrop-blur">
                  {form.classe?.filiere} — {form.classe?.niveau}
                </span>
              </div>
            </div>
          </div>
          <div className="relative mt-4 flex items-center gap-2 border-t border-white/15 pt-3 text-xs text-white/80">
            <LockOutlined /> Votre avis est confidentiel — notez chaque critère en toute honnêteté.
          </div>
        </section>

        {/* Indicateur d'etapes */}
        <nav className="mt-6 flex items-center">
          {steps.map((s, i) => {
            const active = i === step;
            const doneStep = i < step;
            return (
              <div key={s.categorie} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center">
                  <div
                    className={[
                      'grid h-10 w-10 place-items-center rounded-full text-base transition-all duration-300',
                      active ? 'bg-brand-gradient text-white shadow-lg ring-4 ring-brand-100' : '',
                      doneStep ? 'bg-ci-green text-white' : '',
                      !active && !doneStep ? 'bg-white text-ink-300 ring-1 ring-ink-200' : '',
                    ].join(' ')}
                  >
                    {doneStep ? <CheckOutlined /> : s.type === 'final' ? <MessageOutlined /> : catIcon(s.categorie)}
                  </div>
                  <span className={`mt-1.5 hidden max-w-[80px] truncate text-[11px] font-medium sm:block ${active ? 'text-brand-700' : 'text-ink-400'}`}>
                    {s.categorie}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className="mx-1 h-1 flex-1 overflow-hidden rounded-full bg-ink-200">
                    <div className={`h-full rounded-full bg-ci-green transition-all duration-500 ${i < step ? 'w-full' : 'w-0'}`} />
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Contenu de l'etape */}
        <div key={step} className="mt-6 animate-fade-up">
          {currentStep?.type === 'categorie' ? (
            <>
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-gradient text-lg text-white shadow-glow">
                  {catIcon(currentStep.categorie)}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-ink-900">{currentStep.categorie}</h3>
                  <p className="text-xs text-ink-400">
                    Étape {step + 1} sur {steps.length} · {currentStep.criteres.length} critère(s)
                  </p>
                </div>
              </div>

              {currentStep.criteres.map((critere, idx) => {
                const answered = notes[critere._id];
                return (
                  <div
                    key={critere._id}
                    className={`mb-3 rounded-[1.25rem] border bg-white p-4 shadow-soft transition-all ${answered ? 'border-green-200' : 'border-ink-100'}`}
                  >
                    <div className="mb-3 flex items-start gap-3">
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white transition-colors ${answered ? 'bg-ci-green' : 'bg-brand-700'}`}>
                        {answered ? <CheckOutlined /> : idx + 1}
                      </span>
                      <span className="font-semibold leading-snug text-ink-800">{critere.libelle}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {OPTIONS.map((o) => {
                        const on = notes[critere._id] === o.valeur;
                        return (
                          <button
                            type="button"
                            key={o.valeur}
                            onClick={() => setNote(critere._id, o.valeur)}
                            className={[
                              'group flex cursor-pointer appearance-none flex-col items-center gap-1.5 rounded-2xl border-2 py-3.5 transition-all duration-200',
                              on ? '-translate-y-1 font-bold shadow-lg' : 'border-ink-100 bg-ink-50/40 text-ink-400 hover:-translate-y-0.5 hover:border-ink-200',
                            ].join(' ')}
                            style={on ? { borderColor: o.color, background: `${o.color}14`, color: o.color } : undefined}
                          >
                            <span className="text-3xl leading-none transition-transform group-hover:scale-110">{o.emoji}</span>
                            <span className="text-xs">{o.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <>
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-gradient text-lg text-white shadow-glow">
                  <MessageOutlined />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-ink-900">Commentaire & validation</h3>
                  <p className="text-xs text-ink-400">Dernière étape — vérifiez votre évaluation</p>
                </div>
              </div>

              {/* Code d'acces individuel */}
              {form?.accesParCode && (
                <div className="mb-4 rounded-[1.25rem] border-2 border-brand-200 bg-white p-5 shadow-soft">
                  <label className="mb-1 block font-semibold text-ink-800">
                    Code d'accès <span className="text-red-500">*</span>
                  </label>
                  <p className="mb-2 text-xs text-ink-400">
                    Saisissez le code personnel qui vous a été remis en classe (obligatoire).
                  </p>
                  <Input
                    size="large"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Ex. A7K9QP"
                    maxLength={12}
                    className="!text-center !text-lg !font-bold !tracking-[0.3em]"
                  />
                </div>
              )}

              {/* Score global */}
              <div className="mb-4 flex items-center gap-5 rounded-[1.25rem] bg-white p-5 shadow-soft">
                <div
                  className="grid h-20 w-20 shrink-0 place-items-center rounded-full text-white shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${moyenneColor(moyenneGlobale)}, ${moyenneColor(moyenneGlobale)}cc)` }}
                >
                  <div className="text-center leading-none">
                    <div className="font-display text-2xl font-extrabold">{moyenneGlobale.toFixed(1)}</div>
                    <div className="text-[10px] text-white/80">/ 4</div>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink-800">Note moyenne attribuée</div>
                  <div className="mt-1 text-xs text-ink-400">
                    {remplis}/{total} critères notés sur l'ensemble des catégories
                  </div>
                </div>
              </div>

              {/* Recapitulatif par categorie */}
              <div className="mb-4 rounded-[1.25rem] bg-white p-5 shadow-soft">
                <div className="mb-3 text-sm font-semibold text-ink-700">Récapitulatif par catégorie</div>
                <div className="space-y-3">
                  {groupes.map((g) => {
                    const moy = g.criteres.reduce((sum, c) => sum + (notes[c._id] || 0), 0) / g.criteres.length;
                    return (
                      <div key={g.categorie}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-ink-600">{catIcon(g.categorie)} {g.categorie}</span>
                          <span className="font-bold" style={{ color: moyenneColor(moy) }}>{moy.toFixed(1)} / 4</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(moy / 4) * 100}%`, background: moyenneColor(moy) }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[1.25rem] bg-white p-5 shadow-soft">
                <label className="mb-2 block font-semibold text-ink-800">
                  Un commentaire ? <span className="font-normal text-ink-400">(facultatif)</span>
                </label>
                <Input.TextArea
                  rows={4}
                  maxLength={1000}
                  showCount
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  placeholder="Vos suggestions pour améliorer le cours..."
                />
              </div>
            </>
          )}
        </div>
      </main>

      {/* Barre de navigation fixe */}
      <div className="fixed bottom-0 left-0 z-20 w-full border-t border-ink-100 bg-white/90 backdrop-blur">
        <div className="h-1 w-full bg-ink-100">
          <div className="h-full bg-gradient-to-r from-brand-700 to-brand-400 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <Button size="large" icon={<ArrowLeftOutlined />} onClick={prev} disabled={step === 0} className="!rounded-full">
            Précédent
          </Button>
          <span className="hidden text-xs font-medium text-ink-400 sm:block">{remplis}/{total} notés</span>
          {currentStep?.type === 'final' ? (
            <Button
              type="primary" size="large" icon={<CheckOutlined />}
              loading={submitting} onClick={handleSubmit} className="!rounded-full !font-semibold"
            >
              Valider l'évaluation
            </Button>
          ) : (
            <Button type="primary" size="large" onClick={next} className="!rounded-full !font-semibold">
              Suivant <ArrowRightOutlined />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
