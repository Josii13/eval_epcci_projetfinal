import { buildCrudRouter } from './crud.routes.factory.js';
import { Critere } from '../models/Critere.js';
import { Campagne } from '../models/Campagne.js';
import { critereCreateSchema, critereUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Critere, {
  controllerOptions: {
    entite: 'Critere',
    searchFields: ['libelle'],
    filterFields: ['categorie'],
    references: [{ model: Campagne, field: 'criteres' }],
  },
  createSchema: critereCreateSchema,
  updateSchema: critereUpdateSchema,
});
