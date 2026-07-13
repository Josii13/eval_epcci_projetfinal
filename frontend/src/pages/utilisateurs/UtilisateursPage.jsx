import { useCallback, useEffect, useState } from 'react';
import {
  Table, Button, Space, Tag, Modal, Form, Input, Select, Switch, App, Popconfirm, Tooltip,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, KeyOutlined, UserOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { usersApi } from '../../api/resources.js';
import { ROLES, roleLabel } from '../../utils/roles.js';
import { useAuth } from '../../context/AuthContext.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

export default function UtilisateursPage() {
  const { message } = App.useApp();
  const { user: moi } = useAuth();
  const [form] = Form.useForm();
  const [pwdForm] = Form.useForm();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pwdUser, setPwdUser] = useState(null);

  const fetchData = useCallback(async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const res = await usersApi.list({ page, limit: pageSize });
      setData(res.data);
      setPagination({ current: res.meta.page, pageSize: res.meta.limit, total: res.meta.total });
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ role: ROLES.RESPONSABLE, actif: true });
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      nom: record.nom, prenoms: record.prenoms, email: record.email,
      role: record.role, actif: record.actif,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const v = await form.validateFields();
      setSaving(true);
      if (editing) {
        await usersApi.update(editing._id, { nom: v.nom, prenoms: v.prenoms, role: v.role, actif: v.actif });
        message.success('Utilisateur mis à jour');
      } else {
        await usersApi.create(v);
        message.success('Utilisateur créé');
      }
      setModalOpen(false);
      fetchData(pagination.current, pagination.pageSize);
    } catch (err) {
      if (err?.errorFields) return;
      message.error(err.response?.data?.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async () => {
    try {
      const v = await pwdForm.validateFields();
      await usersApi.resetPassword(pwdUser._id, { nouveauMotDePasse: v.nouveauMotDePasse });
      message.success('Mot de passe réinitialisé');
      setPwdUser(null);
      pwdForm.resetFields();
    } catch (err) {
      if (err?.errorFields) return;
      message.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleDelete = async (record) => {
    try {
      await usersApi.remove(record._id);
      message.success('Utilisateur supprimé');
      fetchData(pagination.current, pagination.pageSize);
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur');
    }
  };

  const columns = [
    {
      title: 'Utilisateur',
      render: (r) => (
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-2xs font-bold text-white">
            {`${r.nom?.[0] || ''}${r.prenoms?.[0] || ''}`.toUpperCase()}
          </span>
          <div>
            <div className="text-sm font-semibold text-content">{r.nom} {r.prenoms}{String(r._id) === String(moi?._id) && <span className="ml-1 text-2xs text-faint">(vous)</span>}</div>
            <div className="text-2xs text-faint">{r.email}</div>
          </div>
        </div>
      ),
    },
    { title: 'Rôle', dataIndex: 'role', render: (v) => <Tag color={v === ROLES.ADMIN ? 'red' : 'blue'}>{roleLabel(v)}</Tag> },
    { title: 'Statut', dataIndex: 'actif', render: (v) => <Tag color={v ? 'green' : 'default'}>{v ? 'Actif' : 'Désactivé'}</Tag> },
    {
      title: 'Dernière connexion', dataIndex: 'derniereConnexion',
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : <span className="text-faint">jamais</span>),
    },
    {
      title: 'Actions', width: 150, fixed: 'right',
      render: (_, r) => (
        <Space>
          <Tooltip title="Modifier"><Button size="small" shape="circle" icon={<EditOutlined />} onClick={() => openEdit(r)} /></Tooltip>
          <Tooltip title="Réinitialiser le mot de passe"><Button size="small" shape="circle" icon={<KeyOutlined />} onClick={() => setPwdUser(r)} /></Tooltip>
          <Popconfirm title="Supprimer ce compte ?" okText="Oui" cancelText="Non" onConfirm={() => handleDelete(r)} disabled={String(r._id) === String(moi?._id)}>
            <Tooltip title={String(r._id) === String(moi?._id) ? 'Votre compte' : 'Supprimer'}>
              <Button size="small" shape="circle" danger icon={<DeleteOutlined />} disabled={String(r._id) === String(moi?._id)} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        kicker="Administration"
        title="Utilisateurs"
        subtitle="Comptes administrateurs et responsables pédagogiques"
        icon={<UserOutlined />}
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={openCreate} className="!rounded-full">Nouvel utilisateur</Button>}
      />

      <div className="card-flat overflow-hidden p-2 sm:p-3">
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={data}
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={{ ...pagination, showTotal: (t) => `${t} utilisateur(s)` }}
          onChange={(p) => fetchData(p.current, p.pageSize)}
        />
      </div>

      {/* Création / édition */}
      <Modal
        title={editing ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={saving}
        okText="Enregistrer"
        cancelText="Annuler"
        centered
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item name="nom" label="Nom" rules={[{ required: true, message: 'Nom requis' }]}>
              <Input placeholder="Kouassi" />
            </Form.Item>
            <Form.Item name="prenoms" label="Prénoms" rules={[{ required: true, message: 'Prénoms requis' }]}>
              <Input placeholder="Jean-Marc" />
            </Form.Item>
          </div>
          <Form.Item name="email" label="Email" rules={[{ required: true, message: 'Email requis' }, { type: 'email', message: 'Email invalide' }]}>
            <Input placeholder="prenom.nom@epcci.ci" disabled={!!editing} />
          </Form.Item>
          <Form.Item name="role" label="Rôle" rules={[{ required: true }]}>
            <Select options={[
              { value: ROLES.ADMIN, label: 'Administrateur' },
              { value: ROLES.RESPONSABLE, label: 'Responsable pédagogique' },
            ]} />
          </Form.Item>
          {!editing && (
            <Form.Item name="password" label="Mot de passe initial" rules={[{ required: true, message: 'Mot de passe requis' }, { min: 6, message: '6 caractères minimum' }]}>
              <Input.Password placeholder="••••••••" />
            </Form.Item>
          )}
          <Form.Item name="actif" label="Compte actif" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      {/* Réinitialisation du mot de passe */}
      <Modal
        title={`Réinitialiser le mot de passe — ${pwdUser?.prenoms || ''} ${pwdUser?.nom || ''}`}
        open={!!pwdUser}
        onCancel={() => { setPwdUser(null); pwdForm.resetFields(); }}
        onOk={handleResetPassword}
        okText="Réinitialiser"
        cancelText="Annuler"
        centered
        destroyOnClose
      >
        <p className="mb-3 text-sm text-muted">Les sessions en cours de cet utilisateur seront invalidées.</p>
        <Form form={pwdForm} layout="vertical">
          <Form.Item name="nouveauMotDePasse" label="Nouveau mot de passe" rules={[{ required: true, message: 'Requis' }, { min: 6, message: '6 caractères minimum' }]}>
            <Input.Password placeholder="••••••••" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
