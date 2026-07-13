import { useCallback, useEffect, useState } from 'react';
import {
  Table, Button, Input, Space, Modal, Form, Popconfirm, App, Tooltip,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import PageHeader from './ui/PageHeader.jsx';

/**
 * Page CRUD generique pilotee par configuration.
 *
 * props:
 *  - title        : titre de la page
 *  - api          : { list, create, update, remove }
 *  - columns      : colonnes AntD (sans la colonne actions)
 *  - renderForm   : (form, editing) => JSX des champs du formulaire
 *  - searchable   : affiche la barre de recherche
 *  - toPayload    : (values) => payload envoye a l'API (optionnel)
 *  - toForm       : (record) => valeurs pre-remplies (optionnel)
 */
export default function CrudPage({
  title, subtitle, api, columns, renderForm, searchable = true, toPayload, toForm, onChanged,
}) {
  const { message } = App.useApp();
  const [form] = Form.useForm();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(
    async (page = 1, pageSize = 10, searchValue = '') => {
      setLoading(true);
      try {
        const res = await api.list({ page, limit: pageSize, search: searchValue || undefined });
        setData(res.data);
        setPagination({ current: res.meta.page, pageSize: res.meta.limit, total: res.meta.total });
      } catch (err) {
        message.error(err.response?.data?.message || 'Erreur de chargement');
      } finally {
        setLoading(false);
      }
    },
    [api, message]
  );

  useEffect(() => {
    fetchData(1, pagination.pageSize, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue(toForm ? toForm(record) : record);
    setModalOpen(true);
  };

  const handleDelete = async (record) => {
    try {
      const res = await api.remove(record._id);
      message.success(res?.message || 'Supprimé avec succès');
      fetchData(pagination.current, pagination.pageSize, search);
      onChanged?.();
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur de suppression');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = toPayload ? toPayload(values) : values;
      setSaving(true);
      if (editing) {
        await api.update(editing._id, payload);
        message.success('Modifié avec succès');
      } else {
        await api.create(payload);
        message.success('Ajouté avec succès');
      }
      setModalOpen(false);
      fetchData(editing ? pagination.current : 1, pagination.pageSize, search);
      onChanged?.();
    } catch (err) {
      if (err?.errorFields) return; // erreurs de validation du formulaire
      message.error(err.response?.data?.message || 'Erreur lors de l enregistrement');
    } finally {
      setSaving(false);
    }
  };

  const onSearch = (value) => {
    setSearch(value);
    fetchData(1, pagination.pageSize, value);
  };

  const fullColumns = [
    ...columns,
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Tooltip title="Modifier">
            <Button size="small" shape="circle" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          </Tooltip>
          <Popconfirm
            title="Confirmer la suppression ?"
            okText="Oui"
            cancelText="Non"
            onConfirm={() => handleDelete(record)}
          >
            <Tooltip title="Supprimer">
              <Button size="small" shape="circle" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        kicker="Référentiels"
        title={title}
        subtitle={subtitle}
        actions={
          <Space wrap>
            {searchable && (
              <Input.Search
                allowClear
                placeholder="Rechercher..."
                prefix={<SearchOutlined className="text-faint" />}
                onSearch={onSearch}
                style={{ width: 240 }}
              />
            )}
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} className="!rounded-full">
              Ajouter
            </Button>
          </Space>
        }
      />

      <div className="card-flat overflow-hidden p-2 sm:p-3">
      <Table
        rowKey="_id"
        columns={fullColumns}
        dataSource={data}
        loading={loading}
        scroll={{ x: 'max-content' }}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showTotal: (total) => `${total} élément(s)`,
        }}
        onChange={(p) => fetchData(p.current, p.pageSize, search)}
      />
      </div>

      <Modal
        title={editing ? `Modifier - ${title}` : `Ajouter - ${title}`}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={saving}
        okText="Enregistrer"
        cancelText="Annuler"
        destroyOnClose
        maskClosable={false}
        centered
        styles={{ body: { maxHeight: '65vh', overflowY: 'auto', paddingRight: 12, marginTop: 8 } }}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 4 }}>
          {renderForm(form, editing)}
        </Form>
      </Modal>
    </div>
  );
}
