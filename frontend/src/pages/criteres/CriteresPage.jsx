import { Form, Input, InputNumber, Select, Tag } from 'antd';
import CrudPage from '../../components/CrudPage.jsx';
import { criteresApi } from '../../api/resources.js';
import { CATEGORIES_CRITERE } from '../../utils/constants.js';

const catColors = {
  Pedagogie: 'blue', Communication: 'green', Comportement: 'orange', Organisation: 'purple',
};

const columns = [
  { title: 'Ordre', dataIndex: 'ordre', width: 80, sorter: (a, b) => a.ordre - b.ordre },
  { title: 'Libelle', dataIndex: 'libelle' },
  {
    title: 'Categorie',
    dataIndex: 'categorie',
    render: (v) => <Tag color={catColors[v]}>{v}</Tag>,
  },
  { title: 'Poids', dataIndex: 'poids', width: 90 },
];

export default function CriteresPage() {
  return (
    <CrudPage
      title="Critères d'évaluation"
      subtitle="Les critères sont regroupés par catégorie dans le formulaire étudiant"
      api={criteresApi}
      columns={columns}
      renderForm={() => (
        <>
          <Form.Item name="libelle" label="Libelle du critere" rules={[{ required: true, message: 'Libelle requis' }]}>
            <Input.TextArea rows={2} placeholder="L'enseignant maitrise son sujet" />
          </Form.Item>
          <Form.Item name="categorie" label="Categorie" initialValue="Pedagogie">
            <Select options={CATEGORIES_CRITERE.map((c) => ({ value: c, label: c }))} />
          </Form.Item>
          <Form.Item name="poids" label="Poids (importance)" initialValue={1} tooltip="De 0.5 a 5">
            <InputNumber min={0.5} max={5} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="ordre" label="Ordre d'affichage" initialValue={0}>
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
        </>
      )}
    />
  );
}
