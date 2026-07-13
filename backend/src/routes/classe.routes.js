import { buildCrudRouter } from './crud.routes.factory.js';
import { Classe } from '../models/Classe.js';
import { Campagne } from '../models/Campagne.js';
import { classeCreateSchema, classeUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Classe, {
  controllerOptions: {
    entite: 'Classe',
    searchFields: ['filiere', 'niveau'],
    filterFields: ['filiere', 'niveau', 'anneeAcademique'],
    populate: 'anneeAcademique',
    references: [{ model: Campagne, field: 'classe' }],
  },
  createSchema: classeCreateSchema,
  updateSchema: classeUpdateSchema,
});
