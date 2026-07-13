import { Form, Input, InputNumber, Tag, Alert } from 'antd';
import CrudPage from '../../components/CrudPage.jsx';
import { matieresApi } from '../../api/resources.js';

const columns = [
  { title: 'Code', dataIndex: 'code', render: (v) => <Tag color="geekblue">{v}</Tag> },
  { title: 'Libelle', dataIndex: 'libelle' },
  { title: 'Volume horaire', dataIndex: 'volumeHoraire', render: (v) => `${v} h` },
];

export default function MatieresPage() {
  return (
    <CrudPage
      title="Matières"
      subtitle="Le code est généré automatiquement à partir du libellé"
      api={matieresApi}
      columns={columns}
      renderForm={(form, editing) => (
        <>
          {editing ? (
            <Form.Item name="code" label="Code matiere">
              <Input disabled />
            </Form.Item>
          ) : (
            <Alert
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
              message="Le code matiere est genere automatiquement a partir du libelle (ex: Developpement Web -> DEV001)."
            />
          )}
          <Form.Item name="libelle" label="Libelle" rules={[{ required: true, message: 'Libelle requis' }]}>
            <Input placeholder="Developpement Web" />
          </Form.Item>
          <Form.Item
            name="volumeHoraire"
            label="Volume horaire"
            rules={[{ required: true, message: 'Volume horaire requis' }]}
          >
            <InputNumber min={0} addonAfter="heures" style={{ width: '100%' }} />
          </Form.Item>
        </>
      )}
    />
  );
}
