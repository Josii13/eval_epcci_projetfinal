import { authorize } from '../middlewares/role.js';
import { ROLES } from '../models/User.js';

const runAuthorize = (roles, user) => {
  let erreur = 'PAS_APPELE';
  const req = { user };
  const next = (err) => { erreur = err || null; };
  authorize(...roles)(req, {}, next);
  return erreur;
};

describe('authorize (contrôle des rôles)', () => {
  it('laisse passer un rôle autorisé', () => {
    const err = runAuthorize([ROLES.ADMIN], { role: ROLES.ADMIN });
    expect(err).toBeNull();
  });

  it('refuse (403) un rôle non autorisé', () => {
    const err = runAuthorize([ROLES.ADMIN], { role: ROLES.RESPONSABLE });
    expect(err).toBeTruthy();
    expect(err.status).toBe(403);
  });

  it('refuse (401) un utilisateur non authentifié', () => {
    const err = runAuthorize([ROLES.ADMIN], undefined);
    expect(err).toBeTruthy();
    expect(err.status).toBe(401);
  });

  it('accepte plusieurs rôles autorisés', () => {
    const err = runAuthorize([ROLES.ADMIN, ROLES.RESPONSABLE], { role: ROLES.RESPONSABLE });
    expect(err).toBeNull();
  });
});
