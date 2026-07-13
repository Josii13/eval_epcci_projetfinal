import { buildCrudRouter } from './crud.routes.factory.js';
import { Enseignant } from '../models/Enseignant.js';
import { enseignantCreateSchema, enseignantUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Enseignant, {
  controllerOptions: {
    entite: 'Enseignant',
    searchFields: ['nom', 'prenoms', 'email', 'specialite'],
    filterFields: ['specialite'],
  },
  createSchema: enseignantCreateSchema,
  updateSchema: enseignantUpdateSchema,
});
