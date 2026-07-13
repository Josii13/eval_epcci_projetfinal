import { Tag } from 'antd';
import {
  LoginOutlined, CalendarOutlined, DashboardOutlined, DatabaseOutlined,
  ProfileOutlined, MobileOutlined, BarChartOutlined, AimOutlined, BulbOutlined,
  InfoCircleOutlined, SafetyCertificateOutlined,
} from '@ant-design/icons';
import PageHeader from '../../components/ui/PageHeader.jsx';

/* ---- petits blocs de presentation ---- */
const Steps = ({ items }) => (
  <ol className="mt-2 space-y-2">
    {items.map((t, i) => (
      <li key={i} className="flex gap-3 text-sm leading-relaxed text-muted">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-gradient text-2xs font-bold text-white">{i + 1}</span>
        <span>{t}</span>
      </li>
    ))}
  </ol>
);

const Bullets = ({ items }) => (
  <ul className="mt-2 space-y-1.5">
    {items.map((t, i) => (
      <li key={i} className="flex gap-2 text-sm leading-relaxed text-muted">
        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

const Callout = ({ children, tone = 'info' }) => {
  const tones = {
    info: { icon: <InfoCircleOutlined />, cls: 'border-brand-500/40 bg-brand-900/20 text-brand-200' },
    tip: { icon: <BulbOutlined />, cls: 'border-ci-green/40 bg-green-500/10 text-green-300' },
    warn: { icon: <SafetyCertificateOutlined />, cls: 'border-ci-orange/40 bg-orange-500/10 text-orange-300' },
  };
  const t = tones[tone] || tones.info;
  return (
    <div className={`mt-3 flex items-start gap-2.5 rounded-2xl border p-3 text-sm ${t.cls}`}>
      <span className="mt-0.5 shrink-0">{t.icon}</span>
      <div>{children}</div>
    </div>
  );
};

const SECTIONS = [
  {
    id: 'connexion',
    icon: <LoginOutlined />,
    title: '1. Connexion & rôles',
    render: () => (
      <>
        <p className="text-sm text-muted">
          Ouvrez la plateforme, saisissez votre <b className="text-content">email</b> et votre
          {' '}<b className="text-content">mot de passe</b>, puis cliquez sur <b className="text-content">Se connecter</b>.
        </p>
        <div className="mt-3 overflow-hidden rounded-2xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface-2 text-muted">
              <tr><th className="p-2.5 text-left font-semibold">Rôle</th><th className="p-2.5 text-left font-semibold">Accès</th></tr>
            </thead>
            <tbody className="text-muted">
              <tr className="border-t border-line"><td className="p-2.5"><Tag color="red">Administrateur</Tag></td><td className="p-2.5">Toutes les fonctions (référentiels, campagnes, décisions).</td></tr>
              <tr className="border-t border-line"><td className="p-2.5"><Tag color="blue">Responsable</Tag></td><td className="p-2.5">Consultation : tableau de bord, campagnes, résultats, analytics.</td></tr>
            </tbody>
          </table>
        </div>
        <Callout tone="tip">Vous pouvez basculer votre déconnexion via le menu en haut à droite (avatar).</Callout>
      </>
    ),
  },
  {
    id: 'annee',
    icon: <CalendarOutlined />,
    title: "2. Le sélecteur d'année académique",
    render: () => (
      <>
        <p className="text-sm text-muted">
          En haut à droite, le <b className="text-content">sélecteur d'année</b> pilote toute l'application :
          le tableau de bord et les statistiques s'affichent pour l'année choisie.
        </p>
        <Bullets items={[
          'Changez d\'année pour consulter tout l\'historique de cette période.',
          'L\'année marquée « active » est sélectionnée par défaut à la connexion.',
          'Les nouvelles campagnes sont rattachées à l\'année sélectionnée.',
        ]} />
      </>
    ),
  },
  {
    id: 'dashboard',
    icon: <DashboardOutlined />,
    title: '3. Tableau de bord',
    render: () => (
      <>
        <p className="text-sm text-muted">Vue d'ensemble de la qualité de l'enseignement pour l'année sélectionnée :</p>
        <Bullets items={[
          '4 indicateurs clés : évaluations, enseignants et matières évalués, réponses collectées.',
          'Moyenne générale (jauge) et graphique des moyennes par enseignant.',
          'Répartition des enseignants par niveau de performance (donut).',
          'Classements Top 5 et « À accompagner », et moyenne par matière.',
        ]} />
        <Callout>Le bouton <b>Exporter (Excel)</b> télécharge les statistiques enseignants.</Callout>
      </>
    ),
  },
  {
    id: 'referentiels',
    icon: <DatabaseOutlined />,
    title: '4. Référentiels (Administrateur)',
    render: () => (
      <>
        <p className="text-sm text-muted">Menu <b className="text-content">Référentiels</b> — gestion des données de base :</p>
        <Bullets items={[
          'Enseignants : nom, prénoms, email, téléphone, spécialité.',
          'Matières : code, libellé, volume horaire.',
          'Classes : filière, niveau, effectif (sert au taux de participation).',
          'Critères : libellé, catégorie (Pédagogie, Communication, Comportement, Organisation), poids et ordre.',
        ]} />
        <p className="mt-3 text-sm text-muted">
          Chaque page permet d'<b className="text-content">ajouter</b>, <b className="text-content">modifier</b> (crayon),
          <b className="text-content"> supprimer</b> (corbeille) et <b className="text-content">rechercher</b>.
        </p>
      </>
    ),
  },
  {
    id: 'annees-crud',
    icon: <CalendarOutlined />,
    title: '5. Années académiques (Administrateur)',
    render: () => (
      <>
        <p className="text-sm text-muted"><i>Référentiels → Années académiques.</i></p>
        <Steps items={[
          'Cliquez sur Ajouter, saisissez le libellé (ex. 2025-2026) et la période (début → fin).',
          'Activez le commutateur « Année active » pour définir l\'année en cours.',
          'Enregistrez : cette année devient l\'année par défaut de la plateforme.',
        ]} />
        <Callout tone="warn">Une seule année devrait être « active » à la fois : c'est celle proposée par défaut aux nouvelles campagnes.</Callout>
      </>
    ),
  },
  {
    id: 'campagnes',
    icon: <ProfileOutlined />,
    title: "6. Campagnes d'évaluation",
    render: () => (
      <>
        <p className="text-sm text-muted"><i>Menu Campagnes.</i> Les campagnes sont regroupées par année académique (sections repliables).</p>
        <div className="mt-3 font-semibold text-content">Créer</div>
        <Steps items={[
          'Cliquez sur Nouvelle campagne.',
          'Choisissez l\'année, l\'enseignant, la matière, la classe, la date et les critères.',
          'Enregistrez : la campagne est créée en statut Brouillon.',
        ]} />
        <div className="mt-3 font-semibold text-content">Activer & partager</div>
        <Bullets items={[
          'Icône ▶ : la campagne passe Active, un lien + QR code sont générés.',
          'Copiez le lien ou affichez le QR code (bouton Lien) à partager aux étudiants.',
        ]} />
        <div className="mt-3 font-semibold text-content">Suivre & clôturer</div>
        <Bullets items={[
          'La colonne Participation indique les réponses reçues / attendues.',
          'Icône ■ : clôture la campagne (plus aucune réponse acceptée).',
        ]} />
      </>
    ),
  },
  {
    id: 'etudiant',
    icon: <MobileOutlined />,
    title: '7. Participation étudiante',
    render: () => (
      <>
        <p className="text-sm text-muted">L'étudiant ouvre le lien reçu (ou scanne le QR code). <b className="text-content">Aucun compte requis.</b></p>
        <Steps items={[
          'Il vérifie l\'enseignant, la matière et la classe.',
          'Pour chaque critère : Excellent (4), Bon (3), Moyen (2) ou Insuffisant (1).',
          'Il peut laisser un commentaire facultatif, puis Valider.',
        ]} />
        <Callout tone="tip">L'évaluation est <b>totalement anonyme</b> et un même appareil ne peut voter qu'une seule fois.</Callout>
      </>
    ),
  },
  {
    id: 'resultats',
    icon: <BarChartOutlined />,
    title: "8. Résultats d'une campagne",
    render: () => (
      <>
        <p className="text-sm text-muted"><i>Campagnes → icône graphique d'une campagne active ou clôturée.</i></p>
        <Bullets items={[
          'Moyenne globale et jauge de taux de participation.',
          'Moyenne par critère et répartition des appréciations (donut).',
          'Commentaires laissés par les étudiants.',
          'Export PDF ou Excel via le bouton Exporter.',
        ]} />
      </>
    ),
  },
  {
    id: 'analytics',
    icon: <AimOutlined />,
    title: '9. Analytics & décisions (SIAD)',
    render: () => (
      <>
        <p className="text-sm text-muted">
          <i>Évaluation → Analytics & décisions.</i> Un système d'aide à la décision qui synthétise la performance
          de chaque enseignant sur l'ensemble de son historique.
        </p>
        <Bullets items={[
          'Tendance : évolution de la note d\'une année à l\'autre (hausse / stable / baisse).',
          'Prévision : projection de la note à la prochaine campagne (régression linéaire, ≥ 2 années requises).',
          'Score de risque 0–100 : combine note, tendance, participation et fiabilité.',
          'Recommandation : Excellence, Maintien, Surveillance, Accompagnement ou Alerte, avec actions suggérées.',
        ]} />
        <p className="mt-3 text-sm text-muted">Cliquez sur <b className="text-content">Fiche</b> pour ouvrir le détail d'un enseignant (courbe de tendance + prévision, radar par catégorie, détail par critère et par matière).</p>
        <Callout tone="warn">
          Ces indicateurs sont une <b>aide</b> à la décision : la décision finale reste humaine et doit tenir
          compte du contexte de chaque enseignant.
        </Callout>
      </>
    ),
  },
];

export default function ManuelPage() {
  return (
    <div>
      <PageHeader
        kicker="Aide"
        title="Manuel d'utilisation"
        subtitle="Prise en main de la plateforme d'évaluation des enseignants"
        icon={<BulbOutlined />}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_1fr]">
        {/* Sommaire */}
        <aside className="hidden lg:block">
          <div className="card-flat sticky top-24 p-4">
            <div className="mb-2 kicker">Sommaire</div>
            <nav className="space-y-1">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-content"
                >
                  <span className="text-brand-400">{s.icon}</span>
                  <span className="truncate">{s.title}</span>
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* Contenu */}
        <div className="space-y-5">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="card scroll-mt-24 p-6">
              <div className="mb-3 flex items-center gap-3">
                <span className="icon-chip h-10 w-10 bg-brand-gradient text-white shadow-glow">{s.icon}</span>
                <h2 className="font-display text-lg font-bold text-content">{s.title}</h2>
              </div>
              {s.render()}
            </section>
          ))}

          <div className="card-flat p-5 text-center text-sm text-muted">
            Une question non couverte ici ? Contactez l'administrateur de la plateforme.
          </div>
        </div>
      </div>
    </div>
  );
}
