import { buildCrudRouter } from './crud.routes.factory.js';
import { Enseignant } from '../models/Enseignant.js';
import { Campagne } from '../models/Campagne.js';
import { enseignantCreateSchema, enseignantUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Enseignant, {
  controllerOptions: {
    entite: 'Enseignant',
    searchFields: ['nom', 'prenoms', 'email', 'specialite'],
    filterFields: ['specialite'],
    references: [{ model: Campagne, field: 'enseignant' }],
  },
  createSchema: enseignantCreateSchema,
  updateSchema: enseignantUpdateSchema,
});
