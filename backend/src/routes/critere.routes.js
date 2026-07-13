import { buildCrudRouter } from './crud.routes.factory.js';
import { Critere } from '../models/Critere.js';
import { critereCreateSchema, critereUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Critere, {
  controllerOptions: {
    entite: 'Critere',
    searchFields: ['libelle'],
    filterFields: ['categorie'],
  },
  createSchema: critereCreateSchema,
  updateSchema: critereUpdateSchema,
});
