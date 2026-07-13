import { buildCrudRouter } from './crud.routes.factory.js';
import { Matiere } from '../models/Matiere.js';
import { Campagne } from '../models/Campagne.js';
import { matiereCreateSchema, matiereUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Matiere, {
  controllerOptions: {
    entite: 'Matiere',
    searchFields: ['code', 'libelle'],
    references: [{ model: Campagne, field: 'matiere' }],
  },
  createSchema: matiereCreateSchema,
  updateSchema: matiereUpdateSchema,
});
