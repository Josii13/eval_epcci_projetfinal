import { Form, Input, Tag } from 'antd';
import CrudPage from '../../components/CrudPage.jsx';
import { enseignantsApi } from '../../api/resources.js';

const columns = [
  { title: 'Nom', dataIndex: 'nom', sorter: (a, b) => a.nom.localeCompare(b.nom) },
  { title: 'Prenoms', dataIndex: 'prenoms' },
  { title: 'Email', dataIndex: 'email' },
  { title: 'Telephone', dataIndex: 'telephone' },
  { title: 'Specialite', dataIndex: 'specialite', render: (v) => <Tag color="blue">{v}</Tag> },
];

export default function EnseignantsPage() {
  return (
    <CrudPage
      title="Enseignants"
      subtitle="Gérez le corps enseignant de l'établissement"
      api={enseignantsApi}
      columns={columns}
      renderForm={() => (
        <>
          <Form.Item name="nom" label="Nom" rules={[{ required: true, message: 'Nom requis' }]}>
            <Input placeholder="Kouassi" />
          </Form.Item>
          <Form.Item name="prenoms" label="Prenoms" rules={[{ required: true, message: 'Prenoms requis' }]}>
            <Input placeholder="Jean-Marc" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: 'Email requis' }, { type: 'email', message: 'Email invalide' }]}
          >
            <Input placeholder="jm.kouassi@epcci.ci" />
          </Form.Item>
          <Form.Item name="telephone" label="Telephone">
            <Input placeholder="0707010101" />
          </Form.Item>
          <Form.Item name="specialite" label="Specialite" rules={[{ required: true, message: 'Specialite requise' }]}>
            <Input placeholder="Developpement Web" />
          </Form.Item>
        </>
      )}
    />
  );
}
