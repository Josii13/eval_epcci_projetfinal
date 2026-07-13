import { buildCrudRouter } from './crud.routes.factory.js';
import { Matiere } from '../models/Matiere.js';
import { matiereCreateSchema, matiereUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Matiere, {
  controllerOptions: {
    entite: 'Matiere',
    searchFields: ['code', 'libelle'],
  },
  createSchema: matiereCreateSchema,
  updateSchema: matiereUpdateSchema,
});
