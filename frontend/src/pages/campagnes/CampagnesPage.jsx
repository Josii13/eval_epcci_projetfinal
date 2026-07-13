import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Table, Button, Space, Tag, Modal, Form, Select, DatePicker,
  App, Popconfirm, Input, Tooltip, Progress, Collapse, Empty, Spin, Switch,
} from 'antd';
import {
  PlusOutlined, PlayCircleOutlined, StopOutlined, BarChartOutlined,
  LinkOutlined, DeleteOutlined, EditOutlined, CalendarOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  campagnesApi, enseignantsApi, matieresApi, classesApi, criteresApi,
} from '../../api/resources.js';
import { STATUT_CAMPAGNE } from '../../utils/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAnnee } from '../../context/AnneeContext.jsx';
import { ROLES } from '../../utils/roles.js';
import LienEvaluationModal from './LienEvaluationModal.jsx';
import PageHeader from '../../components/ui/PageHeader.jsx';

export default function CampagnesPage() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const { annees, anneeId, annee } = useAnnee();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const isAdmin = user?.role === ROLES.ADMIN;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [refs, setRefs] = useState({ enseignants: [], matieres: [], classes: [], criteres: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [lienData, setLienData] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // On recupere tout l'historique et on regroupe par annee cote client.
      const res = await campagnesApi.list({ limit: 100 });
      setData(res.data);
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [message]);

  const fetchRefs = useCallback(async () => {
    try {
      const [e, m, c, cr] = await Promise.all([
        enseignantsApi.list({ limit: 100, actif: true }),
        matieresApi.list({ limit: 100, actif: true }),
        classesApi.list({ limit: 100, actif: true }),
        criteresApi.list({ limit: 100, actif: true }),
      ]);
      setRefs({ enseignants: e.data, matieres: m.data, classes: c.data, criteres: cr.data });
    } catch {
      message.error('Erreur de chargement des referentiels');
    }
  }, [message]);

  useEffect(() => { fetchData(); if (isAdmin) fetchRefs(); }, [fetchData, fetchRefs, isAdmin]);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      criteres: refs.criteres.map((c) => c._id),
      anneeAcademique: anneeId || annees.find((a) => a.active)?._id,
      accesParCode: false,
    });
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      titre: record.titre,
      enseignant: record.enseignant?._id,
      matiere: record.matiere?._id,
      classe: record.classe?._id,
      anneeAcademique: record.anneeAcademique?._id,
      criteres: record.criteres?.map((c) => c._id),
      dateEvaluation: record.dateEvaluation ? dayjs(record.dateEvaluation) : null,
      accesParCode: record.accesParCode,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const v = await form.validateFields();
      const payload = { ...v, dateEvaluation: v.dateEvaluation.toISOString() };
      setSaving(true);
      if (editing) {
        await campagnesApi.update(editing._id, payload);
        message.success('Campagne modifiee');
      } else {
        await campagnesApi.create(payload);
        message.success('Campagne creee (brouillon)');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      if (err?.errorFields) return;
      message.error(err.response?.data?.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  const handleActiver = async (record) => {
    try {
      const res = await campagnesApi.activer(record._id, {});
      message.success('Campagne activee');
      setLienData({ lien: res.data.lien, campagne: record });
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur d activation');
    }
  };

  const handleCloturer = async (record) => {
    try {
      await campagnesApi.cloturer(record._id);
      message.success('Campagne cloturee');
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleDelete = async (record) => {
    try {
      await campagnesApi.remove(record._id);
      message.success('Campagne supprimee');
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur');
    }
  };

  const showLien = (record) => {
    const lien = `${window.location.origin}/evaluation/${record.token}`;
    setLienData({ lien, campagne: record });
  };

  const columns = [
    {
      title: 'Enseignant',
      render: (r) => r.enseignant ? `${r.enseignant.nom} ${r.enseignant.prenoms}` : '-',
    },
    { title: 'Matière', render: (r) => r.matiere?.libelle || '-' },
    { title: 'Classe', render: (r) => r.classe ? `${r.classe.filiere} ${r.classe.niveau}` : '-' },
    {
      title: 'Date', dataIndex: 'dateEvaluation',
      render: (v) => v ? dayjs(v).format('DD/MM/YYYY') : '-',
    },
    {
      title: 'Participation',
      width: 150,
      render: (r) => {
        const pct = r.nombreReponsesAttendues
          ? Math.round((r.nombreReponses / r.nombreReponsesAttendues) * 100) : 0;
        return (
          <Tooltip title={`${r.nombreReponses} / ${r.nombreReponsesAttendues} reponses`}>
            <Progress percent={pct} size="small" />
          </Tooltip>
        );
      },
    },
    {
      title: 'Statut', dataIndex: 'statut',
      render: (v) => <Tag color={STATUT_CAMPAGNE[v]?.color}>{STATUT_CAMPAGNE[v]?.label}</Tag>,
    },
    {
      title: 'Actions',
      fixed: 'right',
      width: 200,
      render: (_, r) => (
        <Space wrap>
          {r.statut !== 'BROUILLON' && (
            <Tooltip title="Voir les resultats">
              <Button size="small" shape="circle" icon={<BarChartOutlined />} onClick={() => navigate(`/admin/campagnes/${r._id}/resultats`)} />
            </Tooltip>
          )}
          {isAdmin && r.statut === 'ACTIVE' && (
            <Tooltip title="Lien d'evaluation">
              <Button size="small" shape="circle" icon={<LinkOutlined />} onClick={() => showLien(r)} />
            </Tooltip>
          )}
          {isAdmin && r.statut === 'BROUILLON' && (
            <>
              <Tooltip title="Modifier">
                <Button size="small" shape="circle" icon={<EditOutlined />} onClick={() => openEdit(r)} />
              </Tooltip>
              <Tooltip title="Activer">
                <Button size="small" shape="circle" type="primary" icon={<PlayCircleOutlined />} onClick={() => handleActiver(r)} />
              </Tooltip>
              <Popconfirm title="Supprimer ?" okText="Oui" cancelText="Non" onConfirm={() => handleDelete(r)}>
                <Button size="small" shape="circle" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          )}
          {isAdmin && r.statut === 'ACTIVE' && (
            <Popconfirm title="Cloturer cette campagne ?" okText="Oui" cancelText="Non" onConfirm={() => handleCloturer(r)}>
              <Tooltip title="Cloturer"><Button size="small" shape="circle" danger icon={<StopOutlined />} /></Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  // Regroupe les campagnes par annee academique (libelle), annees recentes en premier.
  const groupes = useMemo(() => {
    const map = new Map();
    data.forEach((c) => {
      const key = c.anneeAcademique?._id || 'sans';
      const libelle = c.anneeAcademique?.libelle || 'Sans année';
      if (!map.has(key)) map.set(key, { key, libelle, active: c.anneeAcademique?.active, items: [] });
      map.get(key).items.push(c);
    });
    return Array.from(map.values()).sort((a, b) => (b.libelle || '').localeCompare(a.libelle || ''));
  }, [data]);

  const collapseItems = groupes.map((g) => ({
    key: g.key,
    label: (
      <div className="flex items-center gap-3">
        <span className="icon-chip h-8 w-8 bg-brand-900/40 text-brand-300"><CalendarOutlined /></span>
        <span className="font-display font-bold text-content">{g.libelle}</span>
        {g.active && <span className="rounded-full bg-ci-green/20 px-2 py-0.5 text-2xs font-bold text-ci-green">Année active</span>}
        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-2xs font-semibold text-muted">
          {g.items.length} campagne{g.items.length > 1 ? 's' : ''}
        </span>
      </div>
    ),
    children: (
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={g.items}
        pagination={false}
        scroll={{ x: 'max-content' }}
        size="middle"
      />
    ),
  }));

  return (
    <div>
      <PageHeader
        kicker="Évaluation"
        title="Campagnes d'évaluation"
        subtitle="Historique complet des campagnes, organisé par année académique"
        actions={isAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} className="!rounded-full">
            Nouvelle campagne
          </Button>
        )}
      />

      {loading ? (
        <div className="grid min-h-[280px] place-items-center"><Spin size="large" /></div>
      ) : groupes.length === 0 ? (
        <div className="card-flat p-10"><Empty description="Aucune campagne" /></div>
      ) : (
        <Collapse
          items={collapseItems}
          defaultActiveKey={[anneeId, annees.find((a) => a.active)?._id, groupes[0]?.key].filter(Boolean)}
          bordered={false}
          className="!bg-transparent [&_.ant-collapse-item]:mb-4 [&_.ant-collapse-item]:overflow-hidden [&_.ant-collapse-item]:rounded-4xl [&_.ant-collapse-item]:border [&_.ant-collapse-item]:border-line [&_.ant-collapse-item]:bg-surface [&_.ant-collapse-content]:!bg-surface"
        />
      )}

      <Modal
        title={editing ? 'Modifier la campagne' : 'Nouvelle campagne'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={saving}
        okText="Enregistrer"
        cancelText="Annuler"
        width={560}
        centered
        destroyOnClose
        styles={{ body: { maxHeight: '65vh', overflowY: 'auto', paddingRight: 12, marginTop: 8 } }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 4 }}>
          <Form.Item name="titre" label="Titre (optionnel)">
            <Input placeholder="Evaluation DEV101 - Master 2" />
          </Form.Item>
          <Form.Item name="anneeAcademique" label="Année académique" rules={[{ required: true, message: 'Année requise' }]}>
            <Select
              placeholder="Sélectionner l'année"
              options={annees.map((a) => ({ value: a._id, label: `${a.libelle}${a.active ? ' (active)' : ''}` }))}
            />
          </Form.Item>
          <Form.Item name="enseignant" label="Enseignant" rules={[{ required: true, message: 'Enseignant requis' }]}>
            <Select
              showSearch optionFilterProp="label"
              placeholder="Selectionner un enseignant"
              options={refs.enseignants.map((e) => ({ value: e._id, label: `${e.nom} ${e.prenoms} (${e.specialite})` }))}
            />
          </Form.Item>
          <Form.Item name="matiere" label="Matiere" rules={[{ required: true, message: 'Matiere requise' }]}>
            <Select
              showSearch optionFilterProp="label"
              placeholder="Selectionner une matiere"
              options={refs.matieres.map((m) => ({ value: m._id, label: `${m.code} - ${m.libelle}` }))}
            />
          </Form.Item>
          <Form.Item name="classe" label="Classe" rules={[{ required: true, message: 'Classe requise' }]}>
            <Select
              showSearch optionFilterProp="label"
              placeholder="Selectionner une classe"
              options={refs.classes.map((c) => ({ value: c._id, label: `${c.filiere} - ${c.niveau} (${c.effectif})` }))}
            />
          </Form.Item>
          <Form.Item name="dateEvaluation" label="Date d'evaluation" rules={[{ required: true, message: 'Date requise' }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="criteres" label="Criteres a evaluer" rules={[{ required: true, message: 'Selectionnez au moins un critere' }]}>
            <Select
              mode="multiple"
              placeholder="Criteres"
              options={refs.criteres.map((c) => ({ value: c._id, label: c.libelle }))}
            />
          </Form.Item>
          <Form.Item
            name="accesParCode"
            label="Accès par code individuel"
            valuePropName="checked"
            tooltip="Génère un code unique par étudiant (1 code = 1 vote). Les codes seront disponibles après l'activation. Recommandé pour des résultats fiables."
            extra="Recommandé : empêche les votes multiples. Sinon, l'anti-double-vote reste basé sur l'appareil."
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      <LienEvaluationModal
        open={!!lienData}
        onClose={() => setLienData(null)}
        lien={lienData?.lien}
        campagne={lienData?.campagne}
      />
    </div>
  );
}
