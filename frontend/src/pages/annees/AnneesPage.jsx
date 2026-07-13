import { Form, Input, DatePicker, Switch, Tag } from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import CrudPage from '../../components/CrudPage.jsx';
import { anneesApi } from '../../api/resources.js';
import { useAnnee } from '../../context/AnneeContext.jsx';

const columns = [
  {
    title: 'Année',
    dataIndex: 'libelle',
    sorter: (a, b) => (a.libelle || '').localeCompare(b.libelle || ''),
    render: (v) => <span className="font-semibold text-content">{v}</span>,
  },
  { title: 'Début', dataIndex: 'dateDebut', render: (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '-') },
  { title: 'Fin', dataIndex: 'dateFin', render: (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '-') },
  {
    title: 'Statut',
    dataIndex: 'active',
    render: (v) =>
      v ? (
        <Tag icon={<CheckCircleOutlined />} color="green">Active</Tag>
      ) : (
        <Tag>Archivée</Tag>
      ),
  },
];

export default function AnneesPage() {
  const { refresh } = useAnnee();

  return (
    <CrudPage
      title="Années académiques"
      subtitle="Définissez les années et l'année en cours. Toute l'application se lit par année."
      api={anneesApi}
      columns={columns}
      searchable={false}
      onChanged={refresh}
      toForm={(record) => ({
        libelle: record.libelle,
        active: record.active,
        periode: [
          record.dateDebut ? dayjs(record.dateDebut) : null,
          record.dateFin ? dayjs(record.dateFin) : null,
        ],
      })}
      toPayload={(values) => ({
        libelle: values.libelle,
        active: !!values.active,
        dateDebut: values.periode?.[0]?.toISOString(),
        dateFin: values.periode?.[1]?.toISOString(),
      })}
      renderForm={() => (
        <>
          <Form.Item name="libelle" label="Libellé" rules={[{ required: true, message: 'Libellé requis (ex: 2025-2026)' }]}>
            <Input placeholder="2025-2026" />
          </Form.Item>
          <Form.Item name="periode" label="Période (début → fin)" rules={[{ required: true, message: 'Période requise' }]}>
            <DatePicker.RangePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="active"
            label="Année active"
            valuePropName="checked"
            tooltip="L'année active est celle proposée par défaut à la création des campagnes."
          >
            <Switch />
          </Form.Item>
        </>
      )}
    />
  );
}
