export const ROLES = {
  ADMIN: 'ADMIN',
  RESPONSABLE: 'RESPONSABLE',
};

export const roleLabel = (role) =>
  ({ ADMIN: 'Administrateur', RESPONSABLE: 'Responsable pedagogique' }[role] || role);
