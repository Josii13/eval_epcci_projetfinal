import { Form, Input, InputNumber } from 'antd';
import CrudPage from '../../components/CrudPage.jsx';
import { classesApi } from '../../api/resources.js';

const columns = [
  { title: 'Filiere', dataIndex: 'filiere' },
  { title: 'Niveau', dataIndex: 'niveau' },
  { title: 'Effectif', dataIndex: 'effectif', render: (v) => `${v} etudiants` },
];

export default function ClassesPage() {
  return (
    <CrudPage
      title="Classes"
      subtitle="Filières, niveaux et effectifs"
      api={classesApi}
      columns={columns}
      renderForm={() => (
        <>
          <Form.Item name="filiere" label="Filiere" rules={[{ required: true, message: 'Filiere requise' }]}>
            <Input placeholder="Genie Logiciel" />
          </Form.Item>
          <Form.Item name="niveau" label="Niveau" rules={[{ required: true, message: 'Niveau requis' }]}>
            <Input placeholder="Master 2" />
          </Form.Item>
          <Form.Item name="effectif" label="Effectif" rules={[{ required: true, message: 'Effectif requis' }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
        </>
      )}
    />
  );
}
