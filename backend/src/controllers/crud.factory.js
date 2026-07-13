import { asyncHandler, sendSuccess, AppError } from '../utils/apiResponse.js';
import { logAction } from '../services/audit.service.js';

/**
 * Fabrique de controleurs CRUD generiques.
 *
 * @param {Model} Model            - modele Mongoose
 * @param {object} options
 *   - entite       : nom lisible (audit)
 *   - searchFields : champs pour la recherche texte (?search=)
 *   - filterFields : champs filtrables via query (?champ=valeur)
 *   - populate     : chaine populate optionnelle
 *   - softDelete   : true => delete met actif=false (si l'element est reference)
 *   - references   : [{ model, field }] collections referencant cet element.
 *                    Suppression intelligente : effacement physique si aucun lien,
 *                    sinon archivage (actif=false) pour preserver l'historique.
 */
export const createCrudController = (Model, options = {}) => {
  const {
    entite = Model.modelName,
    searchFields = [],
    filterFields = [],
    populate = null,
    softDelete = true,
    references = [],
  } = options;

  const list = asyncHandler(async (req, res) => {
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10), 1), 100);
    const skip = (page - 1) * limit;

    const filter = {};

    // Filtre "actif" :
    //  - ?actif=true / ?actif=false  -> filtre explicite
    //  - sinon  -> on masque les enregistrements supprimes (soft delete = actif:false).
    //    `$ne: false` conserve aussi les modeles sans champ `actif` (ex. annees).
    if (req.query.actif !== undefined) {
      filter.actif = req.query.actif === 'true';
    } else {
      filter.actif = { $ne: false };
    }

    // Filtres exacts
    filterFields.forEach((f) => {
      if (req.query[f] !== undefined && req.query[f] !== '') filter[f] = req.query[f];
    });

    // Recherche texte (regex insensible a la casse sur plusieurs champs)
    if (req.query.search && searchFields.length) {
      const rgx = new RegExp(req.query.search.trim(), 'i');
      filter.$or = searchFields.map((f) => ({ [f]: rgx }));
    }

    let query = Model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);
    if (populate) query = query.populate(populate);

    const [items, total] = await Promise.all([query, Model.countDocuments(filter)]);

    return sendSuccess(res, {
      data: items,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  });

  const getOne = asyncHandler(async (req, res) => {
    let query = Model.findById(req.params.id);
    if (populate) query = query.populate(populate);
    const item = await query;
    if (!item) throw new AppError(`${entite} introuvable`, 404);
    return sendSuccess(res, { data: item });
  });

  const create = asyncHandler(async (req, res) => {
    const item = await Model.create(req.body);
    await logAction({
      user: req.user, action: 'CREATE', entite, entiteId: item._id, details: req.body, ip: req.ip,
    });
    return sendSuccess(res, { message: `${entite} cree`, data: item, status: 201 });
  });

  const update = asyncHandler(async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) throw new AppError(`${entite} introuvable`, 404);
    await logAction({
      user: req.user, action: 'UPDATE', entite, entiteId: item._id, details: req.body, ip: req.ip,
    });
    return sendSuccess(res, { message: `${entite} mis a jour`, data: item });
  });

  const remove = asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Compte les elements qui referencent cet enregistrement
    let usage = 0;
    if (softDelete && references.length) {
      const counts = await Promise.all(
        references.map((r) => r.model.countDocuments({ [r.field]: id }))
      );
      usage = counts.reduce((a, b) => a + b, 0);
    }

    // Archivage si reference (preserve l'historique), sinon suppression physique
    const archive = softDelete && usage > 0;
    const item = archive
      ? await Model.findByIdAndUpdate(id, { actif: false }, { new: true })
      : await Model.findByIdAndDelete(id);

    if (!item) throw new AppError(`${entite} introuvable`, 404);

    await logAction({
      user: req.user, action: archive ? 'ARCHIVE' : 'DELETE', entite, entiteId: id, ip: req.ip,
    });

    return sendSuccess(res, {
      message: archive
        ? `${entite} archive (des donnees y sont liees)`
        : `${entite} supprime`,
      data: { archive, usage },
    });
  });

  return { list, getOne, create, update, remove };
};
