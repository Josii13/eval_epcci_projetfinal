import { buildCrudRouter } from './crud.routes.factory.js';
import { AnneeAcademique } from '../models/AnneeAcademique.js';
import { anneeCreateSchema, anneeUpdateSchema } from '../validators/resource.validators.js';

export default buildCrudRouter(AnneeAcademique, {
  controllerOptions: {
    entite: 'AnneeAcademique',
    searchFields: ['libelle'],
    softDelete: false,
  },
  createSchema: anneeCreateSchema,
  updateSchema: anneeUpdateSchema,
});
