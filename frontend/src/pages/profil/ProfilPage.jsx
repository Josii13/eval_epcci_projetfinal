import { useState } from 'react';
import { Form, Input, Button, App, Tag } from 'antd';
import { LockOutlined, UserOutlined, MailOutlined } from '@ant-design/icons';
import { authApi } from '../../api/resources.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { roleLabel, ROLES } from '../../utils/roles.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Panel from '../../components/ui/Panel.jsx';

export default function ProfilPage() {
  const { user } = useAuth();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);

  const onFinish = async (values) => {
    if (values.nouveauMotDePasse !== values.confirmation) {
      message.error('La confirmation ne correspond pas');
      return;
    }
    setSaving(true);
    try {
      await authApi.changePassword({
        ancienMotDePasse: values.ancienMotDePasse,
        nouveauMotDePasse: values.nouveauMotDePasse,
      });
      message.success('Mot de passe modifié avec succès');
      form.resetFields();
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors de la modification');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader kicker="Compte" title="Mon profil" subtitle="Vos informations et la sécurité de votre compte" icon={<UserOutlined />} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Carte identité */}
        <div className="relative overflow-hidden rounded-4xl bg-brand-gradient p-6 text-white shadow-stat">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative flex flex-col items-center text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-white/20 text-3xl font-extrabold backdrop-blur">
              {`${user?.nom?.[0] || ''}${user?.prenoms?.[0] || ''}`.toUpperCase()}
            </div>
            <div className="mt-3 font-display text-lg font-bold">{user?.prenoms} {user?.nom}</div>
            <span className="mt-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              {roleLabel(user?.role)}
            </span>
          </div>
          <div className="relative mt-5 space-y-2 border-t border-white/15 pt-4 text-sm text-white/85">
            <div className="flex items-center gap-2"><MailOutlined /> {user?.email}</div>
            <div className="flex items-center gap-2"><UserOutlined /> {user?.role === ROLES.ADMIN ? 'Accès complet' : 'Accès consultation'}</div>
          </div>
        </div>

        {/* Changement de mot de passe */}
        <Panel title="Changer mon mot de passe" icon={<LockOutlined />} className="lg:col-span-2">
          <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false} className="max-w-md">
            <Form.Item name="ancienMotDePasse" label="Mot de passe actuel" rules={[{ required: true, message: 'Requis' }]}>
              <Input.Password prefix={<LockOutlined className="text-faint" />} placeholder="••••••••" />
            </Form.Item>
            <Form.Item name="nouveauMotDePasse" label="Nouveau mot de passe" rules={[{ required: true, message: 'Requis' }, { min: 6, message: '6 caractères minimum' }]}>
              <Input.Password prefix={<LockOutlined className="text-faint" />} placeholder="••••••••" />
            </Form.Item>
            <Form.Item name="confirmation" label="Confirmer le nouveau mot de passe" rules={[{ required: true, message: 'Requis' }]}>
              <Input.Password prefix={<LockOutlined className="text-faint" />} placeholder="••••••••" />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={saving} className="!rounded-full">
              Mettre à jour
            </Button>
          </Form>
        </Panel>
      </div>
    </div>
  );
}
