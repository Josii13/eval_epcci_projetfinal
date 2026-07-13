import { Button } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="grid min-h-screen place-items-center bg-canvas bg-mesh p-6">
      <div className="w-full max-w-md text-center animate-fade-up">
        <div className="mx-auto mb-8 flex justify-center">
          <span className="rounded-xl dark:bg-white dark:p-1.5">
            <Logo height={44} />
          </span>
        </div>
        <div className="font-display text-[7rem] font-extrabold leading-none text-brand-700 dark:text-brand-400">
          404
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-content">Page introuvable</h1>
        <p className="mx-auto mt-2 max-w-xs text-muted">
          La page que vous cherchez n'existe pas ou a été déplacée.
        </p>
        <Button
          type="primary" size="large" icon={<HomeOutlined />}
          onClick={() => navigate('/admin')}
          className="!mt-8 !rounded-full"
        >
          Retour à l'accueil
        </Button>
      </div>
    </div>
  );
}
