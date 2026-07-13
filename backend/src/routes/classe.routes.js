import { buildCrudRouter } from './crud.routes.factory.js';
import { Classe } from '../models/Classe.js';
import { classeCreateSchema, classeUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(Classe, {
  controllerOptions: {
    entite: 'Classe',
    searchFields: ['filiere', 'niveau'],
    filterFields: ['filiere', 'niveau', 'anneeAcademique'],
    populate: 'anneeAcademique',
  },
  createSchema: classeCreateSchema,
  updateSchema: classeUpdateSchema,
});
