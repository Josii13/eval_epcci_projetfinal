import { useState } from 'react';
import { Form, Input, Button, App } from 'antd';
import {
  UserOutlined, LockOutlined, SafetyCertificateOutlined,
  BarChartOutlined, TeamOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from '../../components/Logo.jsx';

const features = [
  { icon: <TeamOutlined />, text: 'Gestion centralisée des enseignants et des classes' },
  { icon: <SafetyCertificateOutlined />, text: 'Évaluations anonymes et sécurisées' },
  { icon: <BarChartOutlined />, text: 'Tableaux de bord et statistiques en temps réel' },
];

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();

  if (!loading && isAuthenticated) {
    return <Navigate to={location.state?.from?.pathname || '/admin'} replace />;
  }

  const onFinish = async (values) => {
    setSubmitting(true);
    try {
      await login(values);
      message.success('Connexion réussie');
      navigate(location.state?.from?.pathname || '/admin', { replace: true });
    } catch (err) {
      const reseauKo = !err.response || err.code === 'ERR_NETWORK';
      message.error(
        err.response?.data?.message
        || (reseauKo
          ? 'Serveur injoignable — vérifiez que le backend est démarré (cd backend && npm run dev)'
          : 'Échec de la connexion')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-surface">
      {/* Panneau branding */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-brand-gradient p-14 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '46px 46px',
            maskImage: 'radial-gradient(circle at 30% 30%, #000, transparent 75%)',
          }}
        />
        {/* barre accent CI */}
        <div className="absolute top-0 left-0 h-1.5 w-full flex">
          <span className="flex-1 bg-ci-orange" />
          <span className="flex-1 bg-white/80" />
          <span className="flex-1 bg-ci-green" />
        </div>

        <div className="relative flex items-center gap-3">
          <Logo height={54} white />
          <div>
            <div className="text-xl font-extrabold tracking-wide">EPCCI</div>
            <div className="text-xs text-white/75">Chambre de Commerce et d'Industrie</div>
          </div>
        </div>

        <div className="relative max-w-md animate-fade-up">
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Plateforme d'évaluation des enseignants
          </h1>
          <p className="mt-4 text-base text-white/85">
            Digitalisez la collecte, l'analyse et le pilotage de la qualité de l'enseignement.
          </p>
          <ul className="mt-8 space-y-4">
            {features.map((f) => (
              <li key={f.text} className="flex items-center gap-3 text-[15px]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15 text-lg">
                  {f.icon}
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-sm text-white/60">
          © {new Date().getFullYear()} EPCCI — Tous droits réservés
        </div>
      </div>

      {/* Panneau formulaire */}
      <div className="grid place-items-center p-6 sm:p-10">
        <div className="w-full max-w-[400px] animate-fade-up">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="rounded-xl dark:bg-white dark:p-1.5">
              <Logo height={44} />
            </span>
            <span className="font-display text-2xl font-extrabold text-brand-700 dark:text-brand-300">EPCCI</span>
          </div>

          <h2 className="font-display text-3xl font-extrabold text-content">Bienvenue 👋</h2>
          <p className="mt-1 text-muted">Connectez-vous à votre espace d'administration.</p>

          <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large" className="mt-7">
            <Form.Item
              name="email"
              label="Adresse email"
              rules={[{ required: true, message: 'Email requis' }, { type: 'email', message: 'Email invalide' }]}
            >
              <Input prefix={<UserOutlined className="text-ink-300" />} placeholder="admin@epcci.ci" />
            </Form.Item>

            <Form.Item name="password" label="Mot de passe" rules={[{ required: true, message: 'Mot de passe requis' }]}>
              <Input.Password prefix={<LockOutlined className="text-ink-300" />} placeholder="••••••••" />
            </Form.Item>

            <Button type="primary" htmlType="submit" block loading={submitting} className="!h-12 !rounded-xl !font-semibold !text-[15px]">
              Se connecter
            </Button>
          </Form>

          <div className="mt-7 rounded-2xl border border-line bg-surface-2 p-4 text-[12.5px] text-muted">
            <div className="mb-1.5 font-semibold text-content">Comptes de démonstration</div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              Admin : <b className="text-content">admin@epcci.ci</b> / Admin@2026
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ci-green" />
              Responsable : <b className="text-content">responsable@epcci.ci</b> / Respo@2026
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
